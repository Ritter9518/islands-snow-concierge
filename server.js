// Islands & Snow Concierge — a deployable AI travel agent (Zyrelyx Global AI Hackathon, Dec 1–7 2026 sprint).
// Zero-dependency Node.js 18+. Agent loop: LLM (Gemini REST, key from env) OR rule-based
// demo router when no key is set — both drive the SAME tool set, so the demo is honest:
// DEMO MODE is labelled in the UI and in every response.
// Tools: searchTrips, quoteTrip, buildItinerary, checkAvailability, saveLead.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8787;
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

// --- Catalogue (real products from the Islands & Snow shop; prices in USD) ---
const TRIPS = [
  { id: 'nordic17', name: 'Nordic 17-Day: Switzerland–France–Iceland–Norway', days: 17, priceFrom: 9800, tags: ['aurora', 'snow', 'europe'], blurb: 'Zurich, Grindelwald, Paris, Reykjavik Golden Circle & South Coast, Tromso, Lofoten. Aurora hunting included.' },
  { id: 'maldives-picker', name: 'Maldives Island Picker (36 islands)', days: 5, priceFrom: 19.9, tags: ['island', 'beach', 'maldives'], blurb: 'Interactive picker across 36 resort islands; seaplane/speedboat transfer prices included.' },
  { id: 'georgia9', name: 'Georgia 9-Day Group Tour', days: 9, priceFrom: 1650, tags: ['mountains', 'wine', 'europe'], blurb: 'Snow mountains, wineries, hot springs and the Black Sea coast. Visa-free for Chinese passport holders.' },
  { id: 'iceland8', name: 'Iceland 8-Day Ring Road', days: 8, priceFrom: 3200, tags: ['aurora', 'island', 'europe'], blurb: 'Golden Circle, South Coast waterfalls, glacier hike and black-sand beaches.' },
  { id: 'bohol5', name: 'Bohol 5-Day Island Escape', days: 5, priceFrom: 750, tags: ['island', 'beach', 'diving'], blurb: 'Chocolate Hills, Panglao beaches and reef diving. Best Dec–May.' },
];

// Stopwords pollute keyword ranking ("the"/"for" matched the wrong trip). They carry no trip signal.
const STOPWORDS = new Set(['a', 'an', 'the', 'is', 'are', 'was', 'were', 'how', 'much', 'many', 'for', 'with', 'and', 'or', 'of', 'to', 'in', 'on', 'me', 'show', 'please', 'can', 'you', 'your', 'what', 'price', 'cost', 'quote', 'available', 'february', 'january', 'march', 'april', 'june', 'july', 'august', 'september', 'october', 'november', 'december']);

// --- Tools (pure functions; every tool call is logged to the trace) ---
const tools = {
  searchTrips({ query = '' }) {
    const words = String(query).toLowerCase().split(/[^a-z]+/).filter(w => w.length > 2 && !STOPWORDS.has(w));
    const hits = TRIPS.filter(t => {
      if (!words.length) return true;
      const hay = (t.name + ' ' + t.tags.join(' ') + ' ' + t.blurb).toLowerCase();
      return words.some(w => hay.includes(w));
    }).map(t => {
      const name = t.name.toLowerCase();
      const rest = (t.tags.join(' ') + ' ' + t.blurb).toLowerCase();
      // Name word match beats name substring beats tags/blurb — so "Nordic trip"
      // ranks the Nordic trip first and "Iceland Ring Road" ranks Iceland first.
      let score = 0;
      for (const w of words) {
        if (new RegExp(`\\b${w}\\b`).test(name)) score += 3;
        else if (name.includes(w)) score += 2;
        else if (rest.includes(w)) score += 1;
      }
      return { t, score };
    }).sort((a, b) => b.score - a.score).map(x => x.t);
    return { trips: hits.map(t => ({ id: t.id, name: t.name, days: t.days, priceFrom: t.priceFrom, blurb: t.blurb })) };
  },
  quoteTrip({ tripId, travellers = 2 }) {
    const t = TRIPS.find(x => x.id === tripId);
    if (!t) return { error: `unknown tripId ${tripId}; call searchTrips first` };
    const n = Math.max(1, Math.min(12, Number(travellers) || 2));
    return { trip: t.name, travellers: n, perPerson: t.priceFrom, total: t.priceFrom * n, currency: 'USD', note: 'Indicative quote; flights & hotels confirmed at booking.' };
  },
  buildItinerary({ tripId, startDate = '' }) {
    const t = TRIPS.find(x => x.id === tripId);
    if (!t) return { error: `unknown tripId ${tripId}; call searchTrips first` };
    const days = [];
    for (let d = 1; d <= Math.min(t.days, 7); d++) days.push({ day: d, plan: `Day ${d} of ${t.name} — see full ${t.days}-day plan after booking.` });
    return { trip: t.name, startDate: startDate || 'flexible', days, note: `Showing first ${days.length} of ${t.days} days.` };
  },
  checkAvailability({ tripId, month = '' }) {
    const t = TRIPS.find(x => x.id === tripId);
    if (!t) return { error: `unknown tripId ${tripId}` };
    return { trip: t.name, month: month || 'next 3 months', status: 'available', note: 'Group departures run monthly; private departures on request.' };
  },
  saveLead({ name = '', contact = '', interest = '' }) {
    if (!contact) return { error: 'need a contact (email or WeChat) to save a lead' };
    const line = JSON.stringify({ ts: new Date().toISOString(), name, contact, interest }) + '\n';
    fs.appendFileSync(path.join(__dirname, 'leads.jsonl'), line);
    return { saved: true, message: 'Lead saved. A human concierge replies within 24h.' };
  },
};
const TOOL_DEFS = [
  { name: 'searchTrips', args: '{query: string}', desc: 'Search the trip catalogue by keyword/theme.' },
  { name: 'quoteTrip', args: '{tripId: string, travellers: number}', desc: 'Price quote for a trip.' },
  { name: 'buildItinerary', args: '{tripId: string, startDate?: string}', desc: 'Day-by-day outline for a trip.' },
  { name: 'checkAvailability', args: '{tripId: string, month?: string}', desc: 'Check departures for a month.' },
  { name: 'saveLead', args: '{name?: string, contact: string, interest?: string}', desc: 'Save a lead for human follow-up.' },
];

// --- LLM client (Gemini REST, no SDK) ---
async function geminiChat(messages) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`;
  const res = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })) }),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
}

const SYSTEM = `You are the Islands & Snow travel concierge, an AI agent. Answer ONLY in this JSON shape, no other text:
{"tool":"<toolName>","args":{...}} to call a tool, or {"answer":"<final reply in the user's language>"} when done.
Available tools: ${TOOL_DEFS.map(t => `${t.name}${t.args} — ${t.desc}`).join(' | ')}
Rules: never invent prices or dates — always call searchTrips/quoteTrip/checkAvailability first. If the user wants a human, call saveLead (ask for contact first). Keep answers short and concrete.`;

// --- Rule-based demo router (no key): same tools, keyword routing, labelled DEMO MODE ---
function demoRouter(userText) {
  const q = userText.toLowerCase();
  const trace = [];
  let reply;
  if (/price|quote|cost|how much|多少钱|报价|价格/.test(q)) {
    const hits = tools.searchTrips({ query: userText }).trips; trace.push({ tool: 'searchTrips', result: hits });
    const t = hits[0];
    if (!t) return { answer: 'I could not match that to a trip — try "aurora", "island" or "Georgia".', trace, mode: 'demo' };
    const quote = tools.quoteTrip({ tripId: t.id, travellers: 2 }); trace.push({ tool: 'quoteTrip', result: quote });
    reply = `${t.name}: $${quote.perPerson}/person, $${quote.total} for 2 travellers. ${t.blurb}`;
  } else if (/itinerary|plan|行程|攻略/.test(q)) {
    const hits = tools.searchTrips({ query: userText }).trips; trace.push({ tool: 'searchTrips', result: hits });
    const t = hits[0];
    if (!t) return { answer: 'Tell me which trip — e.g. "Nordic itinerary".', trace, mode: 'demo' };
    const it = tools.buildItinerary({ tripId: t.id }); trace.push({ tool: 'buildItinerary', result: it });
    reply = `${it.trip} (${it.days.length} days shown): ` + it.days.map(d => `Day ${d.day}`).join(', ') + '. Full plan sent after booking.';
  } else if (/availab|when|date|出发|时间/.test(q)) {
    const hits = tools.searchTrips({ query: userText }).trips; trace.push({ tool: 'searchTrips', result: hits });
    const t = hits[0] || TRIPS[0];
    const av = tools.checkAvailability({ tripId: t.id }); trace.push({ tool: 'checkAvailability', result: av });
    reply = `${t.name}: ${av.status} — ${av.note}`;
  } else {
    const hits = tools.searchTrips({ query: userText }).trips; trace.push({ tool: 'searchTrips', result: hits });
    reply = hits.length
      ? 'Here is what matches: ' + hits.map(t => `${t.name} ($${t.priceFrom}/person, ${t.days} days)`).join(' | ') + '. Ask me for a price, an itinerary, or availability.'
      : 'I help with aurora trips, island escapes and group tours. Try "aurora trip", "Maldives", or "Georgia".';
  }
  return { answer: reply, trace, mode: 'demo' };
}

// --- Agent loop ---
async function runAgent(userText) {
  const trace = [];
  if (!GEMINI_KEY) {
    const r = demoRouter(userText);
    return { ...r, trace: r.trace };
  }
  const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: userText }];
  for (let step = 0; step < 6; step++) {
    let out;
    try { out = await geminiChat(messages); } catch (e) { return { answer: `LLM error: ${e.message}. Try again or run without a key for demo mode.`, trace, mode: 'live-error' }; }
    let parsed;
    try { parsed = JSON.parse(out.match(/\{[\s\S]*\}/)?.[0] || ''); } catch { parsed = { answer: out }; }
    messages.push({ role: 'assistant', content: out });
    if (parsed.answer) return { answer: parsed.answer, trace, mode: 'live' };
    const fn = tools[parsed.tool];
    if (!fn) return { answer: 'I hit an unknown tool — please rephrase.', trace, mode: 'live-error' };
    const result = fn(parsed.args || {});
    trace.push({ tool: parsed.tool, args: parsed.args || {}, result });
    messages.push({ role: 'user', content: `Tool ${parsed.tool} returned: ${JSON.stringify(result)}. Continue with JSON only.` });
  }
  return { answer: 'I ran out of steps — please ask something smaller.', trace, mode: 'live' };
}

// --- HTTP server: /api/chat + static frontend ---
const PUBLIC = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST' && url.pathname === '/api/chat') {
    let body = '';
    req.on('data', c => (body += c));
    req.on('end', async () => {
      try {
        const { message } = JSON.parse(body || '{}');
        if (!message || typeof message !== 'string') throw new Error('message (string) required');
        const r = await runAgent(message);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ...r, llm: GEMINI_KEY ? GEMINI_MODEL : 'demo-router (no key)' }));
      } catch (e) { res.writeHead(400, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: e.message })); }
    });
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/trips') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(TRIPS));
    return;
  }
  const file = path.join(PUBLIC, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

if (require.main === module) server.listen(PORT, () => console.log(`concierge listening on http://localhost:${PORT} (mode: ${GEMINI_KEY ? 'live ' + GEMINI_MODEL : 'demo-router'})`));
module.exports = { runAgent, tools, TRIPS };
