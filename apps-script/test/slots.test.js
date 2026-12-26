// Slot logic tests. Run: node --test apps-script/test/
// Loads Slots.gs and Code.gs the way Apps Script does (one shared global scope), with no Google services.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");

const DIR = path.join(__dirname, "..");

function loadGs() {
  const ctx = vm.createContext({ console });
  for (const f of ["Slots.gs", "Code.gs"]) vm.runInContext(fs.readFileSync(path.join(DIR, f), "utf8"), ctx, { filename: f });
  return ctx;
}

const gs = loadGs();
const CONFIG = gs.CONFIG;
// Arrays made inside the vm context have that context's Array prototype; copy them into this realm so
// assert.deepStrictEqual compares values, not prototypes.
const computeSlots = (...args) => Array.from(gs.computeSlots(...args));
const NOW = Date.parse("2026-12-28T00:00:00Z");

/** An IST wall-clock time as epoch ms (IST = UTC+05:30). */
const ist = (y, mo, d, h, mi = 0) => Date.UTC(y, mo - 1, d, h, mi) - 330 * 60000;
/** "HH:MM" in IST of an epoch ms. */
const clock = (ms) => new Date(ms + 330 * 60000).toISOString().slice(11, 16);
/** The starts that fall on one IST date, as "HH:MM". */
function onDay(slots, y, mo, d) {
  const lo = ist(y, mo, d, 0), hi = lo + 86400000;
  return slots.filter((s) => s >= lo && s < hi).map(clock);
}
const every5 = (h, from, to) => {
  const out = [];
  for (let m = from; m <= to; m += 5) out.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
  return out;
};

test("15 min on a free weekday: 20 starts, 13:00-13:45 and 21:00-21:45 IST every 5 min", () => {
  const got = onDay(computeSlots(CONFIG, NOW, [], 15), 2026, 12, 30);
  assert.equal(got.length, 20);
  assert.deepEqual(got, [...every5(13, 0, 45), ...every5(21, 0, 45)]);
});

test("30 min on a free weekday: 14 starts, 13:00-13:30 and 21:00-21:30 IST every 5 min", () => {
  const got = onDay(computeSlots(CONFIG, NOW, [], 30), 2026, 12, 30);
  assert.equal(got.length, 14);
  assert.deepEqual(got, [...every5(13, 0, 30), ...every5(21, 0, 30)]);
});

test("busy 21:20-21:35 IST: 15 min evening starts are 21:00, 21:05, 21:35, 21:40, 21:45", () => {
  const busy = [{ start: ist(2026, 12, 30, 21, 20), end: ist(2026, 12, 30, 21, 35) }];
  const evening = onDay(computeSlots(CONFIG, NOW, busy, 15), 2026, 12, 30).filter((t) => t >= "21:00");
  assert.deepEqual(evening, ["21:00", "21:05", "21:35", "21:40", "21:45"]);
});

test("busy 21:20-21:35 IST: no 30 min evening starts", () => {
  const busy = [{ start: ist(2026, 12, 30, 21, 20), end: ist(2026, 12, 30, 21, 35) }];
  const evening = onDay(computeSlots(CONFIG, NOW, busy, 30), 2026, 12, 30).filter((t) => t >= "21:00");
  assert.deepEqual(evening, []);
});

test("busy all day: no starts that day", () => {
  const busy = [{ start: ist(2026, 12, 31, 0), end: ist(2027, 1, 1, 0) }];
  for (const d of CONFIG.durations) assert.deepEqual(onDay(computeSlots(CONFIG, NOW, busy, d), 2026, 12, 31), []);
});

test("Tue 29 Dec 2026: none, before the first date", () => {
  for (const d of CONFIG.durations) assert.deepEqual(onDay(computeSlots(CONFIG, NOW, [], d), 2026, 12, 29), []);
});

test("Wed 30 Dec 2026: available, first start 2026-12-30T07:30:00.000Z", () => {
  for (const d of CONFIG.durations) {
    assert.equal(new Date(computeSlots(CONFIG, NOW, [], d)[0]).toISOString(), "2026-12-30T07:30:00.000Z");
  }
});

test("Sat 2 and Sun 3 Jan 2027: none", () => {
  for (const d of CONFIG.durations) {
    const s = computeSlots(CONFIG, NOW, [], d);
    assert.deepEqual(onDay(s, 2027, 1, 2), []);
    assert.deepEqual(onDay(s, 2027, 1, 3), []);
  }
});

test("now is 30 Dec 2026 10:00 IST: only the evening window remains that day", () => {
  const now = ist(2026, 12, 30, 10);
  for (const d of CONFIG.durations) {
    const day = onDay(computeSlots(CONFIG, now, [], d), 2026, 12, 30);
    assert.ok(day.length > 0);
    assert.ok(day.every((t) => t >= "14:00"), day.join(" "));
    assert.equal(day[0], "21:00");
  }
});

test("a blocked date has no starts", () => {
  const cfg = Object.assign({}, CONFIG, { blockedDates: ["2027-01-05"] });
  for (const d of CONFIG.durations) {
    const s = computeSlots(cfg, NOW, [], d);
    assert.deepEqual(onDay(s, 2027, 1, 5), []);
    assert.ok(onDay(s, 2027, 1, 6).length > 0);
  }
});

test("overlapping, unsorted busy blocks give the same result as merged and sorted", () => {
  const raw = [
    { start: ist(2027, 1, 4, 21, 30), end: ist(2027, 1, 4, 21, 50) },
    { start: ist(2027, 1, 4, 13, 10), end: ist(2027, 1, 4, 13, 25) },
    { start: ist(2027, 1, 4, 21, 10), end: ist(2027, 1, 4, 21, 40) },
    { start: ist(2027, 1, 4, 13, 20), end: ist(2027, 1, 4, 13, 30) }
  ];
  const merged = [
    { start: ist(2027, 1, 4, 13, 10), end: ist(2027, 1, 4, 13, 30) },
    { start: ist(2027, 1, 4, 21, 10), end: ist(2027, 1, 4, 21, 50) }
  ];
  for (const d of CONFIG.durations) {
    assert.deepEqual(computeSlots(CONFIG, NOW, raw, d), computeSlots(CONFIG, NOW, merged, d));
  }
});

test("results do not depend on the machine time zone (America/Los_Angeles)", () => {
  const script = `
    const fs = require("fs"), vm = require("vm"), path = require("path");
    const ctx = vm.createContext({ console });
    for (const f of ["Slots.gs", "Code.gs"]) vm.runInContext(fs.readFileSync(path.join(${JSON.stringify(DIR)}, f), "utf8"), ctx);
    const busy = [{ start: Date.parse("2027-01-04T15:50:00Z"), end: Date.parse("2027-01-04T16:05:00Z") }];
    process.stdout.write(JSON.stringify([ctx.computeSlots(ctx.CONFIG, ${NOW}, busy, 15), ctx.computeSlots(ctx.CONFIG, ${NOW}, busy, 30),
      Intl.DateTimeFormat().resolvedOptions().timeZone]));`;
  const run = (tz) => JSON.parse(execFileSync(process.execPath, ["-e", script], { env: Object.assign({}, process.env, { TZ: tz }) }).toString());
  const la = run("America/Los_Angeles");
  const kolkata = run("Asia/Kolkata");
  const utc = run("UTC");
  assert.equal(la[2], "America/Los_Angeles");
  assert.deepEqual(la.slice(0, 2), utc.slice(0, 2));
  assert.deepEqual(kolkata.slice(0, 2), utc.slice(0, 2));
});

test("no start is before the minimum notice, beyond the horizon, or outside a window", () => {
  const now = ist(2027, 1, 6, 13, 7);
  for (const d of CONFIG.durations) {
    const s = computeSlots(CONFIG, now, [], d);
    assert.ok(s.every((ms) => ms >= now + CONFIG.minNoticeMinutes * 60000));
    const lastDay = new Date(Math.floor((now + 330 * 60000) / 86400000) * 86400000 + CONFIG.daysAhead * 86400000).toISOString().slice(0, 10);
    assert.ok(s.every((ms) => new Date(ms + 330 * 60000).toISOString().slice(0, 10) <= lastDay));
    assert.ok(s.every((ms) => {
      const t = clock(ms), e = clock(ms + d * 60000);
      return (t >= "13:00" && e <= "14:00") || (t >= "21:00" && e <= "22:00");
    }));
    assert.deepEqual(s, [...s].sort((a, b) => a - b));
  }
});

test("Slots.gs also loads through require() (guarded export)", () => {
  const mod = require(path.join(DIR, "Slots.gs"));
  assert.equal(typeof mod.computeSlots, "function");
  assert.deepEqual(mod.computeSlots(CONFIG, NOW, [], 15), computeSlots(CONFIG, NOW, [], 15));
});
