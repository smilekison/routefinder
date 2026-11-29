# RouteFinder

A modular flight-discovery and route-planning workspace built with Next.js 15, React 19 and TypeScript. RouteFinder is designed around a simple idea: compare the complete journey, not only the headline airfare.

## Core product capabilities

- Multi-airport search with accessible airport autocomplete and offline suggestions.
- One-way and return flight searches with passenger, cabin, baggage, airline, stop and price preferences.
- Live provider integration through server-side adapters, with a deterministic demo provider for first-run exploration.
- One-click sample round-trip search from the overview; it uses demo data even when live API credentials are configured.
- Direct and configured-hub self-transfer discovery with transfer-window checks and separate-ticket warnings.
- Results ranking, airline/risk/duration/price filters, route insights and CSV export.
- Route detail timelines, booking-seller handoffs and transparent itemised journey-cost breakdowns.
- Locally saved journeys with search, filtering and sorting; side-by-side comparison of shortlisted routes.
- Flexible-date fare exploration and local fare-target rules.
- Connection planner for airport changes, layover duration and minimum-buffer assessment.
- Whole-trip budget planner with shared/per-person expenses, budget limits and CSV export.
- Travel preparation checklist with progress tracking across documents, bookings, connections and airport-day tasks.
- Server-side request validation, bounded JSON parsing, safe API errors and secret-safe provider configuration.

Demo prices and itineraries are illustrative only. They are not live fares, availability or bookable offers. Saved journeys, budget data, checklist progress and fare-target rules are stored in the browser and are not synced across devices.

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



## Environment variables

No environment variables are compulsory for the first run. RouteFinder starts in demo mode without API credentials.

For live flight data, configure **one** provider:

| Variable | Required when | Purpose |
|---|---|---|
| `IGNAV_API_KEY` | Using Ignav | Ignav API key. This alone enables Ignav live search. |
| `AMADEUS_CLIENT_ID` | Using Amadeus | Amadeus API client ID; must be set with the secret below. |
| `AMADEUS_CLIENT_SECRET` | Using Amadeus | Amadeus API client secret; must be set with the client ID above. |
| `IGNAV_MARKET` | Never | Optional Ignav market override. Defaults from currency (EUR=LT, GBP=GB, USD=US). |
| `AMADEUS_BASE_URL` | Never | Optional Amadeus endpoint. Defaults to the test API at `https://test.api.amadeus.com`. |
| `ROUTEFINDER_HUBS` | Never | Optional comma-separated self-transfer hub list. Defaults to `IST,DOH,DXB`. |
| `ENABLE_DEMO_RESULTS` | Never | Optional demo fallback switch. Defaults to enabled unless explicitly set to `false`. |

Do not configure both providers unless you intentionally want Ignav to take precedence: the current search service selects Ignav first, then Amadeus. Keep credentials server-side; never prefix them with `NEXT_PUBLIC_`.

## Setup

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. For demo mode, leave provider credentials blank. No further configuration is needed.
4. For live fares, either add `IGNAV_API_KEY`, or add both `AMADEUS_CLIENT_ID` and `AMADEUS_CLIENT_SECRET`.
5. Install dependencies with `npm install`.
6. Start the app with `npm run dev`.

The overview includes a one-click sample round-trip search that explicitly selects demo data even when live provider credentials are configured. Demo routes and prices are illustrative only; they are not live fares, availability or bookable offers.

For Ignav, create an account at https://ignav.com/signup. The first 1,000 successful requests are free; check the provider's current pricing before production use. Run `npm run check` to execute the type check, unit tests and production build in sequence. The GitHub Actions workflow runs on pushes and pull requests and can also be started manually from the Actions tab.

Set `ROUTEFINDER_HUBS` to control self-transfer searches. Each configured hub can use up to three one-way searches per origin (one first-leg search and up to two onward-date searches). Reduce this list to manage provider usage.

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