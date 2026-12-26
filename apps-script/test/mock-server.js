// A local stand-in for the Apps Script web app. It runs the real Code.gs and Slots.gs on in-memory fakes of
// Calendar, CacheService, LockService, PropertiesService, Utilities and ContentService, and answers HTTP the way
// Apps Script does: every reply comes through a redirect, and a CORS preflight (OPTIONS) is refused.
//
//   node apps-script/test/mock-server.js                 # http://127.0.0.1:8790/exec
//   PORT=8790 MOCK_NOW=2026-12-28T00:00:00Z node apps-script/test/mock-server.js
//
// Then open the page with ?api=http://127.0.0.1:8790/exec (accepted only on localhost).
// Switch behaviour with GET /__mock?mode=<mode>[&delay=<ms>]:
//   normal      the real backend (default)
//   taken       the next booking finds its slot just taken (a real SLOT_TAKEN from Code.gs), then back to normal
//   ratelimited today's booking limit is used up (a real RATE_LIMITED)
//   trylater    the script lock is held elsewhere (a real TRY_AGAIN)
//   nolink      Calendar returns no Meet link yet (meetLink: null)
//   empty       the calendar is busy for the whole horizon (no slots)
//   html        a broken deployment: an HTML error page instead of JSON
//   down        the connection drops (a network error in the browser)
// delay=<ms> slows every reply. GET /__mock/state lists bookings; GET /__mock/reset clears everything.
"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const DIR = path.join(__dirname, "..");

function createBackend(opts = {}) {
  const state = {
    now: opts.now == null ? null : Number(opts.now),
    events: [], extraBusy: [], cache: new Map(), props: new Map(),
    inserts: [], freebusyCalls: 0, lockHeld: false, noMeetLink: false, logs: []
  };
  const now = () => (state.now == null ? Date.now() : state.now);

  const cache = {
    get(k) { const e = state.cache.get(k); if (!e) return null; if (e.exp <= now()) { state.cache.delete(k); return null; } return e.v; },
    put(k, v, s) { state.cache.set(k, { v: String(v), exp: now() + (s || 600) * 1000 }); },
    remove(k) { state.cache.delete(k); }
  };
  const props = {
    getProperty(k) { return state.props.has(k) ? state.props.get(k) : null; },
    setProperty(k, v) { state.props.set(k, String(v)); return props; },
    deleteProperty(k) { state.props.delete(k); return props; },
    getKeys() { return Array.from(state.props.keys()); }
  };
  const Calendar = {
    Freebusy: {
      query(req) {
        state.freebusyCalls++;
        const lo = Date.parse(req.timeMin), hi = Date.parse(req.timeMax);
        const busy = state.events.concat(state.extraBusy).filter((b) => b.start < hi && b.end > lo)
          .map((b) => ({ start: new Date(b.start).toISOString(), end: new Date(b.end).toISOString() }));
        return { calendars: { [req.items[0].id]: { busy } } };
      }
    },
    Events: {
      insert(resource, calendarId, options) {
        state.inserts.push({ resource: JSON.parse(JSON.stringify(resource)), calendarId, options: Object.assign({}, options) });
        const ev = { start: Date.parse(resource.start.dateTime), end: Date.parse(resource.end.dateTime), summary: resource.summary };
        state.events.push(ev);
        const out = { id: "evt" + state.inserts.length, status: "confirmed" };
        if (!state.noMeetLink) out.hangoutLink = "https://meet.google.com/abc-" + String(1000 + state.inserts.length).slice(-4) + "-xyz";
        return out;
      }
    }
  };
  const fakeConsole = {
    log: (...a) => state.logs.push(a.join(" ")),
    error: (...a) => state.logs.push(a.join(" ")),
    warn: (...a) => state.logs.push(a.join(" "))
  };
  const ctx = vm.createContext({
    console: fakeConsole, __now: now, Calendar,
    CacheService: { getScriptCache: () => cache },
    LockService: { getScriptLock: () => ({ tryLock: () => !state.lockHeld, waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => props },
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" }, Charset: { UTF_8: "UTF_8" },
      computeDigest: (alg, s) => Array.from(crypto.createHash("sha256").update(String(s), "utf8").digest()).map((b) => (b > 127 ? b - 256 : b))
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput(s) { return { content: s, mime: "text/plain", setMimeType(m) { this.mime = m; return this; }, getContent() { return this.content; } }; }
    }
  });
  vm.runInContext("Date.now = function () { return __now(); };", ctx);
  for (const f of ["Slots.gs", "Code.gs"]) vm.runInContext(fs.readFileSync(path.join(DIR, f), "utf8"), ctx, { filename: f });

  return {
    state, now, CONFIG: ctx.CONFIG,
    computeSlots: (...a) => Array.from(ctx.computeSlots(...a)),
    hostDateKey: (ms) => ctx.hostDateKey(ctx.CONFIG, ms),
    get(params) { return JSON.parse(ctx.doGet({ parameter: params || {} }).getContent()); },
    post(body) { return JSON.parse(ctx.doPost({ postData: { contents: typeof body === "string" ? body : JSON.stringify(body), type: "text/plain" } }).getContent()); },
    reset() { state.events = []; state.extraBusy = []; state.cache.clear(); state.props.clear(); state.inserts = []; state.lockHeld = false; state.noMeetLink = false; }
  };
}

function startServer(port, backendOpts) {
  const be = createBackend(backendOpts);
  let mode = "normal", delay = 0, token = 0;
  const pending = new Map();
  const cors = { "Access-Control-Allow-Origin": "*" };
  const send = (res, code, body, type, extra) => {
    res.writeHead(code, Object.assign({ "Content-Type": type || "application/json; charset=utf-8", "Cache-Control": "no-store" }, cors, extra || {}));
    res.end(body);
  };
  const applyMode = (m) => {
    mode = m;
    be.state.lockHeld = m === "trylater";
    be.state.noMeetLink = m === "nolink";
    be.state.extraBusy = m === "empty" ? [{ start: be.now() - 86400000, end: be.now() + 60 * 86400000 }] : [];
    be.state.cache.clear();
  };
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, "http://localhost");
    if (req.method === "OPTIONS") { res.writeHead(405); return res.end(); }   // Apps Script answers no preflight
    if (u.pathname === "/__mock") {
      if (u.searchParams.has("mode")) applyMode(u.searchParams.get("mode"));
      if (u.searchParams.has("delay")) delay = Math.max(0, Number(u.searchParams.get("delay")) || 0);
      return send(res, 200, JSON.stringify({ mode, delay }));
    }
    if (u.pathname === "/__mock/reset") { be.reset(); applyMode("normal"); delay = 0; return send(res, 200, JSON.stringify({ reset: true })); }
    if (u.pathname === "/__mock/state") {
      return send(res, 200, JSON.stringify({ mode, bookings: be.state.inserts.length,
        events: be.state.inserts.map((i) => ({ summary: i.resource.summary, start: i.resource.start.dateTime, end: i.resource.end.dateTime,
          attendees: i.resource.attendees, options: i.options })) }));
    }
    if (u.pathname === "/echo") {                       // the redirect target, like script.googleusercontent.com
      // Like Google's, it only answers GET: `curl -X POST -L` repeats the POST here and fails.
      if (req.method !== "GET") return send(res, 405, "<html><body>Method not allowed</body></html>", "text/html");
      const out = pending.get(u.searchParams.get("t")); pending.delete(u.searchParams.get("t"));
      if (!out) return send(res, 404, "<html><body>Not found</body></html>", "text/html");
      return send(res, 200, out);
    }
    if (u.pathname !== "/exec") return send(res, 404, "<html><body>Not found</body></html>", "text/html");
    const finish = (run) => setTimeout(() => {
      if (mode === "down") return req.socket.destroy();
      if (mode === "html") return send(res, 200, "<!DOCTYPE html><html><body><p>Sorry, unable to open the file at this time.</p></body></html>", "text/html; charset=utf-8");
      let out;
      try { out = JSON.stringify(run()); } catch (e) { out = "<html><body>Script error</body></html>"; }
      const t = String(++token);
      pending.set(t, out);
      res.writeHead(302, Object.assign({ Location: "/echo?t=" + t }, cors));
      res.end();
    }, delay);
    if (req.method === "GET") return finish(() => be.get(Object.fromEntries(u.searchParams)));
    if (req.method === "POST") {
      let body = "";
      req.on("data", (c) => { body += c; if (body.length > 100000) req.socket.destroy(); });
      req.on("end", () => finish(() => {
        if (mode === "taken") {                          // someone else books this exact time first
          try { const b = JSON.parse(body); const s = Date.parse(b.start); be.state.extraBusy.push({ start: s, end: s + 60000 * (Number(b.duration) || 15) }); } catch (e) { /* bad body: let Code.gs answer */ }
          mode = "normal";
        }
        if (mode === "ratelimited") be.state.props.set("rl:" + be.hostDateKey(be.now()) + ":total", String(be.CONFIG.maxPerDay));
        return be.post(body);
      }));
      return;
    }
    send(res, 405, "<html><body>Method not allowed</body></html>", "text/html");
  });
  server.listen(port, "127.0.0.1");
  return { server, backend: be };
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8790);
  const nowMs = process.env.MOCK_NOW ? Date.parse(process.env.MOCK_NOW) : null;
  startServer(port, { now: nowMs });
  console.log(`mock booking backend on http://127.0.0.1:${port}/exec` + (nowMs ? ` (now = ${new Date(nowMs).toISOString()})` : ""));
}

module.exports = { createBackend, startServer };
