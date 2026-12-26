/**
 * Slot logic for the booking page. Pure JavaScript: no Google services, no machine time zone.
 * Apps Script loads every .gs file into one global scope, so Code.gs calls these directly.
 * Node loads this file for the tests and the mock server (see the guarded export at the end).
 *
 * The host's zone is treated as a fixed offset from UTC (cfg.utcOffsetMinutes). That is exact for
 * Asia/Kolkata (UTC+05:30, no daylight saving). A zone with daylight saving would need real zone rules.
 */

var DAY_MS = 86400000;
var MIN_MS = 60000;
var WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "13:05" -> 785 (minutes after midnight). */
function parseClock_(hhmm) {
  var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm));
  if (!m) throw new Error("bad clock time: " + hhmm);
  return Number(m[1]) * 60 + Number(m[2]);
}

/** "2026-12-30" -> day number (days since 1970-01-01) of that calendar date. */
function dayNumber_(isoDate) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate));
  if (!m) throw new Error("bad date: " + isoDate);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / DAY_MS;
}

/** Day number of the host's calendar date at epoch ms `ms`. */
function hostDayNumber_(cfg, ms) {
  return Math.floor((ms + cfg.utcOffsetMinutes * MIN_MS) / DAY_MS);
}

/** "2026-12-30": the host's calendar date at epoch ms `ms`. */
function hostDateKey(cfg, ms) {
  return new Date(hostDayNumber_(cfg, ms) * DAY_MS).toISOString().slice(0, 10);
}

/**
 * Every valid start time for a meeting of `duration` minutes.
 *
 * @param {Object} cfg      CONFIG
 * @param {number} nowMs    current time, epoch ms
 * @param {Array<{start:number,end:number}>} busy  epoch ms, any order, may overlap
 * @param {number} duration minutes
 * @returns {number[]}      valid start times, epoch ms, ascending
 */
function computeSlots(cfg, nowMs, busy, duration) {
  var dur = Number(duration) * MIN_MS;
  var step = Number(cfg.stepMinutes) * MIN_MS;
  var buffer = Number(cfg.bufferMinutes || 0) * MIN_MS;
  var offset = Number(cfg.utcOffsetMinutes) * MIN_MS;
  var earliest = nowMs + Number(cfg.minNoticeMinutes || 0) * MIN_MS;
  if (!(dur > 0) || !(step > 0)) return [];

  var blocked = {};
  (cfg.blockedDates || []).forEach(function (d) { blocked[d] = true; });
  var days = {};
  (cfg.days || []).forEach(function (d) { days[d] = true; });
  var windows = (cfg.windows || []).map(function (w) {
    return { start: parseClock_(w.start) * MIN_MS, end: parseClock_(w.end) * MIN_MS };
  });
  var blocks = (busy || []).filter(function (b) {
    return b && isFinite(b.start) && isFinite(b.end) && b.end > b.start;
  });

  var today = hostDayNumber_(cfg, nowMs);
  var first = Math.max(today, cfg.firstDate ? dayNumber_(cfg.firstDate) : today);
  var last = today + Number(cfg.daysAhead);
  var out = [];

  for (var day = first; day <= last; day++) {
    var date = new Date(day * DAY_MS);                 // midnight of that host date, read with UTC getters
    if (!days[WEEKDAYS[date.getUTCDay()]]) continue;   // the weekday is the host's, not UTC's or the guest's
    if (blocked[date.toISOString().slice(0, 10)]) continue;
    var midnight = day * DAY_MS - offset;              // that host midnight as a real instant
    for (var w = 0; w < windows.length; w++) {
      for (var t = windows[w].start; t + dur <= windows[w].end; t += step) {
        var start = midnight + t, end = start + dur;
        if (start < earliest) continue;
        var clash = false;
        for (var i = 0; i < blocks.length && !clash; i++) {
          clash = start < blocks[i].end + buffer && end + buffer > blocks[i].start;
        }
        if (!clash) out.push(start);
      }
    }
  }
  return out.sort(function (a, b) { return a - b; });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { computeSlots: computeSlots, hostDateKey: hostDateKey };
}
