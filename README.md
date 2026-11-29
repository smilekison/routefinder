# RouteFinder

RouteFinder is a modular Next.js + TypeScript workspace for comparing complete flight journeys rather than headline airfare alone.

## Included in this initial repository

- Overview, search, results, saved-routes placeholder and provider-settings pages.
- Validated server-side search endpoint.
- Amadeus Self-Service flight-offer adapter using server-side OAuth credentials.
- Explicitly labelled demo route scenarios when `ENABLE_DEMO_RESULTS=true`.
- Provisional checked-baggage cost estimation, route ranking and self-transfer risk helper.
- Indicative ground-transfer suggestions for selected Baltic routes.
- Unit tests for pricing, ranking and connection-risk logic.
- GitHub Actions CI for TypeScript checks, unit tests and Next.js production build.

## Run locally

1. Use Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. Run `npm install`.
4. Run `npm test`.
5. Run `npm run lint`.
6. Run `npm run dev` and open http://localhost:3000.

Without Amadeus credentials, the demo route scenarios are enabled by default in `.env.example`. They are illustrative only, not current fares, availability or bookable itineraries.

## Live flight provider

Set `AMADEUS_CLIENT_ID`, `AMADEUS_CLIENT_SECRET` and optionally `AMADEUS_BASE_URL` in the server environment. Start with the Amadeus test environment. Never expose credentials through `NEXT_PUBLIC_*` variables or commit `.env.local`.

## Important limitations

This is an initial working foundation, not a production-complete metasearch engine. The current Amadeus adapter searches the supplied origin airports directly to the destination; it does not yet discover and combine arbitrary third-country flight legs or construct independent-ticket itineraries. The baggage charge is a clearly labelled provisional estimate because the provider response does not confirm baggage allowance. Ground fares are indicative, not live inventory. Transit-visa rules are not evaluated.

Before public production use, implement additional licensed flight-inventory providers, multi-leg graph search and itinerary validation, airline-specific baggage/fare-rule lookup, ground transport inventory, authoritative transit-requirements data, persistent saved searches, authentication, rate limiting, caching, observability and booking-provider deep links.

## Security

- Provider secrets are read only on the server.
- `.env.local` and local environment files are excluded from Git.
- Do not add API credentials, tokens, or personal travel documents to issues or commits.
