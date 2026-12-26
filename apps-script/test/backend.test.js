// Backend tests: the real Code.gs and Slots.gs on in-memory fakes of the Google services (see mock-server.js).
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { createBackend } = require("./mock-server.js");

const NOW = Date.parse("2026-12-28T00:00:00Z");
const SLOT = "2026-12-30T15:35:00.000Z";          // Wed 30 Dec 2026, 21:05 IST
let n = 0;
const rid = () => "req-" + String(++n).padStart(8, "0");
const book = (be, over) => be.post(Object.assign({ action: "book", requestId: rid(), start: SLOT, duration: 15,
  name: "Asha Rao", email: "asha@example.com", notes: "", guestTimeZone: "Europe/London", website: "" }, over || {}));

test("availability: free starts only, as sorted UTC ISO strings, per duration", () => {
  const be = createBackend({ now: NOW });
  // 13:20-13:30 IST: blocks the 15-min starts 13:10 to 13:25 (13:05 ends exactly as it begins, so it stays)
  be.state.events.push({ start: Date.parse("2026-12-30T07:50:00Z"), end: Date.parse("2026-12-30T08:00:00Z"), summary: "Private dentist" });
  const r = be.get({ action: "availability" });
  assert.equal(r.ok, true);
  assert.equal(r.hostTimeZone, "Asia/Kolkata");
  assert.deepEqual(Array.from(r.durations), [15, 30]);
  assert.deepEqual(Object.keys(r.slots), ["15", "30"]);
  assert.equal(r.slots["15"][0], "2026-12-30T07:30:00.000Z");
  assert.ok(r.slots["15"].includes("2026-12-30T07:35:00.000Z"));
  for (const t of ["07:40", "07:45", "07:50", "07:55"]) assert.ok(!r.slots["15"].includes(`2026-12-30T${t}:00.000Z`), t);
  const text = JSON.stringify(r);
  assert.ok(!/dentist|busy|summary|attendee/i.test(text), "never leaks busy blocks or titles");
  for (const k of ["15", "30"]) assert.deepEqual(r.slots[k], [...r.slots[k]].sort());
});

test("availability is cached for 60 s and cleared after a booking", () => {
  const be = createBackend({ now: NOW });
  be.get({ action: "availability" });
  be.get({ action: "availability" });
  assert.equal(be.state.freebusyCalls, 1);
  assert.equal(book(be).ok, true);
  const after = be.get({ action: "availability" });
  assert.ok(!after.slots["15"].includes(SLOT), "the booked start is gone");
  be.state.now += 61000;
  be.get({ action: "availability" });
  assert.ok(be.state.freebusyCalls >= 3);
});

test("a booking creates the event as specified and returns start, end and the Meet link", () => {
  const be = createBackend({ now: NOW });
  const r = book(be, { name: "Asha Rao", notes: "Hi <b>there</b> & see https://example.com", duration: 30, start: "2026-12-30T15:30:00.000Z" });
  assert.equal(r.ok, true);
  assert.equal(r.start, "2026-12-30T15:30:00.000Z");
  assert.equal(r.end, "2026-12-30T16:00:00.000Z");
  assert.match(r.meetLink, /^https:\/\/meet\.google\.com\//);
  const ins = be.state.inserts[0];
  assert.equal(ins.calendarId, "primary");
  assert.deepEqual(ins.options, { conferenceDataVersion: 1, sendUpdates: "all" });
  assert.equal(ins.resource.summary, "Asha Rao / Bhavish Pahwa (30 min)");
  assert.deepEqual(ins.resource.attendees, [{ email: "asha@example.com" }]);
  assert.equal(ins.resource.guestsCanModify, false);
  assert.equal(ins.resource.guestsCanInviteOthers, false);
  assert.equal(ins.resource.conferenceData.createRequest.conferenceSolutionKey.type, "hangoutsMeet");
  assert.ok(ins.resource.conferenceData.createRequest.requestId);
  const d = ins.resource.description;
  assert.ok(d.includes("Notes from the visitor (unverified):"));
  assert.ok(d.includes("Hi &lt;b&gt;there&lt;/b&gt; &amp; see"), "notes are HTML-escaped");
  assert.ok(!d.includes("Booked by an AI agent"));
  assert.ok(d.includes("Europe/London"));
  assert.ok(d.includes("Booked via bp-high.github.io/book"));
});

test("meetLink is null when Google has not created it yet", () => {
  const be = createBackend({ now: NOW });
  be.state.noMeetLink = true;
  const r = book(be);
  assert.equal(r.ok, true);
  assert.equal(r.meetLink, null);
});

test("a retry with the same requestId returns the saved result and books once", () => {
  const be = createBackend({ now: NOW });
  const body = { action: "book", requestId: "same-request-1", start: SLOT, duration: 15, name: "Asha", email: "asha@example.com" };
  const a = be.post(body), b = be.post(body);
  assert.equal(a.ok, true);
  assert.deepEqual(b, a);
  assert.equal(be.state.inserts.length, 1);
});

test("the slot is checked against the calendar again: a taken or invalid start is SLOT_TAKEN", () => {
  const be = createBackend({ now: NOW });
  assert.equal(book(be).ok, true);
  assert.equal(book(be, { email: "other@example.com" }).code, "SLOT_TAKEN");               // the same start again
  assert.equal(book(be, { start: "2026-12-30T15:37:00.000Z", email: "x@example.com" }).code, "SLOT_TAKEN");   // off the 5-min grid
  assert.equal(book(be, { start: "2026-12-30T10:00:00.000Z", email: "y@example.com" }).code, "SLOT_TAKEN");   // outside the windows
  assert.equal(book(be, { start: "2026-12-29T15:30:00.000Z", email: "z@example.com" }).code, "SLOT_TAKEN");   // before the first date
  assert.equal(book(be, { start: "2026-12-30T16:20:00.000Z", duration: 30, email: "w@example.com" }).code, "SLOT_TAKEN"); // runs past 22:00
  assert.equal(be.state.inserts.length, 1);
});

test("the honeypot gives a generic BAD_REQUEST and books nothing", () => {
  const be = createBackend({ now: NOW });
  const r = book(be, { website: "http://spam.example" });
  assert.equal(r.ok, false);
  assert.equal(r.code, "BAD_REQUEST");
  assert.equal(be.state.inserts.length, 0);
});

test("validation rejects bad input with BAD_REQUEST", () => {
  const be = createBackend({ now: NOW });
  const bad = [
    { duration: 45 }, { duration: "15; drop" }, { start: "not a date" }, { requestId: "x" },
    { name: "" }, { name: "   " }, { name: "a".repeat(81) }, { name: "<>" },
    { email: "" }, { email: "no-at-sign" }, { email: "a@b.com,c@d.com" }, { email: "a@b.com;c@d.com" },
    { email: "a@b.com\nBcc: c@d.com" }, { email: "a b@c.com" }, { email: "a".repeat(250) + "@b.com" },
    { notes: "x".repeat(501) }, { notes: "https://a.com https://b.com https://c.com" }
  ];
  for (const over of bad) {
    const r = book(be, over);
    assert.equal(r.code, "BAD_REQUEST", JSON.stringify(over));
    assert.equal(typeof r.message, "string");
  }
  assert.equal(be.post("{not json").code, "BAD_REQUEST");
  assert.equal(be.post({ action: "delete" }).code, "BAD_REQUEST");
  assert.equal(be.get({ action: "nope" }).code, "BAD_REQUEST");
  assert.equal(be.state.inserts.length, 0);
});

test("names lose angle brackets, control characters and URLs", () => {
  const be = createBackend({ now: NOW });
  assert.equal(book(be, { name: "Asha <script>\u0007 Rao https://evil.example" }).ok, true);
  assert.equal(be.state.inserts[0].resource.summary, "Asha script Rao / Bhavish Pahwa (15 min)");
});

test("rate limits: 2 per email per day and 10 in total per day", () => {
  const be = createBackend({ now: NOW });
  // starts 15 minutes apart, so the meetings never overlap each other
  const starts = be.computeSlots(be.CONFIG, NOW, [], 15).filter((ms, i, all) => (ms - all[0]) % (15 * 60000) === 0)
    .map((ms) => new Date(ms).toISOString());
  assert.equal(book(be, { start: starts[0] }).ok, true);
  assert.equal(book(be, { start: starts[1], email: "ASHA@example.com" }).ok, true);
  assert.equal(book(be, { start: starts[2] }).code, "RATE_LIMITED");
  for (let i = 3; i < 11; i++) assert.equal(book(be, { start: starts[i], email: `p${i}@example.com` }).ok, true);
  assert.equal(be.state.inserts.length, 10);
  assert.equal(book(be, { start: starts[12], email: "late@example.com" }).code, "RATE_LIMITED");
  be.state.now += 86400000;                                  // the next host day starts fresh
  assert.equal(book(be, { start: starts[13], email: "late@example.com" }).ok, true);
});

test("a held lock gives TRY_AGAIN", () => {
  const be = createBackend({ now: NOW });
  be.state.lockHeld = true;
  assert.equal(book(be).code, "TRY_AGAIN");
  assert.equal(be.state.inserts.length, 0);
});

test("no names, emails or notes are logged or stored", () => {
  const be = createBackend({ now: NOW });
  book(be, { name: "Zelda Quux", email: "zelda@example.com", notes: "secret plans" });
  book(be, { name: "Zelda Quux", email: "zelda@example.com", notes: "secret plans", start: "not a date" });
  const stored = JSON.stringify(Array.from(be.state.props.entries()));
  const logged = be.state.logs.join("\n");
  for (const s of ["Zelda", "zelda@example.com", "secret plans"]) {
    assert.ok(!stored.includes(s), "stored: " + s);
    assert.ok(!logged.includes(s), "logged: " + s);
  }
});

test("availability filters: duration and IST date", () => {
  const be = createBackend({ now: NOW });
  const r = be.get({ action: "availability", duration: "15", date: "2026-12-30" });
  assert.equal(r.ok, true);
  assert.deepEqual(Array.from(r.durations), [15]);
  assert.deepEqual(Object.keys(r.slots), ["15"]);
  assert.equal(r.slots["15"].length, 20);
  assert.equal(r.slots["15"][0], "2026-12-30T07:30:00.000Z");
  assert.equal(r.slots["15"][19], "2026-12-30T16:15:00.000Z");      // 21:45 IST
  assert.deepEqual(Array.from(be.get({ action: "availability", duration: "30", date: "2027-01-02" }).slots["30"]), []);  // a Saturday
  const d = be.get({ action: "availability", date: "2027-01-04" });
  assert.deepEqual(Object.keys(d.slots), ["15", "30"]);
  assert.equal(d.slots["30"].length, 14);
  assert.equal(be.get({ action: "availability", duration: "45" }).code, "BAD_REQUEST");
  assert.equal(be.get({ action: "availability", date: "30/12/2026" }).code, "BAD_REQUEST");
});

test("via: agent bookings are marked; anything else counts as web", () => {
  const be = createBackend({ now: NOW });
  assert.equal(book(be, { via: "agent" }).ok, true);
  assert.ok(be.state.inserts[0].resource.description.includes("Booked by an AI agent"));
  assert.equal(book(be, { via: "robot", start: "2026-12-30T16:00:00.000Z", email: "b@example.com" }).ok, true);
  assert.ok(!be.state.inserts[1].resource.description.includes("AI agent"));
});

test("a GET with booking fields creates nothing", () => {
  const be = createBackend({ now: NOW });
  const r = be.get({ action: "book", requestId: "get-attempt-1", start: SLOT, duration: "15", name: "Asha", email: "asha@example.com" });
  assert.equal(r.ok, false);
  assert.equal(r.code, "BAD_REQUEST");
  assert.equal(be.state.inserts.length, 0);
});
