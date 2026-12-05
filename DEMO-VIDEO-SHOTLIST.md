# Demo video shot list — Zyrelyx (final video: demo-video/demo.mp4, 39 s, 1280×800)
Real screencast recorded Dec 5, 2026 in Chromium against the live local server
(`node server.js`, demo mode — no key). Captions are burned into the video; there
is **no voiceover** (no text-to-speech engine was available in this sandbox).
The narration below is timed to the video if Leona wants to record a voiceover
in one take over it — optional, the captioned video is submittable as-is.

## Structure
| Video time | Segment | On screen |
|---|---|---|
| 0:00–0:04 | Title card | "Islands & Snow Concierge — An AI travel agent that quotes real trips with tools, never invented prices." |
| 0:04–0:07 | Landing | Chat page, greeting message, mode badge "demo · llm: demo-router (no key)" |
| 0:07–0:10 | Aurora search | Click "Aurora trip" → Nordic 17-day ($9,800) + Iceland Ring Road ($3,200). Trace: searchTrips |
| 0:10–0:13 | Price | Click "Maldives price" → $19.90/person, $39.80 for 2. Trace: searchTrips → quoteTrip |
| 0:13–0:16 | Itinerary | Click "Georgia itinerary" → 7 days shown. Trace: searchTrips → buildItinerary |
| 0:16–0:19 | Availability | Click "Iceland availability" → "available — group departures run monthly". Trace: searchTrips → checkAvailability |
| 0:19–0:24 | Headline quote (typed live) | Type "How much is the Nordic trip for 2?" → $9,800/person, $19,600 total |
| 0:24–0:27 | Scroll to bottom | Full conversation visible |
| 0:27–0:35 | Architecture card | 5 tools · Gemini live loop (max 6 steps) · labelled demo router ($0, no key) · tests 13/13 · Render/Railway free tier |
| 0:35–0:39 | End card | Repo + live demo URL placeholders — fill after deploy |

## Narration script (optional voiceover — read at these times)
- 0:00 "This is the Islands and Snow Concierge — an AI travel agent that quotes real trips with tools, and never invents prices."
- 0:04 "Ask for an aurora trip, and the agent calls searchTrips."
- 0:10 "Ask a price — quoteTrip: the Maldives picker, 39 dollars 80 for two."
- 0:13 "Ask for an itinerary — buildItinerary outlines the Georgia trip."
- 0:16 "Ask about availability — checkAvailability confirms Iceland in February."
- 0:19 "And the headline quote, typed live: the Nordic 17-day trip for two — 9,800 dollars each, 19,600 total."
- 0:27 "Five tools, one agent. Live mode runs on Gemini; demo mode runs the same tools with no key and no cost, and every price comes from the catalogue, not the model."
- 0:35 "Islands and Snow Concierge — built for the Zyrelyx Global AI Hackathon."

## Re-record (if the UI changes)
```
# 1. start the server:  cd zyrelyx-agent && PORT=8787 node server.js
# 2. record:            cd /tmp/vidtools && node record-zyrelyx.js
# 3. rebuild the video with the ffmpeg command in the task handoff
#    (title 4s + screencast with zy-captions.srt + architecture 8s + end 4s)
```
Recording script: `/tmp/vidtools/record-zyrelyx.js` (Playwright + system Chromium).
Card images: `/tmp/vidtools/cards/zy-*.png`. Captions: `demo-video/captions.srt`.
