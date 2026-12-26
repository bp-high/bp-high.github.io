(function () {
  "use strict";

  /* ================= Settings ================= */
  // The Apps Script /exec URL comes from _config.yml (booking_endpoint) through data-endpoint. It is public by
  // design. On localhost only, ?api=<url> points the page at the mock server (apps-script/test/mock-server.js).
  var main = document.getElementById("main");
  var ENDPOINT = ((main && main.getAttribute("data-endpoint")) || "").trim();
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    var api = new URLSearchParams(location.search).get("api");
    if (api) ENDPOINT = api;
  }
  var EMAIL = "bhavishpahwa@gmail.com";
  var AGENT_PROMPT = "Book a call with Bhavish Pahwa for me.\n" +
    "Read https://bp-high.github.io/book/agents.txt for how booking works.\n" +
    "Ask me for anything you need: length (15 or 30 min), preferred times, my time zone, name, email, and what the call is about.\n" +
    "Show me the final details and wait for my yes before you book.";
  var GROUP_GAP_MS = 60 * 60000;                     // starts further apart than this begin a new group

  /* ================= Helpers ================= */
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "on") Object.keys(attrs.on).forEach(function (ev) { n.addEventListener(ev, attrs.on[ev]); });
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  var ICONS = {
    cal: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
    left: "M15 6l-6 6 6 6", right: "M9 6l6 6-6 6",
    info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
    warn: "M12 4l9 16H3zM12 10v4M12 17h.01",
    off: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12h8"
  };
  function icon(name) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
    s.setAttribute("class", "bk-ico"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    p.setAttribute("d", ICONS[name]); s.appendChild(p);
    return s;
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(b);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var reduced = mq("(prefers-reduced-motion: reduce)");
  var phone = function () { return mq("(max-width: 599px)"); };
  function reveal(node) {
    if (!node || !node.scrollIntoView) return;
    var r = node.getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight - 120) node.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ================= Time zones and formats ================= */
  // Everything is computed with Intl in the zone being shown, never the machine's zone by accident.
  var detectedTZ = "UTC";
  try { detectedTZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch (e) {}
  if (detectedTZ === "Asia/Calcutta") detectedTZ = "Asia/Kolkata";
  function prefers12h() {
    var saved = store.get("bp-book-clock");
    if (saved === "12" || saved === "24") return saved === "12";
    try {
      var o = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions();
      if (o.hourCycle) return o.hourCycle === "h12" || o.hourCycle === "h11";
      if (typeof o.hour12 === "boolean") return o.hour12;
    } catch (e) {}
    return true;
  }

  var S = {
    hostTZ: "Asia/Kolkata", durations: [], slots: {}, duration: null, zone: detectedTZ, h12: prefers12h(),
    date: null, start: null, month: null, view: "pick",
    sending: false, attempt: null, prefill: null, loaded: false
  };
  var tz = function () { return S.zone; };
  var sameZone = function () { return S.zone === S.hostTZ; };
  var shownSlots = function () { return S.slots[String(S.duration)] || []; };

  var fmtCache = {};
  function fmt(zone, kind) {
    var k = zone + "|" + kind + (kind === "time" ? (S.h12 ? "12" : "24") : "");
    if (!fmtCache[k]) {
      var o = { timeZone: zone }, loc;
      if (kind === "key") { o.year = "numeric"; o.month = "2-digit"; o.day = "2-digit"; loc = "en-CA"; }
      else if (kind === "time") { o.hour = S.h12 ? "numeric" : "2-digit"; o.minute = "2-digit"; o.hourCycle = S.h12 ? "h12" : "h23"; }
      else if (kind === "hour") { o.hour = "2-digit"; o.hourCycle = "h23"; loc = "en-GB"; }
      else if (kind === "day") { o.weekday = "long"; o.day = "numeric"; o.month = "long"; }
      else if (kind === "zone") { o.timeZoneName = "short"; if (zone === S.hostTZ) loc = "en-IN"; }
      else if (kind === "offset") { o.timeZoneName = "shortOffset"; loc = "en-GB"; }
      try { fmtCache[k] = new Intl.DateTimeFormat(loc, o); }
      catch (e) { o.timeZoneName = o.timeZoneName && "short"; fmtCache[k] = new Intl.DateTimeFormat(loc, o); }
    }
    return fmtCache[k];
  }
  var dateKey = function (ms, zone) { return fmt(zone, "key").format(ms); };      // "2026-12-30" in that zone
  var timeText = function (ms, zone) { return fmt(zone, "time").format(ms); };
  var dayText = function (ms, zone) { return fmt(zone, "day").format(ms); };
  function zonePart(zone, kind) {
    try {
      var p = fmt(zone, kind).formatToParts(Date.now()).filter(function (x) { return x.type === "timeZoneName"; })[0];
      return p ? p.value : "";
    } catch (e) { return ""; }
  }
  var zoneShort = function (zone) { return zonePart(zone, "zone") || zone; };
  var city = function (zone) { return zone.split("/").pop().replace(/_/g, " "); };
  function zoneLabel(zone) {
    var sh = zoneShort(zone), off = zonePart(zone, "offset");
    var tag = /^(GMT|UTC)/.test(sh) ? (off || sh) : sh + (off && off !== sh && off !== "GMT" ? ", " + off : "");
    return city(zone) + " (" + tag + ")";
  }
  // calendar dates as plain day numbers (days since 1970), so month arithmetic never touches a time zone
  var keyToDay = function (k) { return Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) / 864e5; };
  var dayToKey = function (n) { return new Date(n * 864e5).toISOString().slice(0, 10); };
  var utc = {};
  function ufmt(kind) {
    if (!utc[kind]) {
      var o = { timeZone: "UTC" };
      if (kind === "month") { o.month = "long"; o.year = "numeric"; }
      if (kind === "wd") o.weekday = "short";
      if (kind === "long") { o.weekday = "long"; o.day = "numeric"; o.month = "long"; }
      if (kind === "short") { o.weekday = "short"; o.day = "numeric"; o.month = "short"; }
      utc[kind] = new Intl.DateTimeFormat(undefined, o);
    }
    return utc[kind];
  }
  var keyText = function (k, kind) { return ufmt(kind).format(keyToDay(k) * 864e5); };

  /* ================= Network ================= */
  // Apps Script cannot answer a CORS preflight: POST a JSON string as text/plain, add no other headers, follow
  // the redirect, and always read "ok" from the body (it cannot set status codes).
  function call(method, url, body, timeoutMs) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 25000) : null;
    var init = { method: method, redirect: "follow", signal: ctrl ? ctrl.signal : undefined };
    if (body != null) { init.headers = { "Content-Type": "text/plain;charset=utf-8" }; init.body = JSON.stringify(body); }
    return fetch(url, init).then(function (r) { return r.text(); }).then(function (t) {
      try { return JSON.parse(t); } catch (e) { var err = new Error("not json"); err.kind = "html"; throw err; }
    }).finally(function () { if (timer) clearTimeout(timer); });
  }
  var availabilityUrl = function () { return ENDPOINT + (ENDPOINT.indexOf("?") < 0 ? "?" : "&") + "action=availability"; };

  /* ================= Messages ================= */
  function mailLink(text, cls) {
    return el("a", { href: "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Call with Bhavish"), class: cls || null, text: text || EMAIL });
  }
  function status(kind, title, lines) {
    var box = clear($("bk-status"));
    if (!kind) return;
    if (kind === "loading") { box.appendChild(el("p", { class: "bk-sr", text: title })); return; }
    box.appendChild(el("div", { class: "bk-msg" + (kind === "warn" ? " warn" : "") }, [
      icon(kind === "warn" ? "warn" : "info"),
      el("div", {}, [el("b", { text: title })].concat((lines || []).map(function (l) { return el("p", {}, Array.isArray(l) ? l : [l]); })))
    ]));
  }
  function unavailable(why) {
    $("bk-flow").hidden = true;
    $("bk-card").classList.add("is-off");
    var box = clear($("bk-status"));
    var empty = why === "empty";
    box.appendChild(el("div", { class: "bk-empty" }, [
      el("div", { class: "bk-empty-ico", "aria-hidden": "true" }, [icon(empty ? "cal" : "off")]),
      el("h2", { text: empty ? "No free times right now" : "Booking is unavailable right now" }),
      el("p", { text: (empty ? "Every time in the next few weeks is taken." : "The booking service could not be reached.") + " Email Bhavish and he'll find a time with you." }),
      mailLink("Email " + EMAIL, "bk-btn")
    ]));
  }

  /* ================= Loading availability ================= */
  function renderSkeleton() {
    var cal = clear($("bk-cal")), grid = el("div", { class: "bk-grid", "aria-hidden": "true" });
    cal.appendChild(el("div", { class: "bk-calh", "aria-hidden": "true" }, [el("span", { class: "bk-sk", style: "width:130px;height:18px" })]));
    for (var i = 0; i < 35; i++) grid.appendChild(el("span", { class: "bk-sk bk-sk-day" }));
    cal.appendChild(grid);
    var t = clear($("bk-times"));
    for (var j = 0; j < 7; j++) t.appendChild(el("span", { class: "bk-sk bk-sk-time", "aria-hidden": "true" }));
    $("h-time").textContent = "Loading times…";
    $("bk-count").textContent = "";
  }
  function firstOpenDate() { var k = Object.keys(openDates()).sort(); return k[0] || null; }

  function load(then) {
    if (!ENDPOINT) { unavailable(); return; }
    var flow = $("bk-flow");
    if (!S.loaded) {
      flow.hidden = false; flow.setAttribute("aria-busy", "true");
      renderSkeleton();
      status("loading", "Loading available times…");
    }
    call("GET", availabilityUrl(), null, 25000).then(function (d) {
      if (!d || d.ok !== true || !d.slots || !d.durations) throw new Error("bad reply");
      if (d.hostTimeZone && d.hostTimeZone !== S.hostTZ) { S.hostTZ = d.hostTimeZone; zonesBuilt = false; }
      S.durations = d.durations.map(Number).filter(function (x) { return x > 0; });
      S.slots = {};
      S.durations.forEach(function (x) {
        S.slots[String(x)] = (d.slots[String(x)] || []).map(Date.parse).filter(isFinite).sort(function (a, b) { return a - b; });
      });
      S.loaded = true;
      flow.removeAttribute("aria-busy");
      if (!S.durations.some(function (x) { return S.slots[String(x)].length; })) { unavailable("empty"); return; }
      $("bk-card").classList.remove("is-off");
      flow.hidden = false;
      if (S.durations.indexOf(S.duration) < 0) S.duration = S.durations[0];
      if (S.start != null && shownSlots().indexOf(S.start) < 0) S.start = null;
      if (!then || then() !== "keep-status") status(null);
      if (S.prefill) { applyPrefill(); return; }
      if (!S.date) { S.date = firstOpenDate(); S.month = null; }
      renderAll();
    }).catch(function () { unavailable(); });
  }

  /* ================= Rendering ================= */
  function renderAll() { renderLede(); renderLen(); renderZone(); renderFmt(); renderCal(); renderTimes(); renderPick(); }

  function renderLede() {
    var d = S.durations.map(String);
    var len = d.length > 1 ? d.slice(0, -1).join(", ") + " or " + d[d.length - 1] : d[0];
    $("bk-lede").textContent = "A " + len + " minute Google Meet call at a time that suits you. The invite comes by email.";
  }

  function renderLen() {
    var box = clear($("bk-len"));
    S.durations.forEach(function (d) {
      box.appendChild(el("button", { type: "button", "aria-pressed": String(d === S.duration), text: d + " min",
        on: { click: function () { setDuration(d); } } }));
    });
  }

  var zonesBuilt = false, allZones = false;
  function renderZone() {
    var sel = $("bk-zone");
    if (!zonesBuilt) {
      clear(sel); allZones = false;
      var sug = el("optgroup", { label: "Suggested", id: "bk-zone-sug" });
      if (detectedTZ === S.hostTZ) sug.appendChild(el("option", { value: S.hostTZ, text: zoneLabel(S.hostTZ) + " · your time" }));
      else {
        sug.appendChild(el("option", { value: detectedTZ, text: zoneLabel(detectedTZ) + " · your time" }));
        sug.appendChild(el("option", { value: S.hostTZ, text: zoneLabel(S.hostTZ) + " · Bhavish's time" }));
      }
      sel.appendChild(sug);
      zonesBuilt = true;
    }
    var has = Array.prototype.some.call(sel.options, function (o) { return o.value === S.zone; });
    if (!has) $("bk-zone-sug").appendChild(el("option", { value: S.zone, text: zoneLabel(S.zone) }));
    sel.value = S.zone;
  }
  function addAllZones() {
    if (allZones || !Intl.supportedValuesOf) return;
    allZones = true;
    var sel = $("bk-zone"), cur = sel.value, have = {};
    Array.prototype.forEach.call(sel.options, function (o) { have[o.value] = true; });
    var grp = el("optgroup", { label: "All time zones" });
    try {
      Intl.supportedValuesOf("timeZone").forEach(function (z) {
        if (!have[z]) grp.appendChild(el("option", { value: z, text: z.replace(/_/g, " ") + " (" + (zonePart(z, "offset") || zoneShort(z)) + ")" }));
      });
    } catch (e) { return; }
    sel.appendChild(grp);
    sel.value = cur;
  }

  function renderFmt() {
    var box = clear($("bk-fmt"));
    [[true, "12h"], [false, "24h"]].forEach(function (f) {
      box.appendChild(el("button", { type: "button", "aria-pressed": String(S.h12 === f[0]), text: f[1],
        on: { click: function () { setClock(f[0]); } } }));
    });
  }

  function openDates() {
    var set = {}, z = tz();
    shownSlots().forEach(function (ms) { var k = dateKey(ms, z); set[k] = (set[k] || 0) + 1; });
    return set;
  }

  function renderCal() {
    var box = clear($("bk-cal"));
    var open = openDates(), keys = Object.keys(open).sort();
    if (!keys.length) {
      box.appendChild(el("p", { class: "bk-hint", text: "No free times for " + S.duration + " minutes. Try the other length." }));
      return;
    }
    var months = keys.map(function (k) { return k.slice(0, 7); }).filter(function (m, i, a) { return a.indexOf(m) === i; });
    if (!S.month || months.indexOf(S.month) < 0) S.month = (S.date && months.indexOf(S.date.slice(0, 7)) >= 0) ? S.date.slice(0, 7) : months[0];
    var mi = months.indexOf(S.month), first = keyToDay(S.month + "-01");
    var go = function (delta) {
      S.month = months[mi + delta]; renderCal();
      var b = $("bk-cal").querySelector(delta < 0 ? ".bk-prev" : ".bk-next");
      if (b && !b.disabled) b.focus(); else { var d = $("bk-cal").querySelector('.bk-day[tabindex="0"]'); if (d) d.focus(); }
    };
    box.appendChild(el("div", { class: "bk-calh" }, [
      el("b", { "aria-live": "polite", text: ufmt("month").format(first * 864e5) }),
      el("div", { class: "bk-nav" }, [
        el("button", { type: "button", class: "bk-prev", "aria-label": "Previous month", disabled: mi <= 0, on: { click: function () { go(-1); } } }, [icon("left")]),
        el("button", { type: "button", class: "bk-next", "aria-label": "Next month", disabled: mi >= months.length - 1, on: { click: function () { go(1); } } }, [icon("right")])
      ])
    ]));
    var grid = el("div", { class: "bk-grid", role: "group", "aria-label": "Dates in " + ufmt("month").format(first * 864e5) });
    for (var i = 0; i < 7; i++) grid.appendChild(el("div", { class: "bk-wd", "aria-hidden": "true", text: ufmt("wd").format((4 + i) * 864e5) })); // 5 Jan 1970 was a Monday
    var lead = (new Date(first * 864e5).getUTCDay() + 6) % 7;                          // Monday first
    for (var j = 0; j < lead; j++) grid.appendChild(el("div", { "aria-hidden": "true" }));
    var today = dateKey(Date.now(), tz());
    var inMonth = keys.filter(function (k) { return k.slice(0, 7) === S.month; });
    var tabKey = (S.date && open[S.date] && S.date.slice(0, 7) === S.month) ? S.date : inMonth[0];  // one tab stop; arrows move
    for (var n = first; dayToKey(n).slice(0, 7) === S.month; n++) {
      var k = dayToKey(n), count = open[k] || 0;
      grid.appendChild(el("button", {
        type: "button", class: "bk-day" + (count ? " open" : "") + (k === today ? " today" : ""), disabled: !count, "data-date": k,
        "aria-pressed": count ? String(k === S.date) : false, tabindex: count ? (k === tabKey ? "0" : "-1") : false,
        "aria-label": keyText(k, "long") + (k === today ? ", today" : "") + (count ? ", " + count + (count === 1 ? " time" : " times") + " free" : ", no free times"),
        text: String(+k.slice(8)),
        on: count ? { click: (function (key) { return function () { setDate(key); }; })(k) } : {}
      }));
    }
    box.appendChild(grid);
    box.appendChild(el("p", { class: "bk-legend" }, [el("i", { "aria-hidden": "true" }), "Highlighted dates have free times"]));
  }

  function partOfDay(ms, z) {
    var h = parseInt(fmt(z, "hour").format(ms), 10) % 24;
    return h < 5 ? "Night" : h < 12 ? "Morning" : h < 17 ? "Afternoon" : h < 21 ? "Evening" : "Night";
  }

  function renderTimes() {
    var box = clear($("bk-times")), z = tz(), head = $("h-time"), count = $("bk-count");
    if (!S.date) {
      head.textContent = "Pick a date"; count.textContent = "";
      box.appendChild(el("p", { class: "bk-hint", text: "Choose a highlighted date to see its times." }));
      return;
    }
    head.textContent = keyText(S.date, "short");
    var list = shownSlots().filter(function (ms) { return dateKey(ms, z) === S.date; });
    if (!list.length) {
      count.textContent = "";
      box.appendChild(el("p", { class: "bk-hint", text: "No free " + S.duration + "-minute times on this date. Try another date or length." }));
      return;
    }
    count.textContent = list.length + " start times · " + zoneShort(z);
    var groups = [];
    list.forEach(function (ms, i) { if (!i || ms - list[i - 1] > GROUP_GAP_MS) groups.push([]); groups[groups.length - 1].push(ms); });
    var durMs = S.duration * 60000, zs = zoneShort(z), idx = 0;
    groups.forEach(function (g) {
      var from = g[0], to = g[g.length - 1] + durMs;
      var h3 = el("h3", {}, [el("span", { class: "bk-gl" }, [el("b", { text: partOfDay(from, z) }), timeText(from, z) + "–" + timeText(to, z)])]);
      if (!sameZone()) h3.appendChild(el("span", { text: timeText(from, S.hostTZ) + "–" + timeText(to, S.hostTZ) + " " + zoneShort(S.hostTZ) }));
      var grid = el("div", { class: "bk-tgrid" });
      g.forEach(function (ms) {
        grid.appendChild(el("button", {
          type: "button", class: "bk-time", "aria-pressed": String(ms === S.start), "data-start": new Date(ms).toISOString(),
          style: "--i:" + Math.min(idx++, 24),
          "aria-label": dayText(ms, z) + ", " + timeText(ms, z) + " " + zs + ", " + S.duration + " minutes",
          text: timeText(ms, z), on: { click: function () { setStart(ms); } }
        }));
      });
      box.appendChild(el("div", { class: "bk-group", role: "group", "aria-label": partOfDay(from, z) + " times" }, [h3, grid]));
    });
  }

  function renderPick() {
    var p = clear($("bk-pick")), z = tz();
    if (S.start == null) p.hidden = true;
    else {
      var end = S.start + S.duration * 60000;
      p.hidden = false;
      p.appendChild(el("span", { class: "bk-pick-ico", "aria-hidden": "true" }, [icon("cal")]));
      p.appendChild(el("div", { class: "bk-pick-txt" }, [
        el("b", { text: dayText(S.start, z) }),
        el("span", { text: timeText(S.start, z) + " – " + timeText(end, z) + " " + zoneShort(z) + " · " + S.duration + " min" }),
        sameZone() ? null : el("small", { text: "For Bhavish: " + timeText(S.start, S.hostTZ) + " – " + timeText(end, S.hostTZ) + " " + zoneShort(S.hostTZ) })
      ]));
      p.appendChild(el("button", { type: "button", class: "bk-change", text: "Change", "aria-label": "Change the time", on: { click: backToTimes } }));
    }
    var b = $("bk-submit");
    b.textContent = S.sending ? "Booking…" : "Confirm booking";
    b.classList.toggle("is-sending", S.sending);
  }

  /* ================= Views ================= */
  function showView(v) {
    S.view = v;
    $("bk-pickview").hidden = v !== "pick";
    $("bk-details").hidden = v !== "details";
    if (v === "details") {
      renderPick();
      if (phone()) reveal($("bk-main"));
      var f = $("bk-name").value ? ($("bk-email").value ? $("bk-submit") : $("bk-email")) : $("bk-name");
      f.focus({ preventScroll: true });
    }
  }
  function backToTimes() {
    status(null);
    showView("pick");
    var b = $("bk-times").querySelector('[aria-pressed="true"]') || $("bk-times").querySelector(".bk-time") || $("bk-cal").querySelector('.bk-day[tabindex="0"]');
    if (b) b.focus({ preventScroll: true });
    if (phone()) reveal($("h-time"));
  }

  /* ================= Choices ================= */
  function setDuration(d) {
    if (d === S.duration) return;
    S.duration = d;
    if (S.start != null && shownSlots().indexOf(S.start) < 0) {                // keep the date; clear only the time
      S.start = null;
      if (S.view === "details") {
        showView("pick");
        status("warn", "That time doesn't fit a " + d + "-minute call", ["Pick another start time below."]);
      }
    }
    renderAll();
  }
  function setZone(z) {
    S.zone = z;
    if (S.start != null) S.date = dateKey(S.start, tz());
    else if (!S.date || !openDates()[S.date]) S.date = firstOpenDate();
    S.month = S.date ? S.date.slice(0, 7) : null;
    renderAll();
  }
  function setClock(h12) {
    S.h12 = h12; store.set("bp-book-clock", h12 ? "12" : "24");
    renderFmt(); renderTimes(); renderPick();
  }
  function setDate(k) {
    S.date = k;
    if (S.start != null && dateKey(S.start, tz()) !== k) S.start = null;
    if ($("bk-status").querySelector(".bk-msg")) status(null);
    renderCal(); renderTimes(); renderPick();
    var b = $("bk-cal").querySelector('[aria-pressed="true"]'); if (b) b.focus({ preventScroll: true });
    if (phone()) reveal($("h-time"));
  }
  function setStart(ms) {
    S.start = ms;
    status(null); clear($("bk-err"));
    renderTimes();
    showView("details");
  }

  // keyboard: one tab stop for the dates; arrow keys move between free dates, Enter or Space picks one
  $("bk-cal").addEventListener("keydown", function (e) {
    var t = e.target;
    if (!t.classList || !t.classList.contains("bk-day")) return;
    var opens = Array.prototype.slice.call($("bk-cal").querySelectorAll(".bk-day.open")), i = opens.indexOf(t), next = null;
    if (i < 0) return;
    if (e.key === "ArrowRight") next = opens[i + 1];
    else if (e.key === "ArrowLeft") next = opens[i - 1];
    else if (e.key === "Home") next = opens[0];
    else if (e.key === "End") next = opens[opens.length - 1];
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      var want = keyToDay(t.getAttribute("data-date")) + (e.key === "ArrowDown" ? 7 : -7);
      var cand = opens.filter(function (b) { var n = keyToDay(b.getAttribute("data-date")); return e.key === "ArrowDown" ? n >= want : n <= want; });
      next = e.key === "ArrowDown" ? cand[0] : cand[cand.length - 1];
    } else return;
    e.preventDefault();
    if (next) { opens.forEach(function (b) { b.tabIndex = -1; }); next.tabIndex = 0; next.focus(); }
  });

  /* ================= Prefilled link: #duration=15&start=2026-12-30T15:35:00.000Z ================= */
  // It selects the length, date and time and opens the details step. It never books by itself.
  function readPrefill() {
    var h = new URLSearchParams(location.hash.replace(/^#/, ""));
    if (!h.has("duration") && !h.has("start")) return null;
    return { duration: Number(h.get("duration")), start: Date.parse(h.get("start") || "") };
  }
  function applyPrefill() {
    var p = S.prefill; S.prefill = null;
    if (S.durations.indexOf(p.duration) >= 0) S.duration = p.duration;
    if (!isFinite(p.start)) { if (!S.date) S.date = firstOpenDate(); renderAll(); return; }
    S.date = dateKey(p.start, tz()); S.month = S.date.slice(0, 7);
    if (shownSlots().indexOf(p.start) >= 0) {
      S.start = p.start;
      renderAll();
      showView("details");
      status("info", "Your time is picked", ["Check it, add your name and email, and confirm. Nothing is booked until you press the button."]);
    } else {
      S.start = null;
      var others = shownSlots().some(function (ms) { return dateKey(ms, tz()) === S.date; });
      if (!others) { S.date = firstOpenDate(); S.month = null; }
      renderAll();
      showView("pick");
      status("warn", "That time is no longer free", [others ? "Here are the other times on that date." : "There are no other times on that date, so here are the next free ones."]);
    }
  }

  /* ================= Booking ================= */
  function formError(lines, field) {
    var box = clear($("bk-err"));
    lines.forEach(function (l) { box.appendChild(el("p", {}, Array.isArray(l) ? l : [l])); });
    if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); }
  }
  ["bk-name", "bk-email"].forEach(function (id) {
    $(id).addEventListener("input", function () { this.removeAttribute("aria-invalid"); });
  });

  function submit(e) {
    e.preventDefault();
    if (S.sending) return;
    clear($("bk-err"));
    var name = $("bk-name").value.replace(/\s+/g, " ").trim();
    var email = $("bk-email").value.trim();
    var notes = $("bk-notes").value.trim();
    if (S.start == null) { backToTimes(); return; }
    if (!name || name.length > 80) return formError(["Please enter your name (up to 80 characters)."], $("bk-name"));
    if (email.length > 254 || /[,;\s]/.test(email) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return formError(["Please enter one valid email address."], $("bk-email"));
    if (notes.length > 500) return formError(["Please keep the notes under 500 characters."], $("bk-notes"));

    var key = JSON.stringify([S.start, S.duration, name, email, notes]);
    if (!S.attempt || S.attempt.key !== key) S.attempt = { key: key, id: uuid() };   // one requestId per attempt, kept for retries
    var payload = { action: "book", requestId: S.attempt.id, start: new Date(S.start).toISOString(), duration: S.duration,
      name: name, email: email, notes: notes, guestTimeZone: sameZone() ? detectedTZ : S.zone, via: "web", website: $("bk-website").value };
    var picked = S.start, dur = S.duration;

    S.sending = true; $("bk-submit").disabled = true; renderPick();
    var send = function (tries) {
      return call("POST", ENDPOINT, payload, 30000).then(function (r) {
        if (r && r.ok !== true && r.code === "TRY_AGAIN" && tries > 0) return new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return send(tries - 1); });
        return r;
      }, function (err) {
        if (tries > 0 && err.kind !== "html") return new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return send(tries - 1); });
        throw err;
      });
    };
    send(1).then(function (r) {
      if (r && r.ok === true) return done(r, picked, dur, email);
      var code = r && r.code, msg = (r && typeof r.message === "string" && r.message) || "";
      if (code === "SLOT_TAKEN") {
        S.start = null; S.attempt = null;
        showView("pick");
        status("warn", "That time was just taken", ["Please pick another time. Your details are kept."]);
        load(function () { return "keep-status"; });
        reveal($("bk-main"));
      } else if (code === "RATE_LIMITED") {
        formError([msg || "Too many bookings right now.", ["Please email ", mailLink(), "."]]);
      } else if (code === "TRY_AGAIN") {
        formError([msg || "The booking service is busy.", "Press the button again to retry; you won't be booked twice."]);
      } else if (code === "BAD_REQUEST") {
        formError([msg || "Please check your details and try again."]);
      } else {
        formError([msg || "Something went wrong.", ["Please try again, or email ", mailLink(), "."]]);
      }
    }).catch(function () {
      formError(["Booking is unavailable right now.", ["Your details are kept: press the button to try again, or email ", mailLink(), "."]]);
    }).then(function () {
      S.sending = false; $("bk-submit").disabled = false; renderPick();
    });
  }

  function done(r, picked, dur, email) {
    var ms = Date.parse(r.start) || picked, z = tz(), end = ms + dur * 60000;
    $("bk-flow").hidden = true; status(null);
    $("bk-card").classList.add("is-done");
    $("bk-done-when").textContent = dayText(ms, z) + ", " + timeText(ms, z) + " – " + timeText(end, z) + " " + zoneShort(z) + " · " + dur + " min";
    var meet = clear($("bk-done-meet"));
    if (typeof r.meetLink === "string" && /^https:\/\/meet\.google\.com\//.test(r.meetLink)) {
      meet.appendChild(el("a", { href: r.meetLink, target: "_blank", rel: "noopener", text: r.meetLink.replace(/^https:\/\//, "") }));
    } else {
      meet.textContent = "Google Meet. The link will be in your invite.";
    }
    $("bk-done-mail").textContent = "Sent to " + email;
    $("bk-done").hidden = false;
    $("bk-done").focus({ preventScroll: true });
    reveal($("bk-main"));
    S.start = null; S.attempt = null; $("bk-notes").value = "";
  }

  /* ================= AI agent prompt ================= */
  function copyPrompt() {
    var box = $("bk-agent-box"), msg = $("bk-agent-msg"), ta = $("bk-agent-text"), lbl = $("bk-agent-lbl");
    ta.value = AGENT_PROMPT;
    box.hidden = false;
    var fallback = function () {
      msg.textContent = "Copy this prompt and paste it into your AI agent:";
      ta.focus(); ta.select();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(AGENT_PROMPT).then(function () {
        msg.textContent = "Copied. Paste it into Claude or another AI agent. This is the prompt:";
        lbl.textContent = "Copied ✓";
        setTimeout(function () { lbl.textContent = "Book with your AI agent"; }, 2500);
      }, fallback);
    } else fallback();
  }

  /* ================= Wiring ================= */
  $("bk-form").addEventListener("submit", submit);
  $("bk-back").addEventListener("click", backToTimes);
  $("bk-agent-btn").addEventListener("click", copyPrompt);
  var zoneSel = $("bk-zone");
  zoneSel.addEventListener("pointerdown", addAllZones);
  zoneSel.addEventListener("focus", addAllZones);
  zoneSel.addEventListener("change", function () { setZone(zoneSel.value); });
  $("bk-again").addEventListener("click", function () {
    $("bk-done").hidden = true; $("bk-card").classList.remove("is-done");
    S.date = null; S.month = null; S.view = "pick";
    $("bk-pickview").hidden = false; $("bk-details").hidden = true;
    load(); window.scrollTo(0, 0);
  });
  window.addEventListener("hashchange", function () { var p = readPrefill(); if (p && S.loaded) { S.prefill = p; applyPrefill(); } });
  // follow the theme toggle of the desktop site (this page also runs inside one of its windows)
  window.addEventListener("storage", function (e) {
    if (e.key !== "bp-theme") return;
    if (e.newValue === "light" || e.newValue === "dark") document.documentElement.setAttribute("data-theme", e.newValue);
    else document.documentElement.removeAttribute("data-theme");
  });
  S.prefill = readPrefill();
  load();
})();
