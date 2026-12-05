// Deterministic tests for the Zyrelyx agent (no network, no key needed — exercises demo router + tools).
const assert = require('assert');
const { runAgent, tools } = require('./server');

(async () => {
  // tools
  assert.strictEqual(tools.searchTrips({ query: 'aurora' }).trips.length, 2, 'aurora search');
  assert.strictEqual(tools.searchTrips({ query: 'zzz-no-match' }).trips.length, 0);
  const q = tools.quoteTrip({ tripId: 'nordic17', travellers: 2 });
  assert.strictEqual(q.total, 19600, 'quote total = 9800 x 2');
  assert.ok(tools.quoteTrip({ tripId: 'nope' }).error, 'unknown trip errors');
  assert.strictEqual(tools.buildItinerary({ tripId: 'georgia9' }).days.length, 7, 'itinerary caps at 7 shown days');
  assert.strictEqual(tools.checkAvailability({ tripId: 'bohol5' }).status, 'available');
  assert.ok(tools.saveLead({ contact: 'test@example.com', interest: 'nordic' }).saved, 'lead saves');
  // agent loop (demo mode, no GEMINI_API_KEY)
  const a = await runAgent('How much is the Maldives picker for 2 people?');
  assert.strictEqual(a.mode, 'demo');
  assert.ok(a.answer.includes('Maldives'), 'demo answer names trip');
  assert.ok(a.trace.some(t => t.tool === 'quoteTrip'), 'demo trace used quoteTrip');
  const b = await runAgent('Georgia itinerary');
  assert.ok(b.trace.some(t => t.tool === 'buildItinerary'), 'itinerary trace');
  const c = await runAgent('hello, what can you do?');
  assert.ok(c.answer.length > 20, 'greeting answers');
  // ranking: scripted demo questions must resolve to the trip they name (Dec 5 fix —
  // stopwords "the"/"for" previously ranked Georgia above Nordic for the Nordic quote)
  assert.strictEqual(tools.searchTrips({ query: 'How much is the Nordic trip for 2?' }).trips[0].id, 'nordic17', 'nordic quote ranks nordic first');
  assert.strictEqual(tools.searchTrips({ query: 'Is the Iceland Ring Road trip available in February?' }).trips[0].id, 'iceland8', 'iceland availability ranks iceland first');
  console.log('ALL TESTS PASSED (13 assertions)');
})().catch(e => { console.error('TEST FAILED:', e.message); process.exit(1); });
