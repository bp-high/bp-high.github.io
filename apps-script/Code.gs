/**
 * Booking backend for bp-high.github.io/book, deployed as a Google Apps Script web app that runs as the owner.
 *
 *   GET  ?action=availability[&duration=15][&date=2026-12-30]
 *                                     -> free start times (never busy blocks, titles or attendees); date is an IST date
 *   POST {"action":"book", ...}       -> creates a Calendar event with a Meet link and emails the invite
 * A GET never books: doGet only answers availability. Agent instructions: /book/agents.txt on the site.
 *
 * Browsers must POST with Content-Type text/plain (Apps Script cannot answer a CORS preflight), and the body is
 * read from e.postData.contents. Apps Script cannot set status codes or read request headers, so every reply is
 * JSON with an "ok" field, and the caller's origin is not checked. Deployment steps: README.md.
 */

var CONFIG = {
  hostTimeZone: "Asia/Kolkata",
  utcOffsetMinutes: 330,            // IST is always UTC+05:30 (no daylight saving)
  calendarId: "primary",
  days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  windows: [{ start: "13:00", end: "14:00" }, { start: "21:00", end: "22:00" }],
  durations: [15, 30],
  firstDate: "2026-12-30",          // no meeting before this host date
  stepMinutes: 5,                   // starts every 5 minutes inside a window
  minNoticeMinutes: 240,            // 4 hours
  daysAhead: 30,                    // the last bookable host date is today + 30
  bufferMinutes: 0,                 // gap kept free before and after other events
  // Host (IST) dates with no bookings. India's 2027 gazetted holidays (DoPT list for central government
  // offices in Delhi). Moon-dependent Ids can move by a day: check closer to the date. Add more as needed.
  blockedDates: [
    "2027-01-26", // Republic Day
    "2027-03-10", // Id-ul-Fitr
    "2027-03-23", // Holi
    "2027-03-26", // Good Friday
    "2027-04-15", // Ram Navami
    "2027-04-19", // Mahavir Jayanti
    "2027-05-17", // Id-ul-Zuha (Bakrid)
    "2027-05-20", // Buddha Purnima
    "2027-06-16", // Muharram
    "2027-08-15", // Independence Day, Id-e-Milad (Sunday)
    "2027-08-25", // Janmashtami
    "2027-10-02", // Gandhi Jayanti (Saturday)
    "2027-10-09", // Dussehra (Saturday)
    "2027-10-29", // Diwali
    "2027-11-14", // Guru Nanak Jayanti (Sunday)
    "2027-12-25"  // Christmas (Saturday)
  ],
  maxPerEmailPerDay: 2,             // bookings one email may make per host day (counted when booked)
  maxPerDay: 10,                    // bookings anyone may make per host day
  cacheSeconds: 60,
  hostName: "Bhavish Pahwa",
  siteLabel: "bp-high.github.io/book"
};

var AVAILABILITY_KEY = "availability:v1";
var MSG = {
  BAD_REQUEST: "Please check the details and try again.",
  SLOT_TAKEN: "That time is no longer free. Please pick another time.",
  RATE_LIMITED: "Too many bookings right now. Please email instead.",
  TRY_AGAIN: "The booking service is busy. Please try again in a moment.",
  SERVER_ERROR: "Something went wrong on our side. Please email instead."
};

// ------------------------------------------------------------------ entry points

function doGet(e) {
  try {
    var action = e && e.parameter && e.parameter.action;
    if (action !== "availability") return json_(fail_("BAD_REQUEST", "Unknown request. Bookings must be sent as a POST."));
    return json_(filterAvailability_(availability_(), e.parameter));
  } catch (err) {
    logCode_("SERVER_ERROR", err);
    return json_(fail_("SERVER_ERROR"));
  }
}

function doPost(e) {
  try {
    var body;
    try {
      body = JSON.parse((e && e.postData && e.postData.contents) || "");
    } catch (parseErr) {
      return json_(fail_("BAD_REQUEST"));
    }
    if (!body || body.action !== "book") return json_(fail_("BAD_REQUEST", "Unknown request."));
    return json_(book_(body));
  } catch (err) {
    logCode_("SERVER_ERROR", err);
    return json_(fail_("SERVER_ERROR"));
  }
}

// ------------------------------------------------------------------ availability

function availability_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get(AVAILABILITY_KEY);
  if (hit) return JSON.parse(hit);
  var now = Date.now();
  var busy = freeBusy_(now, now + (CONFIG.daysAhead + 2) * DAY_MS);
  var slots = {};
  CONFIG.durations.forEach(function (d) {
    slots[String(d)] = computeSlots(CONFIG, now, busy, d).map(function (ms) { return new Date(ms).toISOString(); });
  });
  var out = { ok: true, hostTimeZone: CONFIG.hostTimeZone, durations: CONFIG.durations.slice(), slots: slots };
  try { cache.put(AVAILABILITY_KEY, JSON.stringify(out), CONFIG.cacheSeconds); } catch (cacheErr) { /* too big: skip */ }
  return out;
}

/** The availability reply narrowed to one duration and/or one host (IST) date, as GET parameters ask. */
function filterAvailability_(full, p) {
  p = p || {};
  var durations = full.durations.slice();
  if (p.duration != null && p.duration !== "") {
    var d = Number(p.duration);
    if (durations.indexOf(d) < 0) return fail_("BAD_REQUEST", "duration must be one of " + durations.join(", ") + ".");
    durations = [d];
  }
  var date = p.date == null ? "" : String(p.date);
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail_("BAD_REQUEST", "date must look like 2026-12-30 (an IST date).");
  var slots = {};
  durations.forEach(function (d) {
    slots[String(d)] = (full.slots[String(d)] || []).filter(function (iso) {
      return !date || hostDateKey(CONFIG, Date.parse(iso)) === date;
    });
  });
  return { ok: true, hostTimeZone: full.hostTimeZone, durations: durations, slots: slots };
}

/** Busy blocks of the calendar between two instants, as [{start, end}] in epoch ms. */
function freeBusy_(fromMs, toMs) {
  var res = Calendar.Freebusy.query({
    timeMin: new Date(fromMs).toISOString(),
    timeMax: new Date(toMs).toISOString(),
    timeZone: CONFIG.hostTimeZone,
    items: [{ id: CONFIG.calendarId }]
  });
  var cal = res && res.calendars && res.calendars[CONFIG.calendarId];
  if (!cal || (cal.errors && cal.errors.length)) throw new Error("freebusy failed");
  return (cal.busy || []).map(function (b) { return { start: Date.parse(b.start), end: Date.parse(b.end) }; });
}

// ------------------------------------------------------------------ booking

function book_(body) {
  var req = validate_(body);
  if (req.error) return fail_("BAD_REQUEST", req.error);
  if (req.honeypot) return fail_("BAD_REQUEST");          // a bot filled the hidden field

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return fail_("TRY_AGAIN");
  try {
    var cache = CacheService.getScriptCache();
    var doneKey = "request:" + req.requestId;
    var done = cache.get(doneKey);
    if (done) return JSON.parse(done);                    // a retry of a booking that already succeeded

    var now = Date.now();
    var props = PropertiesService.getScriptProperties();
    var day = hostDateKey(CONFIG, now);
    var totalKey = "rl:" + day + ":total";
    var emailKey = "rl:" + day + ":" + hash_(req.email);  // no email address is stored, only a hash
    var total = Number(props.getProperty(totalKey) || 0);
    var mine = Number(props.getProperty(emailKey) || 0);
    if (total >= CONFIG.maxPerDay || mine >= CONFIG.maxPerEmailPerDay) return fail_("RATE_LIMITED");

    // Check the calendar again now: never trust the cache or the browser.
    var pad = (CONFIG.bufferMinutes + 60) * MIN_MS;
    var busy = freeBusy_(req.start - pad, req.start + req.duration * MIN_MS + pad);
    if (computeSlots(CONFIG, now, busy, req.duration).indexOf(req.start) < 0) return fail_("SLOT_TAKEN");

    var end = req.start + req.duration * MIN_MS;
    var event = Calendar.Events.insert({
      summary: req.name + " / " + CONFIG.hostName + " (" + req.duration + " min)",
      description: description_(req),
      start: { dateTime: new Date(req.start).toISOString(), timeZone: CONFIG.hostTimeZone },
      end: { dateTime: new Date(end).toISOString(), timeZone: CONFIG.hostTimeZone },
      attendees: [{ email: req.email }],
      guestsCanModify: false,
      guestsCanInviteOthers: false,
      conferenceData: { createRequest: { requestId: req.requestId, conferenceSolutionKey: { type: "hangoutsMeet" } } }
    }, CONFIG.calendarId, { conferenceDataVersion: 1, sendUpdates: "all" });

    var result = { ok: true, start: new Date(req.start).toISOString(), end: new Date(end).toISOString(),
                   meetLink: meetLink_(event) };
    cache.put(doneKey, JSON.stringify(result), 21600);    // 6 hours, the cache's maximum
    props.setProperty(totalKey, String(total + 1));
    props.setProperty(emailKey, String(mine + 1));
    pruneCounters_(props, day);
    cache.remove(AVAILABILITY_KEY);
    return result;
  } finally {
    lock.releaseLock();
  }
}

function meetLink_(event) {
  if (event && event.hangoutLink) return event.hangoutLink;
  var points = (event && event.conferenceData && event.conferenceData.entryPoints) || [];
  for (var i = 0; i < points.length; i++) if (points[i].entryPointType === "video" && points[i].uri) return points[i].uri;
  return null;                                            // Google may add it a moment later; the invite carries it
}

function description_(req) {
  var parts = [];
  if (req.notes) parts.push("<b>Notes from the visitor (unverified):</b><br>" + escapeHtml_(req.notes).replace(/\n/g, "<br>"));
  if (req.via === "agent") parts.push("Booked by an AI agent");
  if (req.guestTimeZone) parts.push("Guest's time zone: " + escapeHtml_(req.guestTimeZone));
  parts.push("Booked via " + CONFIG.siteLabel);
  return parts.join("<br><br>");
}

/** Drop rate-limit counters from earlier days. */
function pruneCounters_(props, today) {
  props.getKeys().forEach(function (k) {
    if (k.indexOf("rl:") === 0 && k.slice(3, 13) < today) props.deleteProperty(k);
  });
}

// ------------------------------------------------------------------ validation

var URL_RE = /(https?:\/\/|www\.)\S+/gi;
var CONTROL_RE = /[\u0000-\u001f\u007f-\u009f]/g;

function validate_(b) {
  var out = {};
  if (typeof b.requestId !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(b.requestId)) return { error: MSG.BAD_REQUEST };
  out.requestId = b.requestId;

  out.duration = Number(b.duration);
  if (CONFIG.durations.indexOf(out.duration) < 0) return { error: "Please pick a meeting length." };
  out.start = typeof b.start === "string" ? Date.parse(b.start) : NaN;
  if (!isFinite(out.start)) return { error: "Please pick a time." };

  var name = String(b.name == null ? "" : b.name).replace(CONTROL_RE, " ").replace(/[<>]/g, "")
    .replace(URL_RE, "").replace(/\s+/g, " ").trim();
  if (name.length < 1 || name.length > 80) return { error: "Please enter your name (up to 80 characters)." };
  out.name = name;

  var email = String(b.email == null ? "" : b.email).trim();
  if (email.length > 254 || /[,;\s]/.test(email) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { error: "Please enter one valid email address." };
  }
  out.email = email;

  var notes = String(b.notes == null ? "" : b.notes).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/g, "").trim();
  if (notes.length > 500) return { error: "Please keep the notes under 500 characters." };
  if ((notes.match(URL_RE) || []).length > 2) return { error: "Please include at most 2 links in the notes." };
  out.notes = notes;

  var tz = String(b.guestTimeZone == null ? "" : b.guestTimeZone);
  out.guestTimeZone = /^[A-Za-z0-9_+\-\/]{1,64}$/.test(tz) ? tz : "";
  out.via = b.via === "agent" ? "agent" : "web";            // anything else counts as the web page
  out.honeypot = String(b.website == null ? "" : b.website).trim() !== "";
  return out;
}

// ------------------------------------------------------------------ helpers

function fail_(code, message) {
  return { ok: false, code: code, message: message || MSG[code] || MSG.SERVER_ERROR };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function escapeHtml_(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function hash_(s) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s).toLowerCase(), Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ((b + 256) % 256).toString(16); })
    .map(function (h) { return h.length < 2 ? "0" + h : h; }).join("").slice(0, 32);
}

/** Error codes only: never names, emails or notes. */
function logCode_(code, err) {
  console.error(code + (err && err.name ? " (" + err.name + ")" : ""));
}
