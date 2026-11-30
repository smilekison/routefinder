# RouteFinder

A modular flight-discovery and route-planning workspace built with Next.js 15, React 19 and TypeScript. RouteFinder compares the complete journey, not only the headline airfare.

## Core capabilities

- Airport, city and country search; multi-airport one-way, return and 2–6-leg multi-city itineraries with passenger, cabin, baggage, airline, stop and price preferences.
- Live Ignav or Amadeus provider integration, plus an optional deterministic demo mode.
- Automatic geographic self-transfer discovery across 49 major connecting airports, plus bounded two-intermediate-hub route-graph exploration.
- Optional preferred hubs that expand discovery instead of restricting it.
- Full airport names, cities and countries throughout search and results, with country-wide arrival-airport selection.
- Separate-ticket connection validation, route ranking, price comparison and transparent risk warnings.
- Results workspace, journey details, seller handoffs, CSV export, saved journeys and side-by-side comparison.
- Flexible-date exploration, local fare-target rules, travel checklist, connection planner and trip budget.
- Modular feature folders, server-side provider adapters and validated API requests.

Demo itineraries and prices are illustrative only. They are not live fares, availability or bookable offers. Browser-saved journeys, budgets, checklist progress and fare rules are not cloud-synchronised.

## Project structure

- `app/` — Next.js pages and server API routes.
- `features/search/` — airport/country directory, multi-city and country search forms, autocomplete, request handling and demo launch.
- `features/directory/` — airline reference data, alliance/country filtering and the dedicated airport/airline directory workspace.
- `features/results/` — results workspace, filters, route details and exports.
- `features/calendar/`, `features/compare/`, `features/saved/`, `features/alerts/` — dedicated product workspaces.
- `features/budget/`, `features/checklist/`, `features/connections/` — trip-planning tools.
- `features/settings/`, `features/shared/` — provider status, navigation and shared UI utilities.
- `lib/engine/` — multi-city composition, bounded multi-hop route graph, geographic hub discovery, connection validation, ranking and pricing.
- `lib/providers/` — server-side flight provider adapters.
- `lib/validation/` — request schemas.
- `data/` — generated airport catalogue snapshots, kept out of browser bundles and served through paginated API routes.
- `scripts/` — repeatable data-ingestion and catalogue-validation jobs.
- `tests/` — engine, validation, HTTP and feature-module regression tests.

## Live search configuration

Copy `.env.example` to `.env.local`. For live data, configure either:

- `IGNAV_API_KEY` — Ignav API key; or
- `AMADEUS_CLIENT_ID` and `AMADEUS_CLIENT_SECRET` — both required for Amadeus.

No provider credentials are needed for demo mode. Keep all keys server-side and never expose them through `NEXT_PUBLIC_` variables.

### Automatic transfer-hub discovery

When **Discover separate-ticket hub routes** is enabled, RouteFinder no longer treats `IST,DOH,DXB` as the complete hub list. It ranks a curated global pool of 49 major connecting airports using great-circle distance and route detour, then searches up to 30 geographically relevant hubs per departure airport by default. `ROUTEFINDER_MAX_HUBS` can raise this to 49, excluding the requested origin and destination when they are in the hub catalogue.

The candidate pool includes hubs across the Middle East, South Asia, Southeast Asia, East Asia, Europe, Africa and the Americas. It can consider Istanbul, Doha, Dubai, Abu Dhabi, Muscat, Bahrain, Kuwait City, Riyadh, Jeddah, Cairo, Addis Ababa, Delhi, Mumbai, Colombo, Bangkok, Singapore, Kuala Lumpur, Hong Kong, Seoul, Tokyo, Warsaw, Vienna, Frankfurt, Munich, Amsterdam, Paris, London, Helsinki, Copenhagen, Stockholm and more.

`ROUTEFINDER_HUBS` is now an optional preferred-hub list. It adds those airports to the automatic candidate pool; it does not turn off the other candidates. `ROUTEFINDER_MAX_HUBS` controls the per-origin search breadth (default 30, maximum 49). `ROUTEFINDER_MAX_PROVIDER_CALLS` is a hard per-search budget shared by direct fares, hub legs, multi-hop legs and destination fan-out (defaults: economy 8, balanced 32, discovery 100; configurable from 1 to 200). When the budget is exhausted, RouteFinder keeps successful results and reports that some alternatives may not have been checked. More hubs mean more provider requests and potentially slower searches. The result metadata records the candidate list, hubs actually queried, hubs with first-leg matches, hubs that produced valid connections and provider failures.

The planner discovers single-hub connections for all selected departure airports and adds a bounded route-graph search with **up to two intermediate hubs** for the first selected departure airport and primary destination. The graph searches a small geographic shortlist of inter-hub edges rather than every possible airport pair, so it can still miss routes outside that shortlist. Each connection must use the same connecting airport and meet the configured time buffer; airport changes are not treated as protected transfers. The graph is not an exhaustive all-airport optimiser. Separate tickets are not protected connections: baggage collection, immigration, terminal changes, transit visas, overnight costs and seller rules must be checked before booking.

## Setup and checks

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. Run `npm install`.
4. Run `npm run dev`.
5. Run `npm run check` for type checking, unit tests and a production build.

The overview includes a one-click demo search. Demo results are never represented as live fares. Set `ENABLE_DEMO_RESULTS=true` to use illustrative sample itineraries; the default without a live provider is free external-search mode with no sample prices.

## API

- `POST /api/search` — direct fares and optional automatic hub combinations.
- `GET /api/airports?q=` — live airport autocomplete merged with the offline airport directory; falls back locally when the provider is unavailable.\n- `GET /api/airports?mode=nearby&code=KTM&radiusKm=250` — nearby scheduled-service airport alternatives with geographic distances.\n- `GET /api/airports?mode=lookup&codes=KTM,PLQ` — batched full airport identity lookup.
- `GET /api/airlines?q=&country=&alliance=` — searchable airline reference directory.\n\nRefresh the airport catalogue locally with `npm run data:airports`. The scheduled GitHub Actions workflow refreshes `data/airports.json` daily and commits it to `main` when the source changes.
- `POST /api/booking-links` — external seller links.
- `POST /api/cheapest-dates` — flexible-date search.
- `GET /api/health` — provider configuration status without exposing secrets.

## Customer-friendly itinerary planning

The search form supports:
- One-way and return trips.
- Multi-city itineraries with 2–6 independently dated flight legs.
- Origin-country selection that expands to up to five airports in the local directory.
- Destination-country selection that checks up to five airports in that country, plus manual selection of up to eight destination airport codes.
- Airport autocomplete by IATA code, airport name, city or country. Selected airports and route cards show full airport names, city and country as well as the code.

The airport directory combines a curated seed catalogue with a generated global scheduled-service catalogue. The daily sync workflow imports IATA airports from the CC0 AirportMiles dataset (built from OurAirports public-domain data and Wikidata CC0), filters out airports without scheduled passenger flights, validates unique IATA codes and stores ICAO codes and coordinates where available. The first push includes the curated seed. The sync workflow runs automatically when its pipeline is added or changed, can also be run manually from **Actions → Sync airport reference catalogue → Run workflow**, and refreshes daily. The directory UI requests 50 records per page from the server so the complete airport dataset is not downloaded into the customer browser bundle. Airport autocomplete also merges live provider results and falls back to local records when that provider is unavailable. Each selected airport can request nearby scheduled-service alternatives, ranked by geographic distance within a configurable radius, so customers can widen their departure or arrival choices without guessing airport codes. The upstream dataset is community-maintained and is not a guarantee that a particular route operates.

Multi-city legs are queried separately and combined into complete itineraries. Their prices are added together, and results are explicitly marked as separate-ticket journeys. Multi-city stays are not treated as short airport connections; customers should confirm the time between legs and any airport change themselves.

For standard one-way searches, the route graph adds a bounded two-hub search on top of direct and one-hub alternatives for the first selected departure airport and primary destination. Direct and one-hub discovery still run for all selected origin and destination airports. It searches a small geographic shortlist of inter-hub flight edges and composes only paths that meet the selected minimum transfer buffer. This is a practical, quota-conscious search rather than an exhaustive all-airport graph; it can miss routes outside the selected candidate shortlist. It does not guarantee transit eligibility, baggage transfer, protected connections or live seat availability.

## Free Google Flights comparison and low-cost search mode

Route cards include a **Compare on Google Flights** hand-off and verified official airline-homepage links when a segment carrier matches the airline reference directory. Airline links go to the airline homepage rather than a guessed prefilled booking URL. The Google Flights hand-off builds a search URL from the itinerary's airport codes, travel date(s), passenger count and currency. One-way and return searches are prefilled; multi-city hand-offs open the first leg so customers can add the remaining legs in Google Flights. It does not use a Google API key, scrape Google, or retrieve Google's live prices inside RouteFinder. Google Flights controls the external results; customers must confirm the final fare, availability, baggage and booking conditions with the airline or seller.

RouteFinder coalesces identical in-flight searches and keeps a bounded, short-lived in-process result cache (up to 150 search keys). For multi-instance deployments, set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to enable optional shared completed-result caching across instances. Shared keys are hashed and Redis calls have a short timeout; when credentials are absent or Redis is unavailable, RouteFinder falls back to the local cache. This reduces duplicate provider requests and repeated clicks without treating cached fares as checkout quotes.

**What can be free and effectively unlimited:** local airport/country directory lookups, building Google Flights search hand-offs, connection-buffer calculations and ranking when flight segments are available, and opening external comparison searches. These do not require a paid flight-data API. The airport catalogue is curated, not a complete worldwide live-airport feed.

**What cannot be promised as free and unlimited:** live fare inventory, real-time seat availability, verified prices, or booking links from airlines and travel sellers. Those require data access from the relevant providers and may be quota-limited or commercial. When no live provider is configured and `ENABLE_DEMO_RESULTS` is unset or false, RouteFinder returns no invented fares and offers a Google Flights hand-off instead. Set `ENABLE_DEMO_RESULTS=true` only when you explicitly want illustrative demo itineraries. Do not interpret a calculated route or demo itinerary as proof that a flight operates.


## Airport and airline directory

Open **Airport & airline directory** from the main navigation or visit `/directory`. The workspace provides searchable airport and airline views, country filters, airline-alliance filters, airport IATA identities, airline IATA/ICAO codes and official airline website hand-offs.

The airline list is a curated reference catalogue, not an authoritative operational registry or a complete list of every active airline. Airport data in the current bundled directory is also curated. Airport autocomplete merges live provider matches with local records and remains usable when the live airport provider is unavailable. The API endpoint `GET /api/airlines` supports `q`, `country`, `alliance` and `limit` filters.

Reference codes, names, alliances and websites can change. Confirm current operating status, route availability and codes with the airline or airport before booking.\n\nAirport data source: [AirportMiles CC0 airport dataset](https://airportmiles.com/data), built from [OurAirports public-domain data](https://ourairports.com/data/) and Wikidata CC0. The upstream provider states that the dataset includes more than 4,000 IATA airports with scheduled passenger flights; its coverage and accuracy can change between refreshes. See the [OurAirports data dictionary](https://ourairports.com/help/data-dictionary.html) for field definitions.\n

### Price quality and estimated costs

Every itinerary is labelled by data quality. A verified provider fare is shown as a **Provider fare**; when baggage, transfers or other add-ons are estimated, the card explicitly says **Provider fare + estimated costs**. Unverified provider offers are labelled as estimates. Demo itineraries are labelled as illustrative and not bookable. Route totals are planning comparisons, not checkout quotes; final prices and inclusions must be confirmed with the seller.



## Architecture and contribution boundaries

RouteFinder follows a feature-first architecture on top of the Next.js App Router. Keep route files thin: a page should compose a feature workspace and shared layout, while domain-specific UI, hooks, validation and data transforms belong in that feature's folder.

```text
app/                         Next.js routes, layouts and route handlers
  api/                       HTTP boundary; validate input before calling domain logic
  <route>/page.tsx           Thin route composition
features/
  <feature>/
    components/              Feature-specific interface
    hooks/                   Feature state and client integration
    lib/                     Feature business rules and adapters
    data/                    Static/reference content owned by feature
    types.ts                 Feature domain contracts
    index.ts                 Public feature exports
  shared/
    components/              Reusable application UI
    hooks/                   Cross-feature React hooks
    utils/                   Small dependency-light utilities
    navigation.ts            Primary navigation metadata
lib/
  engine/                    Pure route composition, ranking and connection rules
  providers/                 Server-only external provider adapters
  validation/                API request schemas
data/                        Generated reference snapshots
scripts/                     Repeatable data ingestion and maintenance
tests/                      Unit and regression coverage
```

### Engineering rules

- Keep flight-provider credentials and provider SDK calls on the server. Never use `NEXT_PUBLIC_` for secrets.
- Treat `lib/engine` as domain logic: prefer deterministic, side-effect-free functions with unit tests.
- Parse and validate external input at API boundaries with the existing Zod schemas.
- Avoid importing large airport catalogue data into client components; use the paginated API.
- Add new product areas under `features/<feature>` and expose only intentional imports from that feature's `index.ts`.
- Preserve explicit distinctions between provider fares, estimated costs, demo itineraries and external booking hand-offs.
- A feature is not complete until type checking, relevant tests and the production build pass in GitHub Actions.

### Verification

Run `npm ci` followed by `npm run check` locally. The CI workflow performs type checking, Vitest regression tests and a Next.js production build on pushes and pull requests targeting `main`.


## Day-by-day itinerary planner

Open **Trip itinerary** from the workspace navigation or visit `/itinerary`. Create a destination plan for 1–31 days, select interests, generate editable starter suggestions, add/remove activities, maintain day notes and export the plan as JSON. Plans are stored in browser localStorage and are not cloud-synchronised. Suggestions are deterministic templates, not AI-generated live recommendations or verified opening hours.

Affiliate-first outbound referrals are available for Travelpayouts, Viator and GetYourGuide after you join each programme and configure approved destination deep-link templates. See [README.itinerary.md](./README.itinerary.md) for the integration contract and environment variables. The app does not book travel, collect payments or promise commission; external partners own checkout and booking support.


## Application architecture and feature boundaries

The application uses the Next.js App Router with a feature-first architecture. Keep `app/` focused on route composition and HTTP handlers; feature-specific UI, state, domain rules and schemas belong under `features/<feature>/`. Cross-feature primitives belong under `features/shared/`, and provider/route-composition logic belongs under `lib/`.

```text
app/
  api/                      Thin HTTP handlers; validate at the boundary
  <feature>/page.tsx         Dedicated page composition
features/
  <feature>/
    components/              Feature-specific React UI
    hooks/                   Feature state and client behaviour
    lib/                     Domain rules, adapters and transforms
    data/                    Feature-owned static/reference content
    types.ts                 Public feature contracts
    index.ts                 Intentional public exports
  shared/
    components/              Navigation, page chrome and reusable UI
    hooks/                   Cross-feature React hooks
    utils/                   Stateless shared utilities
    constants.ts             Stable app-wide identifiers
lib/
  engine/                    Flight route calculations and composition
  providers/                 Server-only external data providers
  validation/                External API request contracts
  http/                      Bounded body parsing and safe response helpers
data/                        Generated airport reference snapshot
scripts/                     Repeatable ingestion and maintenance
tests/                       Unit, contract and regression coverage
```

### New architecture foundations

- `lib/http/api.ts` provides bounded streamed JSON parsing, shared Zod validation, safe error mapping and defensive JSON response headers.
- `features/shared/hooks/use-persistent-state.ts` provides a typed browser persistence hook for new user preference and draft features.
- `features/shared/components/navigation-icons.ts` is the icon registry. Navigation items should have a valid icon key and a dedicated App Router page.
- `/help` provides customer guidance for fare quality, independent-ticket risk, whole-journey comparisons and planning tools.
- The overview links directly to itinerary creation and the help workspace.

### Definition of done for new feature slices

1. Create a dedicated `features/<name>` module with typed domain contracts and focused components.
2. Add an App Router page that composes the feature module; do not grow the overview page into a feature container.
3. Put input validation at API boundaries and keep credentials/server-only integrations out of client modules.
4. Add deterministic tests for domain logic, invalid input, persistence migrations and failure states.
5. Check navigation, responsive layout, keyboard access and reduced-motion behaviour.
6. Run `npm run typecheck`, `npm test` and `npm run build` against the exact commit before calling it production-ready.
