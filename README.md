# Islands & Snow Concierge — Zyrelyx Global AI Hackathon (Dec 1–7, 2026)

A deployable AI travel agent for the Islands & Snow travel brand. Built from scratch in this
sprint (Dec 5, 2026); zero-dependency Node.js 18+.

## What it does
Chat agent that answers with tools, never invented numbers:
- `searchTrips` — search the trip catalogue (Nordic 17-day, Maldives picker, Georgia, Iceland, Bohol)
- `quoteTrip` — per-person / total quotes
- `buildItinerary` — day-by-day outline
- `checkAvailability` — departure status
- `saveLead` — saves a lead to `leads.jsonl` for human follow-up within 24h

## Two modes (both drive the same tools)
- **Live** (`GEMINI_API_KEY` set): Gemini (`gemini-2.5-flash`, override with `GEMINI_MODEL`)
  does the plan→tool→answer loop (max 6 steps, JSON-only contract).
- **Demo** (no key): a labelled rule-based router drives the same tools, so judges can run
  everything with zero setup and zero cost. The UI labels the mode on every reply.

## Run
```
node server.js            # http://localhost:8787  (PORT env to change)
GEMINI_API_KEY=xxx node server.js   # live mode
node test.js              # 13 assertions, no network
```

## Deploy (for the Devpost "live deployment" link — needs Leona, ~10 min)
1. Push this folder to a public GitHub repo.
2. Deploy on Render/Railway free tier as a Node service (`node server.js`, port from env).
   Configs included: `render.yaml`, `railway.json`, `Dockerfile`, `.env.example`.
   Click-by-click steps: `DEPLOY.md`.
3. Optionally set `GEMINI_API_KEY` (free-tier Gemini key) for live mode; without it the demo router runs.
4. Record the walkthrough video (script in DEMO-SCRIPT.md) and submit on Devpost.
   The video is already made: `demo-video/demo.mp4` (39 s, captioned, no voiceover —
   narration script in DEMO-VIDEO-SHOTLIST.md). Upload it to YouTube, don't re-record
   unless the UI changes.
5. Submission pack: `SUBMIT.md` (copy-paste Devpost fields + checklist).

## Dec 5 fix
The scripted question "How much is the Nordic trip for 2?" used to return the
Georgia trip ($3,300) — stopwords ("the", "for") out-scored the trip name.
Fixed in `server.js` (stopword list + name-weighted ranking), covered by 2 new
test assertions (13 total). The demo video shows the correct $19,600 quote.

## Submission checklist (Devpost)
- [ ] Public GitHub repo (push from this folder) — needs Leona/her GitHub
- [ ] Live deployment URL — needs Leona (deploy step above)
- [ ] Demo video (script ready) — needs Leona to record/upload to YouTube
- [ ] Devpost registration + submit — needs Leona's Devpost login
- Deadline: **Dec 7, 2026 00:00 EST = Dec 7 13:00 Beijing**. One winner takes the $15,000.

## AI disclosure
Code was written with AI assistance (Muse) during the sprint; the agent itself uses Gemini
at runtime in live mode. Third-party code: none (zero dependencies; Node built-ins only).
