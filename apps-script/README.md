# Booking backend (Google Apps Script)

The booking page at https://bp-high.github.io/book/ and the agent instructions at
https://bp-high.github.io/book/agents.txt talk to a small Google Apps Script web app. It runs as you, on your
Google account: no server, no API key, nothing to pay for. It reads only free/busy times and creates events on
your primary calendar.

```
/book/ page or an AI agent
   | GET  ?action=availability[&duration=15][&date=2026-12-30]
   | POST {"action":"book", ...}           (sent as text/plain)
   v
Apps Script web app (runs as you)
   | Calendar.Freebusy.query               (free/busy only: no titles, no guests)
   | Calendar.Events.insert                (the event, a Meet link, the invite email)
   v
Google Calendar (primary)
```

| File | What it is |
|---|---|
| `appsscript.json` | Manifest: the two permissions, the Calendar service, web app settings |
| `Slots.gs` | Which start times are free. Pure JavaScript, tested in Node |
| `Code.gs` | `CONFIG` (hours, days, lengths, limits), the two endpoints, validation, Calendar calls |
| `test/` | Node tests and a local mock server; see "Testing" below |

This folder is excluded from the published site (`exclude` in `_config.yml`).

## Deploy it (once, about ten minutes)

You need to be signed in to Google as **bhavishpahwa@gmail.com**. Nobody else should ever need your password.

1. Open **https://script.new**. A new Apps Script project opens. Rename it, for example "bp-high booking".
2. Click the gear (**Project Settings**) on the left and tick **Show "appsscript.json" manifest file in editor**.
3. Back in the editor (**< >**):
   - open `appsscript.json` and replace everything in it with this folder's `appsscript.json`;
   - open the default `Code.gs` file and replace its content with this folder's `Code.gs`;
   - click **+** next to Files, choose **Script**, name it `Slots`, and paste in `Slots.gs`.

   Save (Ctrl+S or Cmd+S).
4. Click **Deploy > New deployment**. Click the gear next to "Select type" and choose **Web app**. Set:
   - **Execute as: Me**
   - **Who has access: Anyone** (not "Anyone with Google account": visitors must not need to sign in)

   Click **Deploy**.
5. Approve the permissions. Google warns that the app is unverified, because it is your own private script.
   Click **Advanced**, then **Go to bp-high booking (unsafe)**, then **Allow**. It asks for two things only:
   seeing your calendar's free/busy times and managing events. No Gmail, no other data.
6. Copy the **Web app URL**. It ends in `/exec`. In this repository, put it in `_config.yml`:

   ```yaml
   booking_endpoint         : "https://script.google.com/macros/s/.../exec"
   ```

   That one setting feeds both the booking page and `/book/agents.txt`. The URL is meant to be public, so
   committing it is fine.
7. Check it: open `<your URL>?action=availability` in a private browser window. You should see JSON that starts
   with `{"ok":true,"hostTimeZone":"Asia/Kolkata"`.
8. Make one real test booking on the page with a second email address. Check the event, the Meet link and the
   invite email, then delete the event in Google Calendar.
9. Commit and push `_config.yml`. GitHub Pages rebuilds in a minute or two, and booking is live.

## Changing things

- **Hours, days, lengths, notice, limits:** edit `CONFIG` at the top of `Code.gs` in the Apps Script editor.
  The page and agents pick the new values up from the availability reply. Update the prose in
  `book-agents.txt` ("What can be booked") to match.
- **After any backend code change:** Deploy > **Manage deployments** > pencil (**Edit**) > Version: **New
  version** > **Deploy**. This keeps the same URL. Saving the code alone does not change the live web app.
- **To block a day:** add an all-day event marked **Busy** to your calendar, or add the date to
  `CONFIG.blockedDates` (then make a new version, as above).
- **Free/busy follows Google's own flag.** An event marked **Busy** blocks its time, an all-day Busy event blocks
  the whole day, and an event marked **Free** blocks nothing. There is no special handling beyond that.
- **To cancel a call:** delete the event in Google Calendar. The guest gets a cancellation email and the time
  opens up again.
- **To switch booking off:** Deploy > Manage deployments > **Archive** the deployment (or set
  `booking_endpoint` back to `""`). The page then shows "Booking is unavailable right now" with your email, and
  `agents.txt` tells agents to email you.

## What it does to protect you

The endpoint is public and sends invites from your account, so it is treated as an abuse target:

- every booking is re-checked against your calendar at that moment, under a lock, so two people cannot take
  the same time;
- a retry with the same `requestId` returns the first result instead of booking again;
- at most 2 bookings per email address and 10 in total per day (`CONFIG.maxPerEmailPerDay`, `CONFIG.maxPerDay`);
- names lose links and `<` `>`; emails must be one plain address; notes are at most 500 characters and 2
  links, HTML-escaped, and appear under "Notes from the visitor (unverified)";
- a hidden form field catches simple bots;
- guests cannot change the event or invite others;
- availability returns free start times only, never your events' titles, times or guests;
- the logs hold error codes only, never names, emails or notes. The daily counters store a hash of each
  email, not the address.

It cannot check which website a request comes from: Apps Script does not expose request headers. Anyone with
the URL can call it, which is why the checks above exist.

## Testing (no Google account needed)

```bash
node --test apps-script/test/
```

runs the slot tests and the backend tests (the real `Code.gs` against in-memory fakes of the Google services).

To try the page locally against the same fake backend:

```bash
MOCK_NOW=2026-12-28T00:00:00Z node apps-script/test/mock-server.js      # http://127.0.0.1:8790/exec
bundle exec jekyll serve                                                 # http://127.0.0.1:4000
# then open http://127.0.0.1:4000/book/?api=http://127.0.0.1:8790/exec
```

`?api=` only works on localhost. Switch the mock's behaviour with
`http://127.0.0.1:8790/__mock?mode=taken` (also `ratelimited`, `trylater`, `nolink`, `empty`, `html`, `down`,
`normal`, and `&delay=3000` for a slow reply). `/__mock/state` lists the bookings it has made.

The live Google Calendar path (real free/busy, the event, the Meet link and the invite email) can only be
tested after the deployment steps above.
