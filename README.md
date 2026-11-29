# RouteFinder

RouteFinder is a modular Next.js + TypeScript workspace for comparing complete flight journeys rather than headline airfare alone.

## Included

- Overview, search, results, saved-routes placeholder and provider-settings pages.
- Validated server-side search endpoint.
- Ignav flight-fare provider adapter (self-serve free tier: 1,000 requests; no credit card required at signup).
- Optional legacy Amadeus adapter.
- Explicitly labelled demo route scenarios when no live provider key is configured.
- Provisional checked-baggage cost estimation, route ranking and self-transfer risk helper.
- Indicative ground-transfer suggestions for selected Baltic routes.
- Unit tests for pricing, ranking and connection-risk logic.
- GitHub Actions CI for TypeScript checks, unit tests and Next.js production build.

## Run locally

1. Use Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. Create a free Ignav account at https://ignav.com/ and copy your API key into `IGNAV_API_KEY` in `.env.local`.
4. Optionally set `IGNAV_MARKET` to a two-letter pricing market supported by the provider. Without an override, RouteFinder maps EUR to LT, GBP to GB and USD to US.
5. Run `npm install`.
6. Run `npm test`.
7. Run `npm run lint`.
8. Run `npm run dev` and open http://localhost:3000.

Ignav currently advertises 1,000 free requests without a credit card. The API key is issued to your account; RouteFinder cannot create or retrieve a key on your behalf. Never commit `.env.local` or expose the key through a `NEXT_PUBLIC_*` variable.

Without a provider key, demo route scenarios are enabled by default. They are illustrative only, not current fares, availability or bookable itineraries.

## Live flight provider

RouteFinder prefers Ignav when `IGNAV_API_KEY` is configured. The server calls `POST https://ignav.com/api/fares/one-way` for each requested origin and normalises the returned itinerary segments and fare into the RouteFinder model. Ignav's response price status is preserved as LIVE only when the provider marks it verified; otherwise the route is labelled ESTIMATE.

The provider's fare search is not a ticketing integration. The app currently does not fetch booking links from the separate booking-links endpoint, and it does not guarantee that baggage fees are included in the returned total. Confirm final availability, fare rules, baggage and booking conditions with the airline or seller.

The previous Amadeus adapter remains optional for legacy environments. Do not assume Amadeus Self-Service credentials are available for new projects.

## Important limitations

This is an initial working foundation, not a production-complete metasearch engine. The current Ignav adapter searches each supplied origin directly to the destination; it does not yet discover and combine arbitrary third-country flight legs or construct independent-ticket itineraries. The baggage charge is not fully validated against airline fare rules. Ground fares are indicative, not live inventory. Transit-visa rules are not evaluated.

Before public production use, implement multi-leg graph search and itinerary validation, airline-specific baggage/fare-rule lookup, booking-link retrieval, ground transport inventory, authoritative transit-requirements data, persistent saved searches, authentication, rate limiting, caching, observability and additional licensed flight-inventory providers.

## Security

- Provider secrets are read only on the server.
- `.env.local` and local environment files are excluded from Git.
- Do not add API credentials, tokens, or personal travel documents to issues or commits.
