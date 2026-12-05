# SUBMIT — Zyrelyx Global AI Hackathon (Devpost)
Status: **working — NOT submitted.** Everything below is ready; the four steps in
"Needs Leona" are the only remaining actions. Deadline: **Dec 7, 2026 13:00 Beijing**
(Dec 7 00:00 EST). One winner, $15,000. Do not miss it — this is the tightest deadline.

## What is ready (verified Dec 5, 2026)
- Code: `server.js` + `public/index.html`, zero-dependency Node 18+, 5 tools.
- Tests: `node test.js` → **ALL TESTS PASSED (13 assertions)**.
- Live HTTP check: `POST /api/chat` "How much is the Nordic trip for 2?" →
  `$9,800/person, $19,600 for 2 travellers`, trace `searchTrips → quoteTrip`.
- Deploy pack: `render.yaml` (Render Blueprint, free), `railway.json`, `Dockerfile`,
  `.env.example`, `package.json`, `DEPLOY.md` (click-by-click).
- Demo video: `demo-video/demo.mp4` — **39 s, 1280×800, H.264** (real screencast
  recorded in Chromium against the live local server: title card 4 s, live demo
  23 s, architecture card 8 s, end card 4 s). Captions burned in; **no voiceover**
  (no TTS available in this sandbox — see narration script below if you want to
  add one). Captions file: `demo-video/captions.srt`.
- Screenshots for Devpost: `demo-video/shot-1-landing.png` … `shot-5-nordic-quote.png`.
- Narration script (timed to the video): `DEMO-VIDEO-SHOTLIST.md`.

## Dec 5 fix worth knowing
The scripted question "How much is the Nordic trip for 2?" previously returned the
**Georgia** trip ($3,300) — stopwords ("the", "for") out-scored the trip name.
Fixed in `server.js` (stopword list + name-weighted ranking) and covered by 2 new
test assertions. The video shows the correct $19,600 quote.

## Copy-paste Devpost fields
**Project title:** Islands & Snow Concierge — an AI travel agent that never invents prices
**Tagline:** AI travel concierge for Chinese travellers booking overseas deep travel — quotes real trips with tools, never invented numbers.
**Description (paste as-is, then fill the two [BRACKET] links):**
> Planning an overseas trip from China means juggling itineraries, prices and
> availability across sites that rarely agree. Islands & Snow Concierge is an AI
> travel agent that answers only through tools: it searches a real trip catalogue,
> quotes exact per-person and total prices, outlines day-by-day itineraries, checks
> departure availability, and saves leads for a human concierge to follow up within
> 24 hours. Prices come from the catalogue, never from the model.
>
> Built in a day with zero-dependency Node.js 18+. In live mode Gemini
> (gemini-2.5-flash) runs a plan → tool → answer loop (max 6 steps, JSON-only
> contract). With no API key the app runs a clearly labelled demo router that drives
> the exact same tools, so judges can run everything with zero setup and zero cost.
> Five trips ship in the catalogue (Nordic 17-day, Maldives island picker, Georgia
> 9-day, Iceland ring road, Bohol escape). `node test.js` passes 13/13 assertions;
> the demo video shows a live Nordic quote of $9,800/person, $19,600 for two.
>
> Next step: WeChat handoff and a real booking API.
>
> Live demo: [DEPLOYED URL] · Source: [GITHUB REPO URL]
**Built with:** Node.js, Gemini (Google AI), JavaScript, HTML/CSS
**AI disclosure:** Code written with AI assistance (Muse) during the sprint; the
agent uses Gemini at runtime in live mode. Third-party code: none.

## Needs Leona (in order, ~25 min total)
1. **Public GitHub repo (~5 min):** GitHub → New repository (public) →
   upload this folder's contents (`server.js`, `test.js`, `package.json`,
   `render.yaml`, `railway.json`, `Dockerfile`, `.env.example`, `.gitignore`,
   `public/`, `README.md`, `DEPLOY.md`, `DEMO-SCRIPT.md`, `SUBMIT.md`).
   Do NOT upload `leads.jsonl` or a real `.env` (both are gitignored).
2. **Deploy (~10 min):** follow `DEPLOY.md` Option A (Render Blueprint, free).
   Verify `<your-url>/api/trips` returns JSON. Optional: set `GEMINI_API_KEY`.
   Paste the URL into the description above (replacing [DEPLOYED URL]).
3. **Video (~5 min):** upload `demo-video/demo.mp4` to YouTube as **Public**
   (or Unlisted — Devpost accepts either; Public is safer for judges).
   Title: "Islands & Snow Concierge — AI travel agent demo (Zyrelyx Hackathon)".
   Paste the YouTube link into Devpost. Optional: record the voiceover in
   `DEMO-VIDEO-SHOTLIST.md` over the video — not required, captions carry it.
4. **Devpost (~5 min):** log in at devpost.com → Zyrelyx Global AI Hackathon →
   **Enter a Submission** → paste the fields above, add the repo link, the live
   demo link, the YouTube link, and upload `shot-1` … `shot-5` as screenshots →
   **Submit**. Check the submission page shows all three links working.

## Submission checklist
- [ ] Public GitHub repo link
- [ ] Live deployment URL (Render/Railway) — `/api/trips` verified
- [ ] Demo video (YouTube, public/unlisted)
- [ ] 5 screenshots uploaded
- [ ] Devpost form submitted before **Dec 7, 2026 13:00 Beijing**
