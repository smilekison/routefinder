# RouteFinder

A modular Next.js + TypeScript flight-route comparison workspace. It is designed to compare complete journeys rather than headline airfare alone: multiple origin airports, flight offers, baggage estimates, self-transfer risk, ground legs and total-cost ranking.

> This repository is an initial product foundation. Demo routes are illustrative and must never be represented as bookable fares. Live flight inventory, baggage rules, ground fares and transit requirements must be verified with their providers before purchase.

## Run locally

1. Use Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. Run `npm install`.
4. Run `npm test`.
5. Run `npm run dev` and open http://localhost:3000.

## Environment

See `.env.example`. Keep API credentials server-side; never commit `.env.local` or provider secrets.

## Current capabilities

- Search, results, saved-routes placeholder and provider-settings pages.
- Server-side Amadeus flight-offer adapter and explicitly labelled demo data.
- Provisional checked-baggage pricing, route ranking and self-transfer risk estimation.
- Indicative ground-transfer links for selected Baltic routes.
- Unit tests for pricing, ranking and connection-risk logic.

## Known limitations

Amadeus flight offers do not reliably confirm checked-bag allowance, separate-ticket protection, transit-visa eligibility, airport-change requirements or bookability as represented. The current ground fares are indicative only. Additional commercial flight and ground inventory providers, fare-rule normalisation, persistence, rate limiting, monitoring and authoritative transit-requirements data are required before production use.
