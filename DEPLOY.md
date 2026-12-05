# Deploy — Islands & Snow Concierge (Zyrelyx)
Target: a public URL for the Devpost "live deployment" link. ~10 minutes, free tier, no paid plan.
Pick ONE option (Render is the default — it reads `render.yaml` automatically).

## Before you start (needs Leona)
- A GitHub account, and this folder pushed to a **public** repo (see SUBMIT.md step 1).
- A Render account (free, sign up with GitHub) OR a Railway account (free trial credit, no card for hobby deploy).
- Optional: a free Gemini API key (Google AI Studio) for live mode. Not required — without it the app runs the labelled demo router and every feature still works.

## Option A — Render (recommended)
1. Go to https://dashboard.render.com → **New +** → **Blueprint** → connect the GitHub repo.
2. Render detects `render.yaml` and shows one web service: `islands-snow-concierge`, plan **Free**, build `npm install --omit=dev`, start `node server.js`.
3. Click **Apply**. Wait for the build (about 1–2 min) until status is **Live**.
4. (Optional, live mode) Click the service → **Environment** → **Add Environment Variable**: key `GEMINI_API_KEY`, value your Gemini key → **Save Changes** (service restarts).
5. Open the service URL (looks like `https://islands-snow-concierge.onrender.com`). You should see the chat page.
6. Verify: open `<your-url>/api/trips` in a browser — it must return the 5-trip JSON catalogue. Click the "Maldives price" chip in the chat — it must answer with a price and show `[tools used: searchTrips → quoteTrip]`.
7. Copy the service URL into the Devpost submission (see SUBMIT.md).
- Note: Render free tier sleeps after inactivity; the first load after sleep takes ~30–60 s. That is normal — judges hitting a cold link should wait for it to wake.

## Option B — Railway
1. Go to https://railway.app → **New Project** → **Deploy from GitHub repo** → pick the repo.
2. Railway detects `railway.json` (Nixpacks, start `node server.js`, health check `/api/trips`).
3. Click the service → **Settings** → **Networking** → **Generate Domain** to get a public URL.
4. (Optional, live mode) **Variables** tab → add `GEMINI_API_KEY` = your key.
5. Verify exactly as in Option A step 6, using the Railway domain.

## Option C — Docker (any host)
```
docker build -t concierge .
docker run -p 8787:8787 -e GEMINI_API_KEY=xxx concierge   # omit -e to run demo mode
```

## Environment variables (complete list)
| Variable | Required? | Default | What it does |
|---|---|---|---|
| `PORT` | No (host sets it) | `8787` | Port the server listens on. Render/Railway inject their own. |
| `GEMINI_API_KEY` | No | (blank = demo mode) | Enables live Gemini mode. Blank = labelled rule-based demo router, same tools, $0. |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model for live mode. |
| `NODE_VERSION` | No | `20` | Set by `render.yaml` so the build uses Node 20. |

## Local check before deploying (already verified Dec 5, 2026)
```
node test.js   # expect: ALL TESTS PASSED (11 assertions)
node server.js # open http://localhost:8787, click the chips, check tool traces
```
