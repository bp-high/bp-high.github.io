(function () {
  "use strict";

  var D = window.PORTFOLIO;
  var P = D.profile;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  };
  var isSmall = function () { return window.matchMedia("(max-width: 760px)").matches; };
  var isTouch = window.matchMedia("(hover: none)").matches;
  var byId = {};
  D.items.forEach(function (it) { byId[it.id] = it; });
  var folderById = {};
  D.folders.forEach(function (f) { folderById[f.id] = f; });

  /* ================= Icons ================= */
  var G = {
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1"/>',
    doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12.5h18"/>',
    branch: '<circle cx="6" cy="5.5" r="2"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7.5v9M18 10c0 4-7 3.5-11 7"/>',
    cyclone: '<circle cx="12" cy="12" r="2.2"/><path d="M14.5 6.2C9.5 3.6 3.6 7.6 5.2 13.2M9.5 17.8c5 2.6 10.9-1.4 9.3-7"/><path d="M8 6.5c-2 1-3 2.6-3.3 4M16 17.5c2-1 3-2.6 3.3-4"/>',
    train: '<rect x="6" y="3" width="12" height="13" rx="3"/><path d="M6 10h12"/><circle cx="9.5" cy="13" r=".6"/><circle cx="14.5" cy="13" r=".6"/><path d="M8.5 21l2-5M15.5 21l-2-5"/>',
    wave: '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>',
    sheet: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.5h16M4 14.5h16M10 4v16"/>',
    carrom: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="6" cy="6" r="1.2"/><circle cx="18" cy="6" r="1.2"/><circle cx="6" cy="18" r="1.2"/><circle cx="18" cy="18" r="1.2"/><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="1"/>',
    flame: '<path d="M12 3c.5 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2.6 1.6-3.8 2.2-5.6.9 1 1.6 1.7 2.6 2C12.4 7.4 12 5 12 3z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    flask: '<path d="M9 3h6M10 3v6l-5.2 9.2A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.8L14 9V3M7.2 15h9.6"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3.5 4M16 6h3a3 3 0 0 1-3.5 4M12 13v4M9 21h6M9.5 17h5v4h-5z"/>',
    building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.2 9 2.2 12 0v-5M22 9v5"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12.5 15H17"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    note: '<path d="M7 9h10M7 13h10M7 17h6"/>',
    person: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    reload: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>',
    hf: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.5 2.2 2 3.5 2s2.5-.5 3.5-2"/><circle cx="9" cy="10" r=".8"/><circle cx="15" cy="10" r=".8"/>',
    github: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    scholar: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.2 9 2.2 12 0v-5"/>',
    acl: '<path d="M4 19l8-15 8 15M7.5 13h9"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h2M11 14h2M14.5 14h2M7.5 17.5h2M11 17.5h2"/>'
  };
  function icon(name, cls) {
    return '<svg class="i ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (G[name] || G.doc) + "</svg>";
  }

  /* ================= Helpers ================= */
  function sortByDate(list) {
    return list.slice().sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
  }
  function itemsIn(folderId) {
    if (folderId === "recents") {
      return sortByDate(D.items.filter(function (it) { return /^(env|paper|project|sim)$/.test(it.kind); })).slice(0, 12);
    }
    if (folderId === "videos") return sortByDate(D.items.filter(function (it) { return it.video; }));
    return sortByDate(D.items.filter(function (it) { return it.folder.indexOf(folderId) >= 0; }));
  }
  var kindLabel = { env: "RL environment", sim: "Agent simulation", paper: "Paper", project: "Project", job: "Role", edu: "Education", oss: "Open source", work: "Evaluation work" };
  var folderDesc = {
    recents: "The latest things I've shipped, newest first.",
    envs: "Environments built from real operational data: real trains, real floods, real storms, real documents. Most are graded against a proven optimum (CP-SAT, LP, stochastic LP), so a score of 1.0 means the model found the best possible plan.",
    evals: "Benchmarks, graders and evaluation infrastructure, from MMTEB to spreadsheet-agent evals at Microsoft.",
    papers: "Peer-reviewed work at ICLR and ACL venues. " + P.scholar.citations + " citations on Google Scholar.",
    projects: "Agent tooling, an LLM agent living in a virtual world, and other applied projects.",
    videos: "Short clips of the environments in action, including the ones from my posts on X. Hover a thumbnail to preview it.",
    work: "Where I've worked and studied.",
    oss: "Upstream contributions to open-source ML libraries."
  };

  function thumbHTML(it, opts) {
    opts = opts || {};
    var inner;
    if (it.image) inner = '<img src="' + esc(it.image) + '" alt="" loading="lazy">';
    else if (it.logo) return '<div class="thumb logo-thumb"><img src="' + esc(it.logo) + '" alt="' + esc(it.title) + ' logo" loading="lazy"></div>';
    else if (it.kind === "job" || it.kind === "edu" || it.kind === "oss") inner = '<span class="t-initial">' + esc((it.shortTitle || it.title).replace(/[^A-Za-z]/g, "").slice(0, 2)) + "</span>";
    else inner = icon(it.glyph);
    var badge = opts.badge && it.kind === "paper" ? '<span class="t-badge">' + esc(it.dateLabel) + "</span>" : "";
    var vb = it.video ? '<span class="t-play">' + icon("play") + "</span>" : "";
    return '<div class="thumb" style="--acc:' + esc(it.accent || "#3b6fd8") + '"' + (it.video ? ' data-video="' + esc(it.video.src) + '"' : "") + ">" + inner + badge + vb + "</div>";
  }

  /* ================= Window manager ================= */
  var wins = {};
  var zTop = 10;
  var cascade = 0;
  var area = function () {
    var d = $("#desktop").getBoundingClientRect();
    return { w: d.width, h: d.height - 92 };
  };

  function focusWin(id) {
    var w = wins[id];
    if (!w) return;
    $$(".win.active").forEach(function (el) { el.classList.remove("active"); });
    w.el.classList.add("active");
    w.el.style.zIndex = ++zTop;
    $("#mb-app-name").textContent = w.appName;
    refreshDock();
  }

  function openWin(opts) {
    var id = opts.id;
    if (wins[id]) {
      var w0 = wins[id];
      if (w0.el.classList.contains("min")) restoreWin(id);
      if (opts.update) opts.update(w0);
      focusWin(id);
      return w0;
    }
    var a = area();
    var w = Math.min(opts.w || 760, a.w - 40);
    var h = Math.min(opts.h || 520, a.h - 30);
    var x = opts.x != null ? opts.x : Math.max(20, (a.w - w) / 2 + ((cascade % 6) - 2) * 26);
    var y = opts.y != null ? opts.y : Math.max(10, Math.min((a.h - h) / 2 - 20 + ((cascade % 6) - 2) * 22, a.h - h));
    cascade++;

    var el = document.createElement("section");
    el.className = "win " + (opts.cls || "");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", opts.title);
    el.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px;";
    el.innerHTML =
      '<div class="titlebar">' +
        '<div class="lights">' +
          '<button class="l-close" aria-label="Close">' + icon("x") + "</button>" +
          '<button class="l-min" aria-label="Minimize">' + icon("minus") + "</button>" +
          '<button class="l-zoom" aria-label="Zoom">' + icon("plus") + "</button>" +
        "</div>" +
        '<div class="t-title"></div>' +
        '<div class="t-tools"></div>' +
      "</div>" +
      '<div class="wbody"></div>' +
      '<div class="resizer r-e"></div><div class="resizer r-s"></div><div class="resizer r-se"></div><div class="resizer r-w"></div>';
    $("#windows").appendChild(el);
    var rec = { id: id, el: el, app: opts.app, appName: opts.appName || "Finder", body: $(".wbody", el), tools: $(".t-tools", el), titleEl: $(".t-title", el) };
    rec.setTitle = function (t) { rec.titleEl.textContent = t; el.setAttribute("aria-label", t); };
    rec.setTitle(opts.title);
    wins[id] = rec;

    $(".l-close", el).addEventListener("click", function (e) { e.stopPropagation(); closeWin(id); });
    $(".l-min", el).addEventListener("click", function (e) { e.stopPropagation(); minimizeWin(id); });
    $(".l-zoom", el).addEventListener("click", function (e) { e.stopPropagation(); zoomWin(id); });
    $(".titlebar", el).addEventListener("dblclick", function (e) { if (!e.target.closest("button,input,a")) zoomWin(id); });
    el.addEventListener("pointerdown", function () { focusWin(id); }, true);
    makeDraggable(rec);
    makeResizable(rec);

    if (opts.render) opts.render(rec);
    focusWin(id);
    return rec;
  }

  function closeWin(id) {
    var w = wins[id];
    if (!w) return;
    if (w.onClose) w.onClose();
    w.el.classList.add("closing");
    delete wins[id];
    setTimeout(function () { w.el.remove(); }, 160);
    var rest = Object.keys(wins).map(function (k) { return wins[k]; }).filter(function (x) { return !x.el.classList.contains("min"); });
    rest.sort(function (a, b) { return (+b.el.style.zIndex) - (+a.el.style.zIndex); });
    if (rest[0]) focusWin(rest[0].id); else { $("#mb-app-name").textContent = "Finder"; refreshDock(); }
    if (location.hash && location.hash.indexOf(id.replace(/^item:/, "")) >= 0) history.replaceState(null, "", location.pathname);
  }

  function minimizeWin(id) {
    var w = wins[id];
    if (!w) return;
    var dockEl = $('.dock-item[data-app="' + w.app + '"]') || $(".dock-item");
    var r = w.el.getBoundingClientRect();
    var d = dockEl.getBoundingClientRect();
    var dx = d.left + d.width / 2 - (r.left + r.width / 2);
    var dy = d.top - (r.top + r.height / 2);
    $$("video", w.el).forEach(function (v) { v.pause(); });
    w.el.classList.add("minimizing");
    w.el.style.transform = "translate(" + dx + "px," + dy + "px) scale(.08)";
    setTimeout(function () {
      w.el.classList.add("min");
      w.el.classList.remove("minimizing", "active");
      w.el.style.transform = "";
      refreshDock();
    }, 320);
  }
  function restoreWin(id) {
    var w = wins[id];
    if (!w) return;
    w.el.classList.remove("min");
    $$("video[autoplay]", w.el).forEach(function (v) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); });
    w.el.style.animation = "none";
    void w.el.offsetWidth;
    w.el.style.animation = "";
    focusWin(id);
  }
  function zoomWin(id) {
    var w = wins[id];
    if (!w || isSmall()) return;
    var el = w.el;
    el.classList.add("anim");
    if (w.prev) {
      el.style.left = w.prev.l; el.style.top = w.prev.t; el.style.width = w.prev.w; el.style.height = w.prev.h;
      w.prev = null; el.classList.remove("zoomed");
    } else {
      w.prev = { l: el.style.left, t: el.style.top, w: el.style.width, h: el.style.height };
      var a = area();
      el.style.left = "0px"; el.style.top = "0px"; el.style.width = a.w + "px"; el.style.height = a.h + "px";
      el.classList.add("zoomed");
    }
    setTimeout(function () { el.classList.remove("anim"); }, 260);
  }

  function shield(cursor) {
    var s = document.createElement("div");
    s.className = "drag-shield";
    s.style.cursor = cursor;
    document.body.appendChild(s);
    return s;
  }
  function makeDraggable(rec) {
    var bar = $(".titlebar", rec.el);
    bar.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || isSmall() || e.target.closest("button,input,a,.t-tools")) return;
      var el = rec.el;
      var sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
      var moved = false, sh = null;
      function mv(ev) {
        var dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 3) return;
        if (!moved) { moved = true; sh = shield("grabbing"); if (rec.prev) { rec.prev = null; el.classList.remove("zoomed"); } }
        var a = area();
        el.style.left = Math.min(Math.max(ox + dx, -el.offsetWidth + 80), a.w - 80) + "px";
        el.style.top = Math.min(Math.max(oy + dy, 0), a.h + 40) + "px";
      }
      function up() {
        window.removeEventListener("pointermove", mv);
        window.removeEventListener("pointerup", up);
        if (sh) sh.remove();
      }
      window.addEventListener("pointermove", mv);
      window.addEventListener("pointerup", up);
    });
  }
  function makeResizable(rec) {
    $$(".resizer", rec.el).forEach(function (hnd) {
      hnd.addEventListener("pointerdown", function (e) {
        e.preventDefault(); e.stopPropagation();
        var el = rec.el, sx = e.clientX, sy = e.clientY, ow = el.offsetWidth, oh = el.offsetHeight, ol = el.offsetLeft;
        var dirE = hnd.classList.contains("r-e") || hnd.classList.contains("r-se");
        var dirS = hnd.classList.contains("r-s") || hnd.classList.contains("r-se");
        var dirW = hnd.classList.contains("r-w");
        var sh = shield(getComputedStyle(hnd).cursor);
        function mv(ev) {
          if (dirE) el.style.width = Math.max(340, ow + ev.clientX - sx) + "px";
          if (dirS) el.style.height = Math.max(220, oh + ev.clientY - sy) + "px";
          if (dirW) {
            var nw = Math.max(340, ow - (ev.clientX - sx));
            el.style.width = nw + "px";
            el.style.left = ol + (ow - nw) + "px";
          }
        }
        function up() { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); sh.remove(); }
        window.addEventListener("pointermove", mv);
        window.addEventListener("pointerup", up);
      });
    });
  }

  /* ================= Charts ================= */
  function fmtVal(v, f) {
    if (f === "int") return String(Math.round(v));
    var s = v.toFixed(3);
    if (s.slice(-1) === "0") s = v.toFixed(2);
    return s;
  }
  function chartHTML(c, acc) {
    var max = c.max || Math.max.apply(null, c.rows.map(function (r) { return r.value; }));
    var pct = function (v) { return Math.max(0, Math.min(100, (v / max) * 100)); };
    var ticks = [0, max / 2, max];
    var rows = c.rows.map(function (r, i) {
      return '<div class="c-row" data-i="' + i + '">' +
        '<div class="c-label' + (r.muted ? " muted" : "") + '">' + esc(r.label) + "</div>" +
        '<div class="c-track"><div class="c-bar' + (r.muted ? " muted" : "") + '" data-w="' + pct(r.value) + '" style="width:0"></div>' +
        '<span class="c-val">' + fmtVal(r.value, c.format) + "</span></div></div>";
    }).join("");
    var axis = ticks.map(function (t) { return '<span style="left:' + pct(t) + '%">' + fmtVal(t, c.format === "int" ? "int" : "") + "</span>"; }).join("");
    var table = '<table class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"><caption>' + esc(c.title) + "</caption>" +
      c.rows.map(function (r) { return "<tr><th>" + esc(r.label) + "</th><td>" + fmtVal(r.value, c.format) + "</td></tr>"; }).join("") + "</table>";
    return '<figure class="chart" style="--bar:' + esc(acc) + ';margin-left:0;margin-right:0">' +
      '<figcaption><div class="c-title">' + esc(c.title) + '</div><div class="c-note">' + esc(c.note || "") + "</div></figcaption>" +
      '<div class="c-plot" aria-hidden="true">' + rows + '<div class="c-overlay"></div>' +
      '<div class="c-axis-row" style="display:grid;grid-template-columns:minmax(110px,36%) 1fr;gap:12px"><span></span><div class="c-axis">' + axis + "</div></div></div>" +
      table + "</figure>";
  }
  function mountChart(root, c) {
    var plot = $(".c-plot", root);
    if (!plot) return;
    // place gridlines & ref line in the track column using measured geometry
    var placeOverlay = function () {
      var track = $(".c-track", plot);
      if (!track) return;
      var pr = plot.getBoundingClientRect(), tr = track.getBoundingClientRect();
      var lw = tr.left - pr.left, pw = tr.width - 54; // leave room for the value label
      var ov = $(".c-overlay", plot);
      var max = c.max;
      var html = [0, max / 2, max].map(function (t) { return '<div class="c-grid" style="left:' + (lw + (t / max) * pw) + 'px"></div>'; }).join("");
      if (c.refLine) {
        var rx = lw + (c.refLine.value / max) * pw;
        html += '<div class="c-ref' + (rx > pr.width * 0.55 ? " flip" : "") + '" style="left:' + rx + 'px"><span>' + esc(c.refLine.label) + "</span></div>";
      }
      ov.innerHTML = html;
      $$(".c-bar", plot).forEach(function (b) { b.style.maxWidth = pw + "px"; b.style.width = (+b.dataset.w / 100) * pw + "px"; });
      var ax = $(".c-axis", plot);
      $$("span", ax).forEach(function (s, i) { s.style.left = ((i / 2) * pw) + "px"; });
    };
    requestAnimationFrame(function () { requestAnimationFrame(placeOverlay); });
    if (window.ResizeObserver) new ResizeObserver(placeOverlay).observe(plot);
    $$(".c-row", plot).forEach(function (row) {
      var r = c.rows[+row.dataset.i];
      row.addEventListener("pointerenter", function (e) {
        showTip("<b>" + esc(r.label) + "</b><br>" + (c.format === "int" ? "" : "Score ") + "<b>" + fmtVal(r.value, c.format) + "</b>" +
          (c.refLine ? "<br>" + (r.value >= c.refLine.value ? "Above " : "Below ") + esc(c.refLine.label.replace(/\s[\d.]+$/, "")) : ""), e);
      });
      row.addEventListener("pointermove", moveTip);
      row.addEventListener("pointerleave", hideTip);
    });
  }
  var tipEl = $("#tip");
  function showTip(html, e) { tipEl.innerHTML = html; tipEl.hidden = false; moveTip(e); }
  function moveTip(e) {
    var x = e.clientX + 14, y = e.clientY + 14;
    var r = tipEl.getBoundingClientRect();
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14;
    if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
    tipEl.style.left = x + "px"; tipEl.style.top = y + "px";
  }
  function hideTip() { tipEl.hidden = true; }


  /* hover a thumbnail to preview its clip */
  function hoverPreview(root) {
    if (isTouch) return;
    $$("[data-video]", root).forEach(function (box) {
      var host = box.closest("button,.f-item,.fav,.w-feature") || box;
      var v = null;
      host.addEventListener("pointerenter", function () {
        if (v) return;
        v = document.createElement("video");
        v.className = "hover-vid"; v.muted = true; v.loop = true; v.playsInline = true; v.src = box.dataset.video;
        box.appendChild(v);
        var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      });
      host.addEventListener("pointerleave", function () { if (v) { v.pause(); box.removeChild(v); v = null; } });
    });
  }

  /* ================= Apps ================= */
  var Apps = {};

  // ---------- Finder ----------
  Apps.finder = function (folderId) {
    folderId = folderId || "recents";
    var existing = wins.finder;
    if (existing) { existing.go(folderId); restoreOrFocus("finder"); return; }
    openWin({
      id: "finder", app: "finder", appName: "Finder", title: "Portfolio", w: 940, h: 600,
      render: function (rec) {
        var view = store.get("bp-view") || "grid";
        var current = folderId, query = "", selected = null;
        rec.tools.innerHTML =
          '<button class="tbtn" data-v="grid" aria-label="Icon view">' + icon("grid") + "</button>" +
          '<button class="tbtn" data-v="list" aria-label="List view">' + icon("list") + "</button>" +
          '<label class="f-search-wrap">' + icon("search") + '<input class="f-search" type="search" placeholder="Search" aria-label="Search this folder"></label>';
        rec.body.innerHTML =
          '<div class="finder"><nav class="f-side"><h5>Bhavish</h5>' +
          D.folders.map(function (f) {
            return '<button data-f="' + f.id + '">' + icon(f.icon) + "<span>" + esc(f.name) + '</span><span class="cnt">' + (f.id === "recents" ? "" : itemsIn(f.id).length) + "</span></button>";
          }).join("") +
          "<h5>Locations</h5>" +
          '<button data-open="resume">' + icon("doc") + "<span>Résumé.pdf</span></button>" +
          '<button data-open="notes">' + icon("note") + "<span>About me</span></button>" +
          '<button data-open="browser">' + icon("compass") + "<span>Live Spaces</span></button>" +
          '</nav><div class="f-main"><label class="f-msearch">' + icon("search") + '<input type="search" placeholder="Search projects, papers, people…" aria-label="Search"></label><div class="f-tabs">' +
          D.folders.map(function (f) { return '<button data-f="' + f.id + '">' + esc(f.name) + "</button>"; }).join("") +
          '</div><div class="f-head"><h2></h2><p></p></div><div class="f-desc"></div><div class="f-content" style="flex:1;min-height:0;display:flex;flex-direction:column"></div>' +
          '<div class="f-path"></div></div></div>';
        var inputs = [$(".f-search", rec.tools), $(".f-msearch input", rec.body)];
        var input = inputs[0];
        inputs.forEach(function (inp) {
          inp.addEventListener("input", function () {
            inputs.forEach(function (o) { if (o !== inp) o.value = inp.value; });
            input = inp;
            query = inp.value.trim().toLowerCase(); draw();
          });
        });
        $$("[data-v]", rec.tools).forEach(function (b) {
          b.addEventListener("click", function () { view = b.dataset.v; store.set("bp-view", view); draw(); });
        });
        $$("[data-f]", rec.body).forEach(function (b) { b.addEventListener("click", function () { rec.go(b.dataset.f); }); });
        $$("[data-open]", rec.body).forEach(function (b) { b.addEventListener("click", function () { Apps[b.dataset.open](); }); });

        rec.go = function (f) {
          current = f; query = ""; inputs.forEach(function (o) { o.value = ""; }); selected = null; draw(); setHash("folder/" + f);
          var c0 = $(".f-content", rec.body); if (c0.firstChild && c0.firstChild.scrollTo) c0.firstChild.scrollTo(0, 0);
        };
        function draw() {
          var f = folderById[current];
          rec.setTitle(f.name);
          $$("[data-f]", rec.body).forEach(function (b) { b.classList.toggle("on", b.dataset.f === current); });
          var chip = $(".f-tabs .on", rec.body);
          if (chip) { var tabs = chip.parentNode; tabs.scrollTo({ left: chip.offsetLeft - tabs.clientWidth / 2 + chip.offsetWidth / 2, behavior: "smooth" }); }
          $$("[data-v]", rec.tools).forEach(function (b) { b.classList.toggle("on", b.dataset.v === view); });
          var list = itemsIn(current);
          if (query) list = D.items.filter(function (it) { return searchText(it).indexOf(query) >= 0; });
          $(".f-head h2", rec.body).textContent = query ? "Searching “" + input.value + "”" : f.name;
          $(".f-head p", rec.body).textContent = list.length + (list.length === 1 ? " item" : " items");
          $(".f-desc", rec.body).textContent = query ? "" : folderDesc[current] || "";
          $(".f-path", rec.body).innerHTML = "Bhavish " + icon("chev") + " " + esc(query ? "Search" : f.name);
          var c = $(".f-content", rec.body);
          if (!list.length) { c.innerHTML = '<div class="empty">No matches.</div>'; return; }
          if (current === "work" && !query) {
            c.innerHTML = '<div class="timeline" style="overflow:auto;flex:1">' + list.map(function (it) {
              return '<div class="tl-row" data-id="' + it.id + '" tabindex="0"><div class="tl-date">' + esc(it.dateLabel) + (it.logo ? '<div class="tl-logo"><img src="' + esc(it.logo) + '" alt="' + esc(it.title) + ' logo"></div>' : "") + '</div><div><div class="tl-t">' + esc(it.title) + '</div><div class="tl-s">' + esc(it.subtitle) + '</div><div class="tl-b">' + esc(it.blurb) + "</div></div></div>";
            }).join("") + "</div>";
          } else if (view !== "list" && !list.some(function (it) { return it.image || it.video; })) {
            c.innerHTML = '<div class="f-rows">' + list.map(function (it) {
              var tile = it.logo
                ? '<span class="r-tile logo"><img src="' + esc(it.logo) + '" alt=""></span>'
                : '<span class="r-tile" style="--acc:' + esc(it.accent || "#3b6fd8") + '">' + (it.kind === "oss" ? icon("branch") : icon(it.glyph)) + "</span>";
              var meta = it.kind === "paper" ? esc(it.subtitle) + (it.citations ? " · " + it.citations + " citations" : "") : esc(it.dateLabel) + " · " + esc(it.subtitle);
              return '<button class="f-row" data-id="' + it.id + '">' + tile + '<span class="r-text"><span class="r-t">' + esc(it.shortTitle || it.title) +
                '</span><span class="r-m">' + meta + '</span><span class="r-b">' + esc(it.blurb) + '</span></span><span class="r-go">' + icon("chev") + "</span></button>";
            }).join("") + "</div>";
          } else if (view === "list") {
            c.innerHTML = '<div class="f-list"><table><thead><tr><th>Name</th><th>Date</th><th>Kind</th><th>Detail</th></tr></thead><tbody>' +
              list.map(function (it) {
                return '<tr data-id="' + it.id + '" tabindex="0"><td><span class="ln"><span class="dot" style="--acc:' + esc(it.accent) + '"></span>' + esc(it.shortTitle || it.title) + "</span></td><td>" + esc(it.dateLabel) + "</td><td>" + esc(kindLabel[it.kind]) + "</td><td>" + esc(it.subtitle) + "</td></tr>";
              }).join("") + "</tbody></table></div>";
          } else {
            c.innerHTML = '<div class="f-grid">' + list.map(function (it) {
              return '<button class="f-item" data-id="' + it.id + '">' + thumbHTML(it, { badge: true }) +
                '<span class="f-name">' + esc(it.shortTitle || it.title) + '</span><span class="f-meta">' + esc(it.dateLabel) + " · " + esc(kindLabel[it.kind]) + "</span></button>";
            }).join("") + "</div>";
          }
          hoverPreview(c);
          $$("[data-id]", c).forEach(function (el) {
            el.addEventListener("click", function () {
              if (isTouch || current === "work" || el.classList.contains("sel")) { openItem(el.dataset.id); return; }
              $$("[data-id].sel", c).forEach(function (s) { s.classList.remove("sel"); });
              el.classList.add("sel"); selected = el.dataset.id;
            });
            el.addEventListener("dblclick", function () { openItem(el.dataset.id); });
            el.addEventListener("keydown", function (e) { if (e.key === "Enter") openItem(el.dataset.id); });
          });
        }
        draw();
        setHash("folder/" + current);
      }
    });
  };
  function restoreOrFocus(id) { if (wins[id].el.classList.contains("min")) restoreWin(id); else focusWin(id); }
  function searchText(it) {
    return [it.title, it.shortTitle, it.subtitle, it.blurb, (it.tags || []).join(" "), it.venue, kindLabel[it.kind]].join(" ").toLowerCase();
  }

  // ---------- Item / Quick Look ----------
  function openItem(id) {
    var it = byId[id];
    if (!it) return;
    var wid = "item:" + id;
    var big = it.kind === "env" || it.chart;
    openWin({
      id: wid, app: "finder", appName: "Quick Look", title: it.shortTitle || it.title,
      w: big ? 820 : 680, h: big ? 640 : 520,
      render: function (rec) {
        var acc = it.accent || "#3b6fd8";
        var heroImg = it.image ? '<img src="' + esc(it.image) + '" alt="' + esc(it.title) + '">' : icon(it.glyph);
        if (!it.image && it.logo) heroImg = '<span class="ql-logo"><img src="' + esc(it.logo) + '" alt="' + esc(it.title) + ' logo"></span>';
        var hero = it.video
          ? '<figure class="ql-media"><video src="' + esc(it.video.src) + '" poster="' + esc(it.video.poster) + '" style="aspect-ratio:' + esc(it.video.ratio || "16 / 9") +
            '" autoplay muted loop playsinline controls preload="metadata"></video><figcaption><span class="ql-mk">' + esc(kindLabel[it.kind]) + " · " + esc(it.dateLabel) + "</span>" + esc(it.video.caption || "") + "</figcaption></figure>"
          : '<div class="ql-hero' + (it.image ? "" : " short") + (!it.image && it.logo ? " logo" : "") + '">' + heroImg + '<span class="ql-k">' + esc(kindLabel[it.kind]) + " · " + esc(it.dateLabel) + "</span></div>";
        var links = (it.links || []).map(function (l) {
          var ic = l.embed ? "play" : "ext";
          return '<a class="btn' + (l.primary ? " primary" : "") + '" href="' + esc(l.url) + '" target="_blank" rel="noopener"' +
            (l.embed ? ' data-embed="' + esc(l.embed) + '" data-title="' + esc(it.shortTitle || it.title) + '"' : "") + ">" + icon(ic) + esc(l.label) + "</a>";
        }).join("");
        var meta = "";
        if (it.kind === "paper") {
          meta = '<div class="ql-meta">' + esc(it.authors) + "<br>" + esc(it.venue) + (it.citations ? " · " + it.citations + " citations" : "") + "</div>";
        }
        rec.body.innerHTML =
          '<article class="ql" style="--acc:' + esc(acc) + '">' +
          hero +
          '<div class="ql-body">' +
          "<h1>" + esc(it.title) + "</h1>" +
          '<div class="ql-sub">' + esc(it.subtitle) + "</div>" + meta +
          (it.tags ? '<div class="chips">' + it.tags.map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("") + "</div>" : "") +
          (links ? '<div class="btns">' + links + "</div>" : "") +
          (it.stats ? '<div class="stats">' + it.stats.map(function (s) { return '<div class="stat"><div class="k">' + esc(s.k) + '</div><div class="v">' + esc(s.v) + "</div></div>"; }).join("") + "</div>" : "") +
          '<p class="lead">' + esc(it.blurb) + "</p>" +
          (it.chart ? "<h3>Results</h3>" + chartHTML(it.chart, chartColor(acc)) : "") +
          (it.highlights && it.highlights.length ? "<h3>" + (it.kind === "job" ? "Highlights" : it.kind === "sim" ? "What's inside" : "How it works") + '</h3><ul class="hl">' + it.highlights.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + "</ul>" : "") +
          (it.disclaimer ? '<div class="note">' + esc(it.disclaimer) + "</div>" : "") +
          "</div></article>";
        if (it.chart) mountChart(rec.body, it.chart);
        $$("[data-embed]", rec.body).forEach(function (a) {
          a.addEventListener("click", function (e) {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            Apps.browser({ url: a.href, embed: a.dataset.embed, title: a.dataset.title });
          });
        });
      }
    });
    setHash("item/" + id);
  }
  function chartColor(acc) {
    var dark = document.documentElement.getAttribute("data-theme") === "dark" ||
      (!document.documentElement.getAttribute("data-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    return dark ? "color-mix(in oklab, " + acc + " 72%, white)" : acc;
  }

  // ---------- Browser ----------
  Apps.browser = function (o) {
    o = o || {};
    openWin({
      id: "browser", app: "browser", appName: "Spaces", title: o.title || "Live Spaces", w: 1080, h: 680,
      update: function (rec) { rec.load(o); },
      render: function (rec) {
        rec.tools.style.flex = "1";
        rec.load = function (o2) {
          var o3 = o2 || {};
          if (!o3.embed) { start(); return; }
          rec.setTitle(o3.title || "Space");
          rec.tools.innerHTML =
            '<button class="tbtn" data-act="home" aria-label="Start page">' + icon("grid") + "</button>" +
            '<button class="tbtn" data-act="reload" aria-label="Reload">' + icon("reload") + "</button>" +
            '<div class="url">' + icon("lock") + "<span>" + esc(o3.url.replace(/^https?:\/\//, "")) + "</span></div>" +
            '<a class="tbtn" href="' + esc(o3.url) + '" target="_blank" rel="noopener" aria-label="Open in new tab">' + icon("ext") + "</a>";
          rec.body.innerHTML = '<div class="browser"><div class="frame-wrap"><iframe title="' + esc(o3.title || "Space") + '" src="' + esc(o3.embed) +
            '" allow="clipboard-write; fullscreen; autoplay" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
            '<div class="frame-load"><div class="spinner"></div><div>Loading the Space…<br><span style="font-size:12px">Hugging Face Spaces can take up to a minute to wake up.</span></div>' +
            '<a class="btn" href="' + esc(o3.url) + '" target="_blank" rel="noopener">' + icon("ext") + "Open on huggingface.co</a></div></div></div>";
          var fr = $("iframe", rec.body), ld = $(".frame-load", rec.body);
          fr.addEventListener("load", function () { ld.classList.add("gone"); });
          $('[data-act="home"]', rec.tools).addEventListener("click", start);
          $('[data-act="reload"]', rec.tools).addEventListener("click", function () { ld.classList.remove("gone"); fr.src = fr.src; });
        };
        function start() {
          rec.setTitle("Live Spaces");
          rec.tools.innerHTML = '<div class="url">' + icon("search") + "<span>huggingface.co/bpHigh</span></div>" +
            '<a class="tbtn" href="https://huggingface.co/bpHigh" target="_blank" rel="noopener" aria-label="Open profile in new tab">' + icon("ext") + "</a>";
          var favs = D.items.filter(function (it) { return (it.links || []).some(function (l) { return l.embed; }); });
          rec.body.innerHTML = '<div class="startpage"><h2>Live Spaces</h2><p>Every environment runs on Hugging Face. Pick one to open it right here.</p><div class="fav-grid">' +
            favs.map(function (it) {
              var l = it.links.filter(function (x) { return x.embed; })[0];
              return '<button class="fav" data-id="' + it.id + '">' + thumbHTML(it) + '<div class="fv-b"><div class="fv-t">' + esc(it.shortTitle || it.title) + '</div><div class="fv-s">' + esc(l.label) + "</div></div></button>";
            }).join("") + "</div></div>";
          hoverPreview(rec.body);
          $$(".fav", rec.body).forEach(function (b) {
            b.addEventListener("click", function () {
              var it = byId[b.dataset.id], l = it.links.filter(function (x) { return x.embed; })[0];
              rec.load({ url: l.url, embed: l.embed, title: it.shortTitle || it.title });
            });
          });
        }
        rec.load(o);
      }
    });
  };

  // ---------- Notes (About) ----------
  Apps.notes = function (which) {
    which = which || "about";
    if (wins.notes) { wins.notes.show(which); restoreOrFocus("notes"); return; }
    var a = area();
    openWin({
      id: "notes", app: "notes", appName: "Notes", title: "About me", w: 760, h: 560,
      x: a.w > 1200 ? 340 : undefined, y: a.w > 1200 ? 30 : undefined,
      render: function (rec) {
        var notes = [
          { id: "about", t: "About me", s: P.headline },
          { id: "news", t: "News", s: D.news[0].text },
          { id: "now", t: "Now", s: P.role },
          { id: "skills", t: "Toolbox", s: "Python, TRL, Unsloth, OpenEnv, MCP…" }
        ];
        rec.body.innerHTML = '<div class="notes"><nav class="n-list">' +
          notes.map(function (n) { return '<button data-n="' + n.id + '"><div class="nt">' + esc(n.t) + '</div><div class="ns">' + esc(n.s) + "</div></button>"; }).join("") +
          '</nav><div style="flex:1;min-width:0;display:flex;flex-direction:column"><div class="n-tabs">' +
          notes.map(function (n) { return '<button data-n="' + n.id + '">' + esc(n.t) + "</button>"; }).join("") +
          '</div><div class="n-body"></div></div></div>';
        $$("[data-n]", rec.body).forEach(function (b) { b.addEventListener("click", function () { rec.show(b.dataset.n); }); });
        rec.show = function (id) {
          $$("[data-n]", rec.body).forEach(function (b) { b.classList.toggle("on", b.dataset.n === id); });
          var n = notes.filter(function (x) { return x.id === id; })[0];
          rec.setTitle(n.t);
          var body = $(".n-body", rec.body), html = "";
          if (id === "about") {
            html = '<div class="n-me"><img src="' + esc(P.photo) + '" alt="Bhavish Pahwa"><div><h1>' + esc(P.name) + '</h1><div style="color:var(--text-2)">' + esc(P.role) + "</div></div></div>" +
              "<p><b>" + esc(P.headline) + "</b></p><p>" + esc(P.summary) + "</p>" +
              "<p>Start with <a data-item=\"cyclonesim\">CycloneSim</a>, <a data-item=\"railsim\">RailSimEnv</a> and <a data-item=\"railsim-inkling\">how RL taught Inkling 2 Small to dispatch trains</a>, or open the <a data-folder=\"envs\">RL Environments</a> folder.</p>" +
              '<div class="btns"><button class="btn primary" data-app="resume">' + icon("doc") + 'Résumé</button><button class="btn" data-app="contacts">' + icon("mail") + 'Contact</button><button class="btn" data-folder="papers">' + icon("scholar") + "Papers</button></div>";
          } else if (id === "news") {
            html = "<h1>News</h1><ul class=\"news\">" + D.news.map(function (x) { return '<li><span class="nd">' + esc(x.date) + "</span><span>" + esc(x.text) + (x.item ? ' <a data-item="' + x.item + '">Open →</a>' : "") + "</span></li>"; }).join("") + "</ul>";
          } else if (id === "now") {
            html = "<h1>Now</h1><p>" + esc(P.role) + ": working on applied AI for global health, development and education across the foundation's India portfolio.</p>" +
              "<p>On the side I keep building simulation-based RL environments from public data, where every task has a provable optimum, so a model's score means something. The latest, <a data-item=\"cyclonesim\">CycloneSim</a>, ran live while Cyclone Akvan crossed the coast near Gopalpur.</p>" +
              "<p>Previously: two years on Microsoft's PROSE team (Excel Agent, =COPILOT, spreadsheet-agent evals), and before that ML at Mindtickle.</p>";
          } else {
            html = "<h1>Toolbox</h1><dl class=\"skills\">" + D.skills.map(function (s) { return "<dt>" + esc(s[0]) + "</dt><dd>" + esc(s[1]) + "</dd>"; }).join("") + "</dl>";
          }
          body.innerHTML = html;
          wireLinks(body);
        };
        rec.show(which);
      }
    });
  };
  function wireLinks(root) {
    $$("[data-item]", root).forEach(function (a) { a.style.cursor = "pointer"; a.addEventListener("click", function (e) { e.preventDefault(); openItem(a.dataset.item); }); });
    $$("[data-folder]", root).forEach(function (a) { a.style.cursor = "pointer"; a.addEventListener("click", function (e) { e.preventDefault(); Apps.finder(a.dataset.folder); }); });
    $$("[data-app]", root).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); Apps[a.dataset.app](); }); });
  }

  // ---------- Résumé ----------
  Apps.resume = function () {
    openWin({
      id: "resume", app: "resume", appName: "Preview", title: "Bhavish_Pahwa_Resume.pdf", w: 860, h: 680,
      render: function (rec) {
        rec.tools.innerHTML =
          '<a class="tbtn" href="' + esc(P.resumePdf) + '" target="_blank" rel="noopener">' + icon("ext") + "<span>Open PDF</span></a>" +
          '<a class="tbtn" href="' + esc(P.resumePdf) + '" download>' + icon("download") + "<span>Download</span></a>";
        var job = function (id) { return byId[id]; };
        var exp = ["gates", "microsoft", "mindtickle", "amazon"].map(job);
        var proj = ["code-assist-tools", "officedocs", "railsim", "carrom", "ember", "vla-memory", "research-buddy"].map(job);
        var pubs = ["mmteb", "semeval23", "wassa23", "tamilnlp22", "conda"].map(job);
        var li = function (arr) { return "<ul>" + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; };
        rec.body.innerHTML = '<div class="resume-wrap"><div class="paper">' +
          "<h1>BHAVISH PAHWA</h1>" +
          '<div class="contact"><a href="mailto:bhavishpahwa@gmail.com">bhavishpahwa@gmail.com</a> | <a href="https://www.linkedin.com/in/bhavishpahwa" target="_blank" rel="noopener">linkedin.com/in/bhavishpahwa</a> | <a href="https://github.com/bp-high" target="_blank" rel="noopener">github.com/bp-high</a> | <a href="https://huggingface.co/bpHigh" target="_blank" rel="noopener">huggingface.co/bpHigh</a></div>' +
          "<h2>Summary</h2><p>AI engineer with 4 years of experience shipping LLM-powered applications end to end, from RAG and retrieval pipelines to agentic tool-calling systems, fine-tuning, and the evaluation and monitoring that keeps them working in production. Contributed to publicly released Microsoft features (Excel Agent, =COPILOT). Build daily with AI coding agents and have shipped my own MCP tooling to make them work better on large codebases. Published at ACL venues and ICLR.</p>" +
          "<h2>Technical skills</h2>" + D.skills.map(function (s) { return "<p><b>" + esc(s[0]) + ":</b> " + esc(s[1]) + "</p>"; }).join("") +
          "<h2>Industry experience</h2>" + exp.map(function (e) {
            return '<div class="r-row"><span>' + esc(e.title) + "</span><span>" + esc(e.dateLabel) + '</span></div><div class="r-sub"><span>' + esc(e.subtitle) + "</span></div>" + li([e.blurb].concat(e.highlights || []));
          }).join("") +
          "<h2>Projects</h2>" + proj.map(function (p) {
            return '<div class="r-row"><span>' + esc(p.shortTitle || p.title) + ": " + esc(p.subtitle) + "</span><span>" + esc(p.dateLabel.replace(/^[A-Za-z]+ /, "")) + "</span></div>" + li((p.highlights || [p.blurb]).slice(0, 3));
          }).join("") +
          '<h2>Publications</h2><p><a href="' + esc(P.scholar.url) + '" target="_blank" rel="noopener">Google Scholar</a> | <a href="https://aclanthology.org/people/bhavish-pahwa/" target="_blank" rel="noopener">ACL Anthology</a></p><ul>' +
          pubs.map(function (p) { return "<li><b>" + esc(p.title) + ".</b> " + esc(p.role) + ". " + esc(p.subtitle.split(" · ")[0]) + ".</li>"; }).join("") + "</ul>" +
          "<h2>Open source, education and awards</h2>" +
          "<p><b>Open source:</b> Keras-IO (PR 940) | MTEB (PRs 502, 535, 506) | LlamaIndex (PRs 8250, 7705) | LlamaHub (PRs 241, 285) | contributor to Qgentic-AI, an agentic system for Kaggle competitions</p>" +
          "<p><b>Education:</b> B.E. Computer Science, BITS Pilani Hyderabad Campus, Aug 2018 – Jul 2022</p>" +
          "<p><b>Awards:</b> Winner, Streamlit LLM Hackathon 2023 | Demo presenter, Snowflake Build Conference 2023 | NTSE Scholarship 2016 (top 1000 students in India)</p>" +
          "</div></div>";
      }
    });
    setHash("app/resume");
  };

  // ---------- Contacts ----------
  Apps.contacts = function () {
    openWin({
      id: "contacts", app: "contacts", appName: "Contacts", title: "Contact", w: 560, h: 560,
      render: function (rec) {
        rec.body.innerHTML = '<div class="card"><div class="c-top"><img src="' + esc(P.photo) + '" alt="Bhavish Pahwa"><div><h2>' + esc(P.name) + '</h2><div class="role">' + esc(P.role) + '</div><div class="btns" style="margin-top:10px"><a class="btn primary" href="mailto:bhavishpahwa@gmail.com">' + icon("mail") + 'Email me</a><button class="btn" data-app="book">' + icon("calendar") + "Book a call</button></div></div></div>" +
          '<div class="c-links">' + P.links.map(function (l) {
            return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="cl-k">' + esc(l.label) + '</span><span class="cl-v">' + esc(l.value) + "</span>" + icon("ext") + "</a>";
          }).join("") + "</div></div>";
        wireLinks(rec.body);
      }
    });
  };

  // ---------- Book a call (the /book/ page in a window) ----------
  Apps.book = function () {
    openWin({
      id: "book", app: "book", appName: "Book a call", title: "Book a call", w: 920, h: 700,
      render: function (rec) {
        rec.tools.innerHTML = '<a class="tbtn" href="/book/" target="_blank" rel="noopener" aria-label="Open the booking page in a new tab">' + icon("ext") + "</a>";
        rec.body.innerHTML = '<div class="browser"><div class="frame-wrap book-frame"><iframe title="Book a call" src="/book/?embed=1" allow="clipboard-write"></iframe>' +
          '<div class="frame-load"><div class="spinner"></div><div>Loading available times…</div></div></div></div>';
        var fr = $("iframe", rec.body), ld = $(".frame-load", rec.body);
        fr.addEventListener("load", function () { ld.classList.add("gone"); });
      }
    });
    setHash("app/book");
  };

  // ---------- About this desktop ----------
  Apps.aboutme = function () {
    openWin({
      id: "aboutme", app: "finder", appName: "Finder", title: "About Bhavish", w: 600, h: 330,
      render: function (rec) {
        rec.body.innerHTML = '<div class="aboutmac"><div class="am-logo">B</div><div><h2>' + esc(P.name) + '</h2><div class="ver">Version 2026.11 · AI Fellow edition</div><dl>' +
          "<dt>Chip</dt><dd>RL environments &amp; evals</dd>" +
          "<dt>Memory</dt><dd>4 years shipping LLM systems</dd>" +
          "<dt>Graphics</dt><dd>three.js twins of trains, rivers and storms</dd>" +
          "<dt>Startup disk</dt><dd>BITS Pilani, CS ’22</dd>" +
          "<dt>Citations</dt><dd>" + P.scholar.citations + " · h-index " + P.scholar.hIndex + "</dd>" +
          '</dl><div class="btns"><button class="btn" data-app="notes">More info…</button><button class="btn" data-app="resume">Résumé</button></div></div></div>';
        wireLinks(rec.body);
      }
    });
  };

  // ---------- Trash ----------
  Apps.trash = function () {
    openWin({
      id: "trash", app: "trash", appName: "Finder", title: "Trash", w: 480, h: 340,
      render: function (rec) {
        rec.body.innerHTML = '<div class="trash">' + icon("trash") + "<b>Overthinking.txt</b><div>Inkling 2 Small threw this out during RL on RailSim:<br>“stop overthinking and submit a plan before the commuters get angry.”</div>" +
          '<button class="btn" data-item="railsim-inkling" style="margin-top:8px">See what it learned</button></div>';
        wireLinks(rec.body);
      }
    });
  };

  // ---------- Visitors (hidden: three taps on the clock, `visitors` in the terminal, or #/app/visitors) ----------
  Apps.visitors = function () {
    var V = P.stats || {};
    var dash = V.dashboard || "";
    openWin({
      id: "visitors", app: "finder", appName: "Visitors", title: "Visitors", w: 760, h: 620,
      render: function (rec) {
        var skip = false;
        try { skip = localStorage.getItem("skipgc") === "t"; } catch (e) {}
        rec.body.innerHTML =
          '<div class="vis">' +
          "<h2>Visitors</h2>" +
          '<p class="vnote">A hidden page: three quick taps on the clock, <code>visitors</code> in the terminal, or <code>#/app/visitors</code>. Counted by GoatCounter, with no cookies and nothing that identifies a person.</p>' +
          '<div class="vstats">' +
          '<div class="vstat"><b id="v-total">–</b><span>visits to the whole site</span></div>' +
          '<div class="vstat"><b id="v-home">–</b><span>visits to the desktop</span></div>' +
          '<div class="vstat"><b id="v-cv">–</b><span>visits to the classic CV</span></div>' +
          "</div>" +
          '<p class="vmsg" id="v-msg">Loading counts…</p>' +
          '<div class="btns">' +
          '<a class="btn primary" href="' + esc(dash) + '" target="_blank" rel="noopener">' + icon("ext") + "Open dashboard: locations, sources, devices</a>" +
          '<button class="btn" id="v-embed">' + icon("globe") + "Show it here</button>" +
          "</div>" +
          '<div id="v-frame"></div>' +
          '<label class="vtoggle"><input type="checkbox" id="v-skip"' + (skip ? " checked" : "") + "> Don't count my own visits from this device</label>" +
          '<details class="vsetup"><summary>One-time setup</summary><ol>' +
          '<li>Sign up at <a href="https://www.goatcounter.com/signup" target="_blank" rel="noopener">goatcounter.com/signup</a> with the code <code>' + esc(V.code || "") + "</code>, so the dashboard lives at " + esc(dash.replace(/^https?:\/\//, "")) + ".</li>" +
          "<li>In Settings, tick <b>Allow using the visitor counter</b> and save. The three numbers above come from it.</li>" +
          "<li>Optional: to see the dashboard inside this window, make the dashboard public and allow it to be embedded on https://bp-high.github.io. Anyone with its address can then see the totals and countries (never who visited), so skip this if you'd rather keep it private and use the button above.</li>" +
          "</ol></details>" +
          "</div>";
        var fmt = function (j) { return j && j.count != null ? String(j.count).replace(/\s/g, ",") : "–"; };
        var get = function (path) {
          return fetch(dash + "/counter/" + encodeURIComponent(path) + ".json").then(function (r) {
            if (r.status === 404) return { count: "0" };   // a page with no visits yet
            if (!r.ok) throw new Error(r.status); return r.json();
          });
        };
        var msg = $("#v-msg", rec.body);
        Promise.all([get("TOTAL"), get("/").catch(function () { return null; }), get("/cv/").catch(function () { return null; })])
          .then(function (res) {
            $("#v-total", rec.body).textContent = fmt(res[0]);
            $("#v-home", rec.body).textContent = fmt(res[1]);
            $("#v-cv", rec.body).textContent = fmt(res[2]);
            msg.textContent = "All-time totals. Countries, regions and where visitors came from are in the dashboard.";
          })
          .catch(function () {
            msg.textContent = "Visits are being recorded, but the totals can't be shown here yet: in GoatCounter's Settings, tick ‘Allow using the visitor counter’. The dashboard button works either way.";
          });
        $("#v-embed", rec.body).addEventListener("click", function () {
          $("#v-frame", rec.body).innerHTML = '<iframe class="vif" src="' + esc(dash) + '" title="Visitor dashboard" loading="lazy" referrerpolicy="no-referrer"></iframe>' +
            '<p class="vnote">Blank or a login screen? The dashboard isn\'t public or embeddable yet (setup step 3). The button above always works.</p>';
        });
        $("#v-skip", rec.body).addEventListener("change", function (e) {
          try { if (e.target.checked) localStorage.setItem("skipgc", "t"); else localStorage.removeItem("skipgc"); } catch (err) {}
        });
      }
    });
  };

  // ---------- Shortcuts ----------
  Apps.shortcuts = function () {
    openWin({
      id: "shortcuts", app: "finder", appName: "Help", title: "Keyboard shortcuts", w: 440, h: 330,
      render: function (rec) {
        rec.body.innerHTML = '<div class="kbd-list">' +
          "<span><kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd></span><span>Search everything</span>" +
          "<span><kbd>Esc</kbd></span><span>Close search or menu</span>" +
          "<span><kbd>Alt</kbd> <kbd>W</kbd></span><span>Close the front window</span>" +
          "<span><kbd>Alt</kbd> <kbd>T</kbd></span><span>Open a terminal</span>" +
          "<span><kbd>Alt</kbd> <kbd>D</kbd></span><span>Toggle dark mode</span>" +
          "<span>Double-click</span><span>Open an icon; on a title bar, zoom</span>" +
          "<span>Right-click</span><span>Desktop menu</span></div>";
      }
    });
  };

  // ---------- Terminal ----------
  var termCount = 0;
  Apps.terminal = function () {
    var id = "terminal" + (termCount ? "-" + termCount : "");
    if (wins[id]) { restoreOrFocus(id); return; }
    openWin({
      id: id, app: "terminal", appName: "Terminal", cls: "terminal", title: "bhavish — zsh — 80×24", w: 700, h: 440,
      render: function (rec) {
        rec.body.style.background = "var(--term-bg)";
        var quick = ["help", "whoami", "ls envs", "videos", "papers", "news", "neofetch", "contact", "clear"];
        rec.body.style.display = "flex"; rec.body.style.flexDirection = "column";
        rec.body.innerHTML = '<div class="term" role="log"><div class="out"></div><div class="inrow"><span class="ps"></span><input aria-label="Terminal input" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"></div></div>' +
          '<div class="term-quick" aria-label="Quick commands">' + quick.map(function (q) { return '<button data-q="' + q + '">' + q + "</button>"; }).join("") + "</div>";
        var out = $(".out", rec.body), input = $("input", rec.body), term = $(".term", rec.body);
        var cwd = "~", hist = [], hi = 0;
        var ps = function () { return '<span class="p">bhavish@portfolio</span> <span class="d">' + esc(cwd) + "</span> %"; };
        $(".ps", rec.body).innerHTML = ps();
        term.addEventListener("click", function () { if (!getSelection().toString()) input.focus(); });
        var print = function (html) { var d = document.createElement("div"); d.className = "ln"; d.innerHTML = html; out.appendChild(d); wireLinks(d); };
        var folderIds = D.folders.map(function (f) { return f.id; });
        var cmds = {
          help: function () {
            print('<span class="y">Commands</span>\n' +
              "  whoami            who is this\n  ls [folder]       list a folder (" + folderIds.join(", ") + ")\n  cd &lt;folder&gt;        change folder\n" +
              "  open &lt;name&gt;       open a project, paper or app (try: open railsim)\n  cat about|now      read a note\n  news               what's new\n" +
              "  resume             open the résumé\n  papers             list publications\n  scholar            citation stats\n  contact            how to reach me\n" +
              "  videos             clips of the envs in action\n  neofetch           system info\n  theme dark|light   switch appearance\n  clear, exit");
          },
          whoami: function () { print("<b>" + esc(P.name) + "</b>, " + esc(P.role) + "\n" + esc(P.headline)); },
          ls: function (a) {
            var f = a[0] || (cwd === "~" ? null : cwd.replace("~/", ""));
            if (!f) { print(D.folders.map(function (x) { return '<span class="d">' + x.id + "/</span>"; }).join("  ") + '  <span class="m">resume.pdf</span>'); return; }
            f = f.replace(/\/$/, "");
            if (!folderById[f]) { print('<span class="r">ls: ' + esc(f) + ": No such folder</span>"); return; }
            print(itemsIn(f).map(function (it) { return '<a data-item="' + it.id + '">' + it.id + "</a>" + '<span class="g">  ' + esc(it.dateLabel) + " · " + esc(it.shortTitle || it.title) + "</span>"; }).join("\n"));
          },
          cd: function (a) {
            var f = (a[0] || "~").replace(/\/$/, "").replace(/^~\//, "");
            if (f === "~" || f === ".." ) { cwd = "~"; }
            else if (folderById[f]) { cwd = "~/" + f; }
            else { print('<span class="r">cd: no such folder: ' + esc(f) + "</span>"); }
            $(".ps", rec.body).innerHTML = ps();
          },
          open: function (a) {
            var n = (a[0] || "").toLowerCase();
            if (!n) { print("usage: open &lt;name&gt;"); return; }
            if (byId[n]) { openItem(n); print('<span class="g">opening ' + esc(n) + "…</span>"); return; }
            if (folderById[n]) { Apps.finder(n); return; }
            var appMap = { resume: "resume", "resume.pdf": "resume", notes: "notes", about: "notes", contact: "contacts", contacts: "contacts", book: "book", call: "book", finder: "finder", spaces: "browser", browser: "browser", trash: "trash" };
            if (appMap[n]) { Apps[appMap[n]](); return; }
            var hit = D.items.filter(function (it) { return searchText(it).indexOf(n) >= 0; })[0];
            if (hit) { openItem(hit.id); print('<span class="g">opening ' + esc(hit.id) + "…</span>"); return; }
            print('<span class="r">open: nothing called ' + esc(n) + "</span>");
          },
          cat: function (a) {
            var n = (a[0] || "").replace(/\.(md|txt)$/, "");
            if (n === "about") print(esc(P.summary));
            else if (n === "now") print(esc(P.role) + ". Building RL environments from public data on the side.");
            else if (byId[n]) print("<b>" + esc(byId[n].title) + "</b>\n" + esc(byId[n].blurb));
            else print('<span class="r">cat: ' + esc(a[0] || "") + ": No such file</span>");
          },
          news: function () { print(D.news.map(function (x) { return '<span class="y">' + esc(x.date.padEnd(9)) + "</span> " + esc(x.text); }).join("\n")); },
          resume: function () { Apps.resume(); print('<span class="g">opening résumé… (PDF: <a href="' + P.resumePdf + '" target="_blank">' + P.resumePdf + "</a>)</span>"); },
          papers: function () { print(itemsIn("papers").map(function (p) { return '<span class="y">' + esc(p.dateLabel.padEnd(9)) + '</span> <a data-item="' + p.id + '">' + esc(p.shortTitle || p.title) + "</a>" + (p.citations ? '<span class="g"> · ' + p.citations + " cites</span>" : ""); }).join("\n")); },
          scholar: function () { print("citations <b>" + P.scholar.citations + "</b>   h-index <b>" + P.scholar.hIndex + "</b>   i10 <b>" + P.scholar.i10 + "</b>\n" + '<a href="' + P.scholar.url + '" target="_blank">' + "scholar.google.com</a>"); },
          contact: function () { print(P.links.map(function (l) { return '<span class="y">' + esc(l.label.padEnd(15)) + '</span> <a href="' + esc(l.url) + '" target="_blank">' + esc(l.value) + "</a>"; }).join("\n")); },
          neofetch: function () {
            var art = ["   ____  ", "  | __ ) ", "  |  _ \\ ", "  | |_) |", "  |____/ "];
            var info = [
              '<span class="p">bhavish</span>@<span class="p">portfolio</span>',
              "<span class=\"y\">Role</span>     " + esc(P.role),
              "<span class=\"y\">Builds</span>   RL envs · evals · post-training",
              "<span class=\"y\">Envs</span>     " + itemsIn("envs").length + " (CycloneSim, RailSim, FloodGate, …)",
              "<span class=\"y\">Papers</span>   " + itemsIn("papers").length + " · " + P.scholar.citations + " citations",
              "<span class=\"y\">Shell</span>    zsh (pretend)"
            ];
            var lines = [];
            for (var i = 0; i < Math.max(art.length, info.length); i++) lines.push('<span class="m">' + esc(art[i] || "         ") + "</span>   " + (info[i] || ""));
            print(lines.join("\n"));
          },
          videos: function () { print(itemsIn("videos").map(function (it) { return '<a data-item="' + it.id + '">' + it.id + '</a><span class="g">  ' + esc(it.video.caption) + "</span>"; }).join("\n")); },
          theme: function (a) { setTheme(a[0] === "light" ? "light" : a[0] === "dark" ? "dark" : null); print('<span class="g">appearance: ' + esc(a[0] || "auto") + "</span>"); },
          clear: function () { out.innerHTML = ""; },
          exit: function () { closeWin(id); },
          visitors: function () { Apps.visitors(); print('<span class="g">opening visitors…</span>'); },
          stats: function () { Apps.visitors(); print('<span class="g">opening visitors…</span>'); },
          date: function () { print(new Date().toString()); },
          pwd: function () { print(cwd.replace("~", "/Users/bhavish")); },
          echo: function (a) { print(esc(a.join(" "))); },
          sudo: function () { print('<span class="r">bhavish is not in the sudoers file. This incident will be reported to the reward model.</span>'); },
          rm: function () { print('<span class="r">rm: permission denied. Try the Trash in the Dock.</span>'); }
        };
        var alias = { "?": "help", envs: "_envs", ll: "ls", dir: "ls", email: "contact", cv: "resume" };
        function run(line) {
          print(ps() + " " + esc(line));
          var parts = line.trim().split(/\s+/), c = (parts.shift() || "").toLowerCase();
          if (!c) return;
          if (alias[c] === "_envs") { cmds.ls(["envs"]); return; }
          c = alias[c] || c;
          if (cmds[c]) cmds[c](parts);
          else print('<span class="r">zsh: command not found: ' + esc(c) + '</span>  <span class="g">(try help)</span>');
        }
        input.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            var v = input.value; input.value = "";
            if (v.trim()) { hist.push(v); } hi = hist.length;
            run(v); term.scrollTop = term.scrollHeight;
          } else if (e.key === "ArrowUp") { if (hi > 0) { hi--; input.value = hist[hi]; } e.preventDefault(); }
          else if (e.key === "ArrowDown") { if (hi < hist.length) { hi++; input.value = hist[hi] || ""; } e.preventDefault(); }
          else if (e.key === "Tab") {
            e.preventDefault();
            var parts = input.value.split(" "), last = parts[parts.length - 1];
            var pool = parts.length === 1 ? Object.keys(cmds) : Object.keys(byId).concat(folderIds, ["about", "now", "resume"]);
            var m = pool.filter(function (k) { return k.indexOf(last) === 0; });
            if (m.length === 1) { parts[parts.length - 1] = m[0]; input.value = parts.join(" ") + " "; }
            else if (m.length > 1) print(m.join("  "));
          } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
        });
        $$(".term-quick button", rec.body).forEach(function (b) {
          b.addEventListener("click", function () { run(b.dataset.q); term.scrollTop = term.scrollHeight; });
        });
        print('<span class="g">Last login: ' + new Date().toDateString() + " on ttys001</span>");
        print("Welcome. Type <span class=\"y\">help</span> to look around, or <span class=\"y\">open cyclonesim</span>.");
        setTimeout(function () { if (!isTouch) input.focus(); }, 60);
      }
    });
    termCount++;
  };

  /* ================= Dock ================= */
  var dockApps = [
    { id: "finder", label: "Portfolio", cls: "ai-finder", glyph: "folder", run: function () { Apps.finder(); } },
    { id: "envs", label: "RL Environments", cls: "ai-envs", glyph: "cube", run: function () { Apps.finder("envs"); }, alias: "finder" },
    { id: "browser", label: "Live Spaces", cls: "ai-browser", glyph: "compass", run: function () { Apps.browser(); } },
    { id: "notes", label: "About me", cls: "ai-notes", glyph: "note", run: function () { Apps.notes(); } },
    { id: "resume", label: "Résumé", cls: "ai-resume", glyph: "doc", run: function () { Apps.resume(); } },
    { id: "papers", label: "Papers", cls: "ai-papers", glyph: "scholar", run: function () { Apps.finder("papers"); }, alias: "finder", hideSm: true },
    { id: "terminal", label: "Terminal", cls: "ai-terminal", glyph: "terminal", run: function () { Apps.terminal(); } },
    { id: "contacts", label: "Contact", cls: "ai-contacts", glyph: "person", run: function () { Apps.contacts(); } },
    { id: "book", label: "Book a call", cls: "ai-book", glyph: "calendar", run: function () { Apps.book(); }, hideSm: true },
    { sep: true },
    { id: "hf", label: "Hugging Face", cls: "ai-hf", html: '<span class="em">🤗</span>', href: "https://huggingface.co/bpHigh", hideSm: true },
    { id: "github", label: "GitHub", cls: "ai-github", glyph: "github", href: "https://github.com/bp-high", hideSm: true },
    { id: "x", label: "X / Twitter", cls: "ai-x", html: "𝕏", href: "https://x.com/BpHigh_BpLow", hideSm: true },
    { id: "trash", label: "Trash", cls: "ai-trash", glyph: "trash", run: function () { Apps.trash(); }, hideSm: true }
  ];
  function buildDock() {
    var inner = $("#dock-inner");
    inner.innerHTML = dockApps.map(function (a) {
      if (a.sep) return '<div class="dock-sep"></div>';
      var face = '<div class="app-icon ' + a.cls + '">' + (a.html || icon(a.glyph)) + "</div>";
      var tag = a.href ? 'a href="' + a.href + '" target="_blank" rel="noopener"' : "button";
      var end = a.href ? "a" : "button";
      return "<" + tag + ' class="dock-item' + (a.hideSm ? " d-hide-sm" : "") + '" data-app="' + a.id + '" aria-label="' + esc(a.label) + '">' + face + '<span class="dlabel">' + esc(a.label) + '</span><span class="run"></span></' + end + ">";
    }).join("");
    $$(".dock-item", inner).forEach(function (el) {
      var a = dockApps.filter(function (x) { return x.id === el.dataset.app; })[0];
      if (a.run) el.addEventListener("click", function () {
        var running = Object.keys(wins).map(function (k) { return wins[k]; }).filter(function (w) { return w.app === a.id; });
        var mins = running.filter(function (w) { return w.el.classList.contains("min"); });
        if (mins.length && a.id !== "finder") { restoreWin(mins[0].id); return; }
        if (!running.length) { el.classList.add("bounce"); setTimeout(function () { el.classList.remove("bounce"); }, 1200); }
        a.run();
      });
    });
    // magnification
    if (!isTouch) {
      var items = $$(".dock-item", inner);
      inner.addEventListener("mousemove", function (e) {
        if (isSmall()) return;
        items.forEach(function (it) {
          var r = it.getBoundingClientRect();
          var d = Math.abs(e.clientX - (r.left + r.width / 2));
          var s = 1 + Math.max(0, 1 - d / 140) * 0.55;
          $(".app-icon", it).style.transform = "scale(" + s.toFixed(3) + ") translateY(" + (-(s - 1) * 10).toFixed(1) + "px)";
          it.style.width = (52 * (1 + (s - 1) * 0.75)).toFixed(1) + "px";
        });
      });
      inner.addEventListener("mouseleave", function () {
        items.forEach(function (it) { $(".app-icon", it).style.transform = ""; it.style.width = ""; });
      });
    }
  }
  function refreshDock() {
    document.body.classList.toggle("has-win", Object.keys(wins).some(function (k) { return !wins[k].el.classList.contains("min"); }));
    var running = {};
    Object.keys(wins).forEach(function (k) { running[wins[k].app] = true; });
    $$(".dock-item").forEach(function (el) { el.classList.toggle("running", !!running[el.dataset.app]); });
  }

  /* ================= Desktop icons & widgets ================= */
  var deskIcons = [
    { id: "resume", label: "Résumé.pdf", type: "file", run: function () { Apps.resume(); } },
    { id: "envs", label: "RL Environments", type: "folder", glyph: "cube", c1: "#6fd6c0", c2: "#1f9d86", run: function () { Apps.finder("envs"); } },
    { id: "evals", label: "Evals & Benchmarks", type: "folder", glyph: "gauge", c1: "#ffc47a", c2: "#e48a2a", run: function () { Apps.finder("evals"); } },
    { id: "papers", label: "Papers", type: "folder", glyph: "doc", c1: "#b3a6ff", c2: "#6c52e0", run: function () { Apps.finder("papers"); } },
    { id: "projects", label: "Agents & Tools", type: "folder", glyph: "spark", run: function () { Apps.finder("projects"); } },
    { id: "work", label: "Experience", type: "folder", glyph: "briefcase", run: function () { Apps.finder("work"); } },
    { id: "oss", label: "Open Source", type: "folder", glyph: "branch", run: function () { Apps.finder("oss"); } },
    { id: "terminal", label: "Terminal", type: "app", cls: "ai-terminal", glyph: "terminal", run: function () { Apps.terminal(); } },
    { id: "spaces", label: "Live Spaces", type: "app", cls: "ai-browser", glyph: "compass", run: function () { Apps.browser(); } },
    { id: "contact", label: "Contact", type: "app", cls: "ai-contacts", glyph: "person", run: function () { Apps.contacts(); } },
    { id: "book", label: "Book a call", type: "app", cls: "ai-book", glyph: "calendar", run: function () { Apps.book(); } },
    { id: "classic", label: "Classic site", type: "app", cls: "ai-papers", glyph: "globe", href: "/about/" }
  ];
  function buildIcons() {
    var box = $("#icons");
    box.innerHTML = deskIcons.map(function (d) {
      var g;
      if (d.type === "file") g = '<div class="file"><div class="flines"><i></i><i></i><i></i><i></i><i></i></div><div class="ftag">PDF</div></div>';
      else if (d.type === "folder") g = '<div class="folder" style="' + (d.c1 ? "--fc1:" + d.c1 + ";--fc2:" + d.c2 : "") + '"><div class="fg">' + icon(d.glyph) + "</div></div>";
      else g = '<div class="app-icon ' + d.cls + '" style="width:50px;height:50px">' + icon(d.glyph) + "</div>";
      var tag = d.href ? 'a href="' + d.href + '"' : "button";
      return "<" + tag + ' class="d-icon" data-d="' + d.id + '"><div class="d-glyph">' + g + '</div><span class="d-label">' + esc(d.label) + "</span></" + (d.href ? "a" : "button") + ">";
    }).join("");
    $$(".d-icon", box).forEach(function (el) {
      var d = deskIcons.filter(function (x) { return x.id === el.dataset.d; })[0];
      if (d.href) return;
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        if (isTouch || isSmall()) { d.run(); return; }
        $$(".d-icon.sel").forEach(function (s) { s.classList.remove("sel"); });
        el.classList.add("sel");
      });
      el.addEventListener("dblclick", function () { d.run(); });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); d.run(); } });
    });
    $("#desktop").addEventListener("click", function (e) {
      if (e.target.closest(".d-icon,.win,.widget")) return;
      $$(".d-icon.sel").forEach(function (s) { s.classList.remove("sel"); });
    });
  }
  function buildWidgets() {
    var feat = byId.cyclonesim;
    var envs = itemsIn("envs").length;
    $("#widgets").innerHTML =
      '<div class="widget"><div class="w-hello"><img src="' + esc(P.photo) + '" alt=""><div><div class="n">' + esc(P.name) + '</div><div class="r">' + esc(P.role) + "</div></div></div>" +
      '<div class="w-line">' + esc(P.headline) + "</div></div>" +
      '<div class="widget w-hide-sm"><h4>By the numbers</h4><div class="w-stats">' +
      '<div class="w-stat"><div class="k">' + envs + '</div><div class="v">RL environments</div></div>' +
      '<div class="w-stat"><div class="k">' + P.scholar.citations + '</div><div class="v">citations</div></div>' +
      '<div class="w-stat"><div class="k">' + itemsIn("papers").length + '</div><div class="v">papers</div></div></div></div>' +
      '<button class="widget w-feature" data-item="' + feat.id + '"><div class="wf-media" data-video="' + esc(feat.video.src) + '"><img src="' + esc(feat.image) + '" alt="CycloneSim 3D twin"><span class="t-play">' + icon("play") + '</span></div><div class="wf-body"><div class="wf-k">Latest · ' + esc(feat.dateLabel) + '</div><div class="wf-t">' + esc(feat.title) + '</div><div class="wf-s">' + esc(feat.subtitle) + "</div></div></button>" +
      '<button class="widget w-feature w-hide-sm" data-item="railsim-inkling"><div class="wf-body"><div class="wf-k">Featured by Tinker</div><div class="wf-t">RL taught a small model to dispatch trains</div><div class="wf-s">Inkling 2 Small: 0.119 → 0.316 on 45 held-out tasks</div></div></button>';
    wireLinks($("#widgets"));
    hoverPreview($("#widgets"));
  }

  /* ================= Menus ================= */
  var popEl = $("#menu-pop");
  function wallpaperItems() {
    var cur = document.documentElement.getAttribute("data-wallpaper") || "monsoon";
    return [["monsoon", "Monsoon"], ["dusk", "Dusk"], ["paddy", "Paddy"], ["graphite", "Graphite"]].map(function (w) {
      return { label: "Wallpaper: " + w[1], check: cur === w[0], act: function () { setWallpaper(w[0]); } };
    });
  }
  function themeName() { return document.documentElement.getAttribute("data-theme") || "auto"; }
  var menus = {
    logo: function () {
      return [
        { label: "About Bhavish", act: Apps.aboutme },
        { sep: 1 },
        { label: "Résumé…", act: Apps.resume },
        { label: "Contact…", act: Apps.contacts },
        { label: "Book a call…", act: Apps.book },
        { sep: 1 },
        { label: "Classic site", href: "/about/" },
        { label: "Publications page", href: "/publications/" },
        { label: "Source on GitHub", href: "https://github.com/bp-high/bp-high.github.io", ext: true }
      ];
    },
    app: function () { return menus.logo(); },
    file: function () {
      return [
        { label: "New Finder Window", act: function () { Apps.finder(); } },
        { label: "New Terminal", kbd: "Alt T", act: Apps.terminal },
        { label: "Open Résumé", act: Apps.resume },
        { label: "Download Résumé PDF", href: P.resumePdf, download: true },
        { sep: 1 },
        { label: "Close Window", kbd: "Alt W", act: closeFront }
      ];
    },
    view: function () {
      var t = themeName();
      return [
        { label: "Appearance: Auto", check: t === "auto", act: function () { setTheme(null); } },
        { label: "Appearance: Light", check: t === "light", act: function () { setTheme("light"); } },
        { label: "Appearance: Dark", check: t === "dark", act: function () { setTheme("dark"); } },
        { sep: 1 }
      ].concat(wallpaperItems());
    },
    go: function () {
      return D.folders.map(function (f) { return { label: f.name, act: function () { Apps.finder(f.id); } }; })
        .concat([{ sep: 1 }, { label: "Live Spaces", act: function () { Apps.browser(); } }, { label: "Search…", kbd: "Ctrl K", act: openSpotlight }]);
    },
    window: function () {
      var list = Object.keys(wins).map(function (k) { return wins[k]; });
      return [
        { label: "Minimize", act: function () { var f = frontWin(); if (f) minimizeWin(f.id); } },
        { label: "Zoom", act: function () { var f = frontWin(); if (f) zoomWin(f.id); } },
        { label: "Close All", act: function () { Object.keys(wins).forEach(closeWin); } },
        { sep: 1 }
      ].concat(list.length ? list.map(function (w) { return { label: w.titleEl.textContent || w.appName, check: w.el.classList.contains("active"), act: function () { restoreOrFocus(w.id); } }; }) : [{ label: "No windows", disabled: true }]);
    },
    help: function () {
      return [
        { label: "Search…", kbd: "Ctrl K", act: openSpotlight },
        { label: "Keyboard Shortcuts", act: Apps.shortcuts },
        { label: "Open a Terminal and type help", act: Apps.terminal }
      ];
    }
  };
  function renderMenu(el, items) {
    el.innerHTML = items.map(function (m, i) {
      if (m.sep) return "<hr>";
      var inner = '<span class="lbl"><span class="check">' + (m.check ? "✓" : "") + "</span>" + esc(m.label) + "</span>" + (m.kbd ? '<span class="kbd">' + esc(m.kbd) + "</span>" : m.ext ? icon("ext") : "");
      if (m.href) return '<a role="menuitem" href="' + esc(m.href) + '"' + (m.ext ? ' target="_blank" rel="noopener"' : "") + (m.download ? " download" : "") + ">" + inner + "</a>";
      return '<button role="menuitem" data-i="' + i + '"' + (m.disabled ? " disabled style=\"opacity:.5\"" : "") + ">" + inner + "</button>";
    }).join("");
    $$("button[data-i]", el).forEach(function (b) {
      b.addEventListener("click", function () { closeMenus(); var m = items[+b.dataset.i]; if (m.act) m.act(); });
    });
    $$("a", el).forEach(function (a) { a.addEventListener("click", closeMenus); });
  }
  var openMenuName = null;
  function openMenu(name, btn) {
    closeMenus();
    openMenuName = name;
    btn.classList.add("open");
    renderMenu(popEl, menus[name]());
    popEl.hidden = false;
    var r = btn.getBoundingClientRect();
    popEl.style.left = Math.min(r.left, innerWidth - popEl.offsetWidth - 8) + "px";
    popEl.style.top = $("#menubar").offsetHeight + "px";
    var first = $("button,a", popEl);
    if (first && document.activeElement === btn) first.focus();
  }
  function closeMenus() {
    popEl.hidden = true; $("#ctx").hidden = true; openMenuName = null;
    $$(".mb-item.open").forEach(function (b) { b.classList.remove("open"); });
  }
  function buildMenubar() {
    $$("#menubar [data-menu]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        if (openMenuName === b.dataset.menu) closeMenus(); else openMenu(b.dataset.menu, b);
      });
      b.addEventListener("mouseenter", function () { if (openMenuName && openMenuName !== b.dataset.menu) openMenu(b.dataset.menu, b); });
    });
    $("#mb-search").innerHTML = icon("search");
    $("#mb-search").addEventListener("click", openSpotlight);
    $("#mb-theme").addEventListener("click", function () { setTheme(isDark() ? "light" : "dark"); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".menu-pop")) closeMenus(); });
    var clock = function () {
      var d = new Date();
      var s = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) + "  " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      $("#mb-clock").textContent = isSmall() ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : s;
    };
    clock(); setInterval(clock, 15000);
    // hidden: three quick taps on the clock open the Visitors window
    var taps = [];
    $("#mb-clock").addEventListener("click", function (e) {
      e.stopPropagation();
      var now = Date.now();
      taps = taps.filter(function (t) { return now - t < 900; }).concat(now);
      if (taps.length >= 3) { taps = []; Apps.visitors(); }
    });
    // desktop context menu
    $("#desktop").addEventListener("contextmenu", function (e) {
      if (e.target.closest(".win")) return;
      e.preventDefault();
      closeMenus();
      var ctx = $("#ctx");
      renderMenu(ctx, [
        { label: "New Terminal", act: Apps.terminal },
        { label: "Open Résumé", act: Apps.resume },
        { label: "Search…", act: openSpotlight },
        { sep: 1 },
        { label: isDark() ? "Use Light Appearance" : "Use Dark Appearance", act: function () { setTheme(isDark() ? "light" : "dark"); } }
      ].concat(wallpaperItems()));
      ctx.hidden = false;
      ctx.style.left = Math.min(e.clientX, innerWidth - ctx.offsetWidth - 8) + "px";
      ctx.style.top = Math.min(e.clientY, innerHeight - ctx.offsetHeight - 8) + "px";
    });
  }

  /* ================= Theme & wallpaper ================= */
  function isDark() {
    var t = document.documentElement.getAttribute("data-theme");
    return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function setTheme(t) {
    if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme");
    store.set("bp-theme", t);
    paintThemeBtn();
    // repaint open charts
    Object.keys(wins).forEach(function (k) {
      var it = byId[k.replace(/^item:/, "")];
      if (it && it.chart) { var f = $(".chart", wins[k].body); if (f) f.style.setProperty("--bar", chartColor(it.accent)); }
    });
  }
  function paintThemeBtn() { $("#mb-theme").innerHTML = icon(isDark() ? "sun" : "moon"); }
  function setWallpaper(w) {
    if (w === "monsoon") document.documentElement.removeAttribute("data-wallpaper"); else document.documentElement.setAttribute("data-wallpaper", w);
    store.set("bp-wallpaper", w === "monsoon" ? null : w);
  }

  /* ================= Spotlight ================= */
  var spEl = $("#spotlight"), spIn = $("#sp-input"), spRes = $("#sp-results"), spSel = 0, spList = [];
  var spApps = [
    { t: "Résumé", k: "App", glyph: "doc", acc: "#e5484d", run: function () { Apps.resume(); } },
    { t: "About me", k: "App", glyph: "note", acc: "#d4a72c", run: function () { Apps.notes(); } },
    { t: "Terminal", k: "App", glyph: "terminal", acc: "#2b2e34", run: function () { Apps.terminal(); } },
    { t: "Live Spaces", k: "App", glyph: "compass", acc: "#1f6fe0", run: function () { Apps.browser(); } },
    { t: "Contact", k: "App", glyph: "person", acc: "#9c6b3f", run: function () { Apps.contacts(); } },
    { t: "Book a call", k: "App", glyph: "calendar", acc: "#e5484d", run: function () { Apps.book(); } },
    { t: "News", k: "Note", glyph: "note", acc: "#d4a72c", run: function () { Apps.notes("news"); } },
    { t: "Toggle dark mode", k: "Command", glyph: "moon", acc: "#555", run: function () { setTheme(isDark() ? "light" : "dark"); } }
  ].concat(D.folders.map(function (f) { return { t: f.name, k: "Folder", glyph: f.icon, acc: "#4b9be8", run: function () { Apps.finder(f.id); } }; }));
  function openSpotlight() {
    closeMenus();
    spEl.hidden = false; spIn.value = ""; drawSpot(); setTimeout(function () { spIn.focus(); }, 10);
  }
  function closeSpotlight() { spEl.hidden = true; }
  function drawSpot() {
    var q = spIn.value.trim().toLowerCase();
    var items = D.items.map(function (it) { return { t: it.shortTitle || it.title, k: kindLabel[it.kind] + " · " + it.dateLabel, glyph: it.glyph, acc: it.accent, run: function () { openItem(it.id); }, s: searchText(it) }; });
    var apps = spApps.map(function (a) { a.s = (a.t + " " + a.k).toLowerCase(); return a; });
    var score = function (x) {
      if (!q) return 1;
      var t = x.t.toLowerCase();
      if (t.indexOf(q) === 0) return 3;
      if (t.indexOf(q) >= 0) return 2;
      return q.split(/\s+/).every(function (w) { return x.s.indexOf(w) >= 0; }) ? 1 : 0;
    };
    var top = items.concat(apps).map(function (x) { return { x: x, s: score(x) }; }).filter(function (o) { return o.s > 0; })
      .sort(function (a, b) { return b.s - a.s; }).map(function (o) { return o.x; });
    if (!q) top = items.slice(0, 0).concat(sortByDate(D.items.filter(function (it) { return it.kind === "env"; })).slice(0, 5).map(function (it) { return items[D.items.indexOf(it)]; }), apps.slice(0, 4));
    spList = top.slice(0, 12); spSel = 0;
    spRes.innerHTML = (q ? "" : '<li class="sp-h">Suggestions</li>') + spList.map(function (x, i) {
      return '<li role="option" data-i="' + i + '"><span class="sp-ic" style="--acc:' + esc(x.acc) + '">' + icon(x.glyph) + '</span><span class="sp-t">' + esc(x.t) + '</span><span class="sp-k">' + esc(x.k) + "</span></li>";
    }).join("") + (q && !spList.length ? '<li class="sp-h">No results</li>' : "");
    $$("li[data-i]", spRes).forEach(function (li) {
      li.addEventListener("click", function () { var x = spList[+li.dataset.i]; closeSpotlight(); x.run(); });
      li.addEventListener("mousemove", function () { spSel = +li.dataset.i; hl(); });
    });
    hl();
  }
  function hl() { $$("li[data-i]", spRes).forEach(function (li) { li.classList.toggle("on", +li.dataset.i === spSel); }); }
  spIn.addEventListener("input", drawSpot);
  spIn.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { spSel = Math.min(spSel + 1, spList.length - 1); hl(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { spSel = Math.max(spSel - 1, 0); hl(); e.preventDefault(); }
    else if (e.key === "Enter") { var x = spList[spSel]; if (x) { closeSpotlight(); x.run(); } }
    else if (e.key === "Escape") closeSpotlight();
  });
  spEl.addEventListener("click", function (e) { if (e.target === spEl) closeSpotlight(); });

  /* ================= Keyboard ================= */
  function frontWin() {
    var best = null;
    Object.keys(wins).forEach(function (k) { var w = wins[k]; if (!w.el.classList.contains("min") && (!best || +w.el.style.zIndex > +best.el.style.zIndex)) best = w; });
    return best;
  }
  function closeFront() { var f = frontWin(); if (f) closeWin(f.id); }
  document.addEventListener("keydown", function (e) {
    var typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); spEl.hidden ? openSpotlight() : closeSpotlight(); return; }
    if (e.key === "Escape") { closeMenus(); if (!spEl.hidden) closeSpotlight(); return; }
    if (typing) return;
    if (e.key === "/") { e.preventDefault(); openSpotlight(); }
    if (e.altKey && e.code === "KeyW") { e.preventDefault(); closeFront(); }
    if (e.altKey && e.code === "KeyT") { e.preventDefault(); Apps.terminal(); }
    if (e.altKey && e.code === "KeyD") { e.preventDefault(); setTheme(isDark() ? "light" : "dark"); }
  });

  /* ================= Visitor counting (GoatCounter, no cookies) ================= */
  // The page load itself is counted by count.js in index.html; this adds which projects, folders and apps get
  // opened, as paths like "/#/item/railsim". The hidden Visitors window is never counted.
  var lastTracked = null;
  function track(h) {
    if (!h || /^app\/visitors/.test(h) || h === lastTracked) return;
    lastTracked = h;
    var send = function () {
      try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "/#/" + h, event: false }); } catch (e) {}
    };
    if (window.goatcounter && window.goatcounter.count) send(); else setTimeout(send, 2000);
  }

  /* ================= Routing ================= */
  var booting = true;
  function setHash(h) { if (booting) return; try { history.replaceState(null, "", "#/" + h); } catch (e) {} track(h); }
  function route() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var parts = h.split("/");
    track(h);
    if (parts[0] === "item" && byId[parts[1]]) { openItem(parts[1]); return true; }
    if (parts[0] === "folder" && folderById[parts[1]]) { Apps.finder(parts[1]); return true; }
    if (parts[0] === "app" && Apps[parts[1]]) { Apps[parts[1]](); return true; }
    if (byId[h]) { openItem(h); return true; }
    return false;
  }
  window.addEventListener("hashchange", route);

  /* ================= Boot ================= */
  function boot() {
    buildMenubar(); paintThemeBtn(); buildDock(); buildIcons(); buildWidgets();
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { paintThemeBtn(); setTheme(document.documentElement.getAttribute("data-theme")); });
    var routed = route();
    if (!routed && !isSmall()) {
      var a = area();
      Apps.finder("envs");
      if (a.w > 1200) {
        var f = wins.finder.el;
        var fw = Math.min(900, a.w - 340 - 210);
        f.style.left = "340px"; f.style.top = "40px"; f.style.width = fw + "px";
      }
    }
    booting = false;
    var bootEl = $("#boot");
    var seen = false;
    try { seen = sessionStorage.getItem("bp-booted") === "1"; sessionStorage.setItem("bp-booted", "1"); } catch (e) {}
    setTimeout(function () { bootEl.classList.add("done"); setTimeout(function () { bootEl.remove(); }, 500); }, seen ? 0 : 950);
  }
  boot();

  // expose for console tinkering
  window.bp = { open: openItem, apps: Apps };
})();
