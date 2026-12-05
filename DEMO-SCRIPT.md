# Demo video script — Zyrelyx (target 2–3 min, record screen + voiceover in English)
0:00–0:15 "This is the Islands & Snow Concierge — an AI travel agent that quotes real trips
  with tools, never invented prices." Show the chat page.
0:15–0:50 Ask: "Show me an aurora trip" → point at the tool trace (searchTrips).
  Ask: "How much is the Nordic trip for 2?" → quoteTrip: $9,800/person, $19,600 total.
0:50–1:20 Ask: "Georgia itinerary" → buildItinerary day outline.
  Ask: "Is the Iceland Ring Road trip available in February?" → checkAvailability.
  (Say "Ring Road": the bare word "Iceland" also appears inside the Nordic trip name,
  so the full name is what ranks Iceland first — verified in test.js.)
1:20–1:50 Architecture (one slide or terminal): Node server, 5 tools, Gemini loop with
  max 6 steps; demo router fallback when no key — same tools, labelled DEMO MODE.
1:50–2:10 `node test.js` → "ALL TESTS PASSED (11 assertions)". `curl /api/trips` shows catalogue.
2:10–end Who it is for: Chinese travellers booking overseas deep travel; next step: WeChat
  handoff + real booking API. End card: repo link + live URL.
