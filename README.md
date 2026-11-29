# RouteFinder

A modular flight-discovery and route-comparison workspace built with Next.js 15, React 19 and TypeScript.

## Features delivered in this batch (50+)
1. Multi-origin airport search. 2. Destination airport autocomplete. 3. Debounced airport lookup. 4. Server-side API-key proxy. 5. One-way fare search. 6. Round-trip fare search. 7. Adult passenger selection. 8. Checked-bag preference. 9. Carry-on preference. 10. Cabin selection. 11. Maximum stops. 12. Maximum price. 13. Airline include filters. 14. Airline exclude filters. 15. Local pricing market. 16. Provider response normalisation. 17. Fare verification status. 18. Provider observation timestamps. 19. Result freshness labels. 20. Direct itinerary ranking. 21. Configurable hub search. 22. Separate-ticket route composition. 23. Four-hour minimum same-airport transfer. 24. Airport-change rejection. 25. Transfer risk classification. 26. Separate-ticket warnings. 27. Combined fare ranking. 28. Duration-aware ranking. 29. Risk-aware ranking. 30. Price filter. 31. Duration filter. 32. Risk filter. 33. Self-transfer filter. 34. Flight segment timeline. 35. Airline and flight-number display. 36. Currency formatting. 37. Duration formatting. 38. On-demand booking-link lookup. 39. Airline and OTA seller links. 40. Seller price display. 41. Booking-link specificity disclosure. 42. Seller URL normalisation. 43. Multi-seller links for separate-ticket itineraries. 44. Save routes locally. 45. Remove saved routes. 46. Side-by-side saved route comparison. 47. Local fare-alert rules. 48. Cheapest-date API endpoint. 49. Interactive cheapest-date calendar. 50. Airport lookup endpoint. 51. Booking-links endpoint. 52. API health endpoint. 53. Zod validation. 54. Request-size guard. 55. No-store live search responses. 56. Server-only provider credentials. 57. Airline result filter. 58. CSV export of filtered results. 59. User-configurable minimum self-transfer buffer. 60. Same-day and next-day onward flight discovery.

## Project structure

The codebase is organised by product capability rather than concentrating behaviour in page components:

- `app/` — Next.js routes, layouts and server API endpoints.
- `features/search/` — search contracts, input normalisation, request client, form state, keyboard-accessible autocomplete, offline airport suggestions and a one-click explicit demo-search launcher.
- `features/calendar/` — flexible-date request client, strict date-window validation, search form and fare-date results.
- `features/compare/` — saved-route comparison state, comparison cards and empty state.
- `features/checklist/` — a locally persisted journey-readiness checklist with typed categories and progress tracking.
- `features/budget/` — trip expense planning, group and per-person calculations, budget limits, safe local persistence and spreadsheet-ready CSV export.
- `features/connections/` — a connection-window assessment tool for independent-ticket transfers and airport changes.
- `features/results/` — route filters, metrics, CSV export and a dedicated results workspace; the Next.js page remains a composition layer.
- `features/saved/` — browser-persisted itinerary shortlist with search, filtering and cost/risk/duration sorting.
- `features/alerts/` — validated local fare-target rules and a dedicated alerts workspace.
- `features/settings/` — provider readiness and configuration guidance.
- `features/shared/` — navigation, constants, accessible UI primitives, hooks and utilities.
- `lib/engine/` and `lib/providers/` — domain algorithms and provider adapters.

Feature modules own their domain logic and UI. Pages compose these modules and should remain orchestration layers, not large collections of business logic. The former root-level shell, search form, airport autocomplete and route card have been moved into their owning feature folders.

```text
app/
  api/
    airports/
    booking-links/
    cheapest-dates/
    health/
    search/
  alerts/
  budget/
  calendar/
  checklist/
  compare/
  connections/
  results/
  saved/
  search/
  settings/
features/
  alerts/
    components/
    lib/
    types.ts
  budget/
    components/
    lib/
    types.ts
  calendar/
    components/
    hooks/
    lib/
    types.ts
  checklist/
    components/
    lib/
    types.ts
  compare/
    components/
    hooks/
  connections/
    components/
    lib/
    types.ts
  results/
    components/
    lib/
    types.ts
  saved/
    components/
    lib/
  search/
    components/
    hooks/
    lib/
    types.ts
  settings/
    components/
    lib/
  shared/
    components/
    hooks/
    utils/
    constants.ts
    navigation.ts
    types.ts
lib/
  engine/
  http/
  providers/
  validation/
tests/
```



## Setup
Node.js 20.9+. Copy .env.example to .env.local. The application starts in demo mode without credentials so you can try the complete search and comparison workflow immediately. The overview also includes a one-click sample round-trip search that explicitly selects demo data even when live provider credentials are configured. Demo routes and prices are illustrative only. For live fares, create an Ignav account at https://ignav.com/signup and add IGNAV_API_KEY to the server environment. The first 1,000 successful requests are free; published pricing after that is $2 per 1,000 successful requests. Run `npm install`, then `npm run dev` to start the app. Run `npm run check` to execute the type check, unit tests and production build in sequence. The GitHub Actions workflow runs on pushes and pull requests and can also be started manually from the Actions tab.

Set ROUTEFINDER_HUBS to control self-transfer searches. Each configured hub can use up to three one-way searches per origin (one first-leg search and up to two onward-date searches). Reduce this list to manage free-tier usage.

## API
- POST /api/search — direct fares and optional hub combinations.
- GET /api/airports?q= — airport autocomplete.
- POST /api/booking-links — seller links for a selected itinerary.
- POST /api/cheapest-dates — compare a 1–31 day date window.
- GET /api/health — provider configuration status without exposing secrets.

## Important limitations
The self-transfer composer searches a configured hub list, then searches onward flights on the arrival date and the following date. It combines results only when arrival and onward departure use the same airport, have at least four hours between them and no more than 36 hours between flights. Long overnight layovers receive an elevated risk label. It is not an exhaustive global graph. Each hub can require up to three provider calls (first leg plus up to two onward-date searches). Baggage, transit-visa eligibility, terminal changes and immigration permissions are not fully validated. Booking links are external handoffs, not ticket issuance. Fare freshness does not guarantee availability. Saved routes and alert rules are browser-local. Alert rules do not poll in the background or send email. Ground fares remain indicative. No authentication, cloud sync, payment processing or ticketing is included.

## Security
Provider requests run server-side. Never commit .env.local or expose credentials using NEXT_PUBLIC variables. Rotate exposed API keys.