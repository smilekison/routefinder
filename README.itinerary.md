# Itinerary planner and affiliate configuration

The planner supports editable manual plans and AI-generated day-by-day suggestions through the OpenAI Responses API. Configure OPENAI_API_KEY server-side; OPENAI_ITINERARY_MODEL defaults to gpt-6.2-sol. If the API is not configured or is unavailable, the UI clearly falls back to deterministic editable starter ideas. AI output is not live inventory and does not verify opening hours, prices, availability or transport times.

## Affiliate-first integrations

Obtain the exact tracked destination deep-link from each approved affiliate dashboard and configure it server-side. The only supported placeholder is `{destination}`, URL-encoded before insertion; existing tracking parameters are preserved.

- `TRAVELPAYOUTS_ITINERARY_URL` — approved Travelpayouts link (allowed hosts: travelpayouts.com, aviasales.com, jetradar.com, hotellook.com).
- `VIATOR_ITINERARY_URL` — approved Viator link (allowed host: viator.com).
- `GETYOURGUIDE_ITINERARY_URL` — approved GetYourGuide link (allowed host: getyourguide.com).

Example shape only; replace IDs and URL with the exact partner-generated link:
`https://www.viator.com/searchResults/all?text={destination}&pid=YOUR_PID&mcid=YOUR_MCID`

Never expose partner IDs or URLs via `NEXT_PUBLIC_` variables. API/catalogue access is separate from basic referral links and may require qualification. The app does not scrape inventory, create bookings, collect payments or guarantee commissions. Affiliate referrals should be disclosed clearly. Plans are stored in browser localStorage, not cloud-synchronised.

Provider references: https://docs.viator.com/partner-api/ and https://partner.getyourguide.support/hc/en-us/articles/13981142809501-Integrations-101.
