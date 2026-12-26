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
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(b);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stacked = function () { return window.matchMedia("(max-width: 879px)").matches; };
  function reveal(node) { if (node && node.scrollIntoView) node.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); }

  // time zones: everything is computed with Intl in the zone being shown, never the machine's zone by accident
  var guestTZ = "UTC";
  try { guestTZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch (e) {}
  var fmtCache = {};
  function fmt(tz, kind) {
    var k = tz + "|" + kind;
    if (!fmtCache[k]) {
      var o = { timeZone: tz };
      if (kind === "key") { o.year = "numeric"; o.month = "2-digit"; o.day = "2-digit"; }
      if (kind === "time") { o.hour = "numeric"; o.minute = "2-digit"; }
      if (kind === "day") { o.weekday = "long"; o.day = "numeric"; o.month = "long"; }
      if (kind === "zone") o.timeZoneName = "short";
      fmtCache[k] = new Intl.DateTimeFormat(kind === "key" ? "en-CA" : (kind === "zone" && tz === S.hostTZ ? "en-IN" : undefined), o);
    }
    return fmtCache[k];
  }
  var dateKey = function (ms, tz) { return fmt(tz, "key").format(ms); };       // "2026-12-30" in that zone
  var timeText = function (ms, tz) { return fmt(tz, "time").format(ms); };
  var dayText = function (ms, tz) { return fmt(tz, "day").format(ms); };
  function zoneShort(tz) {
    var p = fmt(tz, "zone").formatToParts(Date.now()).filter(function (x) { return x.type === "timeZoneName"; })[0];
    return p ? p.value : tz;
  }
  var city = function (tz) { return tz.split("/").pop().replace(/_/g, " "); };

  /* ================= State ================= */
  var S = {
    hostTZ: "Asia/Kolkata", durations: [], slots: {}, duration: null,
    zone: "guest", date: null, start: null, month: null,
    sending: false, attempt: null, prefill: null, loaded: false
  };
  var tz = function () { return S.zone === "host" ? S.hostTZ : guestTZ; };
  var sameZone = function () { return guestTZ === S.hostTZ || guestTZ === "Asia/Calcutta"; };
  var shownSlots = function () { return S.slots[String(S.duration)] || []; };

  /* ================= Network ================= */
  // Apps Script cannot answer a CORS preflight: POST a JSON string as text/plain, add no headers, follow the
  // redirect, and always read "ok" from the body (it cannot set status codes).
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

  /* ================= Status messages ================= */
  function mailLink() {
    return el("a", { href: "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Call with Bhavish"), text: EMAIL });
  }
  function status(kind, title, lines) {
    var box = clear($("bk-status"));
    if (!kind) return;
    if (kind === "loading") {
      box.appendChild(el("div", { class: "bk-loading" }, [el("span", { class: "bk-spin", "aria-hidden": "true" }), el("span", { text: title })]));
      return;
    }
    box.appendChild(el("div", { class: "bk-msg" + (kind === "warn" ? " warn" : "") },
      [el("b", { text: title })].concat((lines || []).map(function (l) { return el("p", {}, Array.isArray(l) ? l : [l]); }))));
  }
  function unavailable(why) {
    $("bk-flow").hidden = true;
    status("warn", why === "empty" ? "No free times right now" : "Booking is unavailable right now",
      [why === "empty" ? "Every time in the next few weeks is taken." : "The booking service could not be reached.",
       ["Please email ", mailLink(), " and we'll find a time."]]);
  }

  /* ================= Loading availability ================= */
  function load(then) {
    if (!ENDPOINT) { unavailable(); return; }
    if (!S.loaded) status("loading", "Loading available times…");
    call("GET", availabilityUrl(), null, 25000).then(function (d) {
      if (!d || d.ok !== true || !d.slots || !d.durations) throw new Error("bad reply");
      S.hostTZ = d.hostTimeZone || S.hostTZ;
      S.durations = d.durations.map(Number).filter(function (x) { return x > 0; });
      S.slots = {};
      S.durations.forEach(function (x) {
        S.slots[String(x)] = (d.slots[String(x)] || []).map(Date.parse).filter(isFinite).sort(function (a, b) { return a - b; });
      });
      S.loaded = true;
      if (!S.durations.some(function (x) { return S.slots[String(x)].length; })) { unavailable("empty"); return; }
      if (S.durations.indexOf(S.duration) < 0) S.duration = S.durations[0];
      if (S.start != null && shownSlots().indexOf(S.start) < 0) S.start = null;
      $("bk-flow").hidden = false;
      if (!then || then() !== "keep-status") status(null);
      if (S.prefill) applyPrefill();
      renderAll();
    }).catch(function () { unavailable(); });
  }

  /* ================= Rendering ================= */
  function renderAll() { renderLede(); renderLen(); renderZone(); renderCal(); renderTimes(); renderPick(); }

  function renderLede() {
    var d = S.durations.map(function (x) { return x + ""; });
    var len = d.length > 1 ? d.slice(0, -1).join(", ") + " or " + d[d.length - 1] : d[0];
    $("bk-lede").textContent = "A " + len + " minute call on Google Meet. Pick any free start time; you get a calendar invite by email.";
  }

  function renderLen() {
    var box = clear($("bk-len"));
    S.durations.forEach(function (d) {
      box.appendChild(el("button", { type: "button", "aria-pressed": String(d === S.duration), text: d + " min",
        on: { click: function () { setDuration(d); } } }));
    });
  }

  function renderZone() {
    var box = clear($("bk-zone"));
    if (sameZone()) { $("bk-zone-l").textContent = "Times in " + city(S.hostTZ) + " (" + zoneShort(S.hostTZ) + ")"; box.hidden = true; return; }
    $("bk-zone-l").textContent = "Times in";
    box.hidden = false;
    [["guest", "Your time: " + city(guestTZ) + " (" + zoneShort(guestTZ) + ")"], ["host", zoneShort(S.hostTZ) + " (Bhavish's time)"]].forEach(function (z) {
      box.appendChild(el("button", { type: "button", "aria-pressed": String(S.zone === z[0]), text: z[1],
        on: { click: function () { setZone(z[0]); } } }));
    });
  }

  function openDates() {
    var set = {}, z = tz();
    shownSlots().forEach(function (ms) { var k = dateKey(ms, z); set[k] = (set[k] || 0) + 1; });
    return set;
  }
  // calendar dates as plain numbers (days since 1970), so month arithmetic never touches a time zone
  var keyToDay = function (k) { return Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) / 864e5; };
  var dayToKey = function (n) { return new Date(n * 864e5).toISOString().slice(0, 10); };

  function renderCal() {
    var box = clear($("bk-cal"));
    var open = openDates(), keys = Object.keys(open).sort();
    if (!keys.length) {
      box.appendChild(el("p", { class: "bk-hint", text: "No free times for " + S.duration + " minutes. Try the other length." }));
      return;
    }
    var months = keys.map(function (k) { return k.slice(0, 7); }).filter(function (m, i, a) { return a.indexOf(m) === i; });
    if (!S.month || months.indexOf(S.month) < 0) S.month = (S.date && months.indexOf(S.date.slice(0, 7)) >= 0) ? S.date.slice(0, 7) : months[0];
    var mi = months.indexOf(S.month);
    var first = keyToDay(S.month + "-01");
    var monthName = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" }).format(first * 864e5);
    var go = function (delta) { S.month = months[mi + delta]; renderCal(); var b = $("bk-cal").querySelector(delta < 0 ? ".bk-prev" : ".bk-next"); if (b && !b.disabled) b.focus(); };
    box.appendChild(el("div", { class: "bk-calh" }, [
      el("button", { type: "button", class: "bk-prev", "aria-label": "Previous month", disabled: mi <= 0, text: "‹", on: { click: function () { go(-1); } } }),
      el("b", { "aria-live": "polite", text: monthName }),
      el("button", { type: "button", class: "bk-next", "aria-label": "Next month", disabled: mi >= months.length - 1, text: "›", on: { click: function () { go(1); } } })
    ]));
    var grid = el("div", { class: "bk-grid" });
    var wdFmt = new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: "UTC" });
    for (var i = 0; i < 7; i++) grid.appendChild(el("div", { class: "bk-wd", "aria-hidden": "true", text: wdFmt.format((4 + i) * 864e5) })); // 1970-01-05 was a Monday
    var lead = (new Date(first * 864e5).getUTCDay() + 6) % 7;                           // Monday first
    for (var j = 0; j < lead; j++) grid.appendChild(el("div", { "aria-hidden": "true" }));
    var dayFmt = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
    for (var n = first; dayToKey(n).slice(0, 7) === S.month; n++) {
      var k = dayToKey(n), count = open[k] || 0;
      grid.appendChild(el("button", {
        type: "button", class: "bk-day" + (count ? " open" : ""), disabled: !count, "data-date": k,
        "aria-pressed": count ? String(k === S.date) : false,
        "aria-label": dayFmt.format(n * 864e5) + (count ? ", " + count + (count === 1 ? " time" : " times") + " free" : ", no free times"),
        text: String(+k.slice(8)),
        on: count ? { click: (function (key) { return function () { setDate(key); }; })(k) } : {}
      }));
    }
    box.appendChild(grid);
    box.appendChild(el("p", { class: "bk-calnote", text: "Highlighted dates have free times." }));
  }

  function renderTimes() {
    var box = clear($("bk-times")), z = tz();
    if (!S.date) { box.appendChild(el("p", { class: "bk-hint", text: "Pick a date to see its times." })); return; }
    var list = shownSlots().filter(function (ms) { return dateKey(ms, z) === S.date; });
    if (!list.length) {
      box.appendChild(el("p", { class: "bk-hint", text: "No free " + S.duration + "-minute times on this date. Pick another date or length." }));
      return;
    }
    var groups = [];
    list.forEach(function (ms, i) { if (!i || ms - list[i - 1] > GROUP_GAP_MS) groups.push([]); groups[groups.length - 1].push(ms); });
    var durMs = S.duration * 60000, zs = zoneShort(z);
    groups.forEach(function (g) {
      var from = g[0], to = g[g.length - 1] + durMs;
      var head = [timeText(from, z) + " – " + timeText(to, z) + " " + zs];
      if (z !== S.hostTZ && !sameZone()) head.push(el("span", { text: " · " + timeText(from, S.hostTZ) + " – " + timeText(to, S.hostTZ) + " " + zoneShort(S.hostTZ) }));
      var grid = el("div", { class: "bk-tgrid" });
      g.forEach(function (ms) {
        grid.appendChild(el("button", {
          type: "button", class: "bk-time", "aria-pressed": String(ms === S.start), "data-start": new Date(ms).toISOString(),
          "aria-label": dayText(ms, z) + ", " + timeText(ms, z) + " " + zs + ", " + S.duration + " minutes",
          text: timeText(ms, z), on: { click: function () { setStart(ms); } }
        }));
      });
      box.appendChild(el("div", { class: "bk-group", role: "group", "aria-label": "Times from " + timeText(from, z) + " " + zs }, [el("h3", {}, head), grid]));
    });
  }

  function pickText(ms) {
    var z = tz();
    var s = dayText(ms, z) + ", " + timeText(ms, z) + " " + zoneShort(z) + " · " + S.duration + " min";
    if (z !== S.hostTZ && !sameZone()) s += " (" + timeText(ms, S.hostTZ) + " " + zoneShort(S.hostTZ) + ")";
    return s;
  }
  function renderPick() {
    var p = $("bk-pick");
    p.className = "bk-pick" + (S.start == null ? " none" : "");
    p.textContent = S.start == null ? "No time picked yet. Choose a date and a start time above." : pickText(S.start);
    $("bk-submit").textContent = S.sending ? "Booking…" : (S.start == null ? "Book the call" : "Book " + S.duration + "-min call");
  }

  /* ================= Choices ================= */
  function setDuration(d) {
    S.duration = d;
    if (S.start != null && shownSlots().indexOf(S.start) < 0) S.start = null;   // keep the date; clear only the time
    renderAll();
  }
  function setZone(z) {
    S.zone = z;
    if (S.start != null) S.date = dateKey(S.start, tz());
    else if (S.date && !openDates()[S.date]) S.date = null;
    S.month = S.date ? S.date.slice(0, 7) : null;
    renderAll();
  }
  function setDate(k) {
    S.date = k;
    if (S.start != null && dateKey(S.start, tz()) !== k) S.start = null;
    renderCal(); renderTimes(); renderPick();
    var b = $("bk-cal").querySelector('[aria-pressed="true"]'); if (b) b.focus();
    if (stacked()) reveal($("h-time"));
  }
  function setStart(ms) {
    S.start = ms;
    renderTimes(); renderPick();
    var b = $("bk-times").querySelector('[aria-pressed="true"]'); if (b) b.focus();
    if (stacked()) reveal($("h-you"));
  }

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
    if (!isFinite(p.start)) return;
    S.date = dateKey(p.start, tz()); S.month = S.date.slice(0, 7);
    if (shownSlots().indexOf(p.start) >= 0) {
      S.start = p.start;
      renderAll();
      status("info", "Your time is picked", ["Check it below, add your name and email, and confirm. Nothing is booked until you press the button."]);
      reveal($("h-you"));
      $("bk-name").focus({ preventScroll: true });
    } else {
      S.start = null;
      var others = shownSlots().some(function (ms) { return dateKey(ms, tz()) === S.date; });
      status("warn", "That time is no longer free", [others ? "Here are the other times on that date." : "There are no other times on that date. Please pick another date."]);
      renderAll();
      reveal($(others ? "h-time" : "h-date"));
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
    if (S.start == null) { formError(["Please pick a start time first."]); var t = $("bk-times").querySelector("button") || $("bk-cal").querySelector(".open"); if (t) t.focus(); return; }
    if (!name || name.length > 80) return formError(["Please enter your name (up to 80 characters)."], $("bk-name"));
    if (email.length > 254 || /[,;\s]/.test(email) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return formError(["Please enter one valid email address."], $("bk-email"));
    if (notes.length > 500) return formError(["Please keep the notes under 500 characters."], $("bk-notes"));

    var key = JSON.stringify([S.start, S.duration, name, email, notes]);
    if (!S.attempt || S.attempt.key !== key) S.attempt = { key: key, id: uuid() };   // one requestId per attempt, kept for retries
    var payload = { action: "book", requestId: S.attempt.id, start: new Date(S.start).toISOString(), duration: S.duration,
      name: name, email: email, notes: notes, guestTimeZone: guestTZ, via: "web", website: $("bk-website").value };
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
      if (r && r.ok === true) return done(r, picked, dur);
      var code = r && r.code, msg = (r && typeof r.message === "string" && r.message) || "";
      if (code === "SLOT_TAKEN") {
        S.start = null; S.attempt = null;
        formError(["That time was just taken. Please pick another time; your details are kept."]);
        load(function () { return "keep-status"; });
        reveal($("h-time"));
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

  function done(r, picked, dur) {
    var ms = Date.parse(r.start) || picked, z = tz();
    $("bk-flow").hidden = true; status(null);
    $("bk-done-when").textContent = dayText(ms, z) + ", " + timeText(ms, z) + " " + zoneShort(z) + " · " + dur + " min";
    var meet = clear($("bk-done-meet"));
    if (typeof r.meetLink === "string" && /^https:\/\/meet\.google\.com\//.test(r.meetLink)) {
      meet.appendChild(document.createTextNode("Google Meet: "));
      meet.appendChild(el("a", { href: r.meetLink, target: "_blank", rel: "noopener", text: r.meetLink.replace(/^https:\/\//, "") }));
    } else {
      meet.textContent = "The Google Meet link will be in your invite.";
    }
    $("bk-done").hidden = false;
    $("bk-done").focus();
    S.start = null; S.attempt = null; $("bk-notes").value = "";
  }

  /* ================= AI agent prompt ================= */
  function copyPrompt() {
    var box = $("bk-agent-box"), msg = $("bk-agent-msg"), ta = $("bk-agent-text");
    ta.value = AGENT_PROMPT;
    box.hidden = false;
    var fallback = function () {
      msg.textContent = "Copy this prompt and paste it into your AI agent:";
      ta.focus(); ta.select();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(AGENT_PROMPT).then(function () {
        msg.textContent = "Copied. Paste it into Claude or another AI agent. This is the prompt:";
        $("bk-agent-btn").textContent = "Copied ✓";
        setTimeout(function () { $("bk-agent-btn").textContent = "Book with your AI agent"; }, 2500);
      }, fallback);
    } else fallback();
  }

  /* ================= Wiring ================= */
  $("bk-form").addEventListener("submit", submit);
  $("bk-agent-btn").addEventListener("click", copyPrompt);
  $("bk-again").addEventListener("click", function () {
    $("bk-done").hidden = true; S.date = null; S.month = null; load(); window.scrollTo(0, 0);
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
