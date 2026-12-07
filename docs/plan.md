# Project Plan — Country Comparison Tool

## Initial Idea
Finding and comparing basic facts across multiple countries usually requires switching between several browser tabs and manually converting large numbers into comparable figures. The Country Comparison Tool solves this by providing a focused, responsive web app where students, travellers, and curious users can browse countries, inspect detailed profiles, compare up to three countries side by side, and save a personal shortlist with notes.

## Scope
**Must-have features**
- Explore all countries with search, region filtering, sorting, and URL-synced filters.
- Country detail view with flag, capital, population, area, density, languages, currencies, and clickable bordering countries.
- Side-by-side comparison of up to 3 countries with formatted numbers and highlighted highest values.
- Local shortlist of favourite countries with editable personal notes persisted in `localStorage`.
- Dedicated 404 Not Found page and responsive Material UI layout.

**Optional features**
- `sessionStorage` caching for API responses to reduce repeated network requests.
- Quick-add dropdown directly on the Compare page.

**Deliberately left out**
- User authentication, backend database, payments, chat, or interactive map tiles, to stay within scope.

## User Journey
1. Open **Explore** (`/`), search by country name or capital, filter by region, and sort results.
2. Click a country card to open **Country Detail** (`/country/:code`), inspect key metrics, add a personal note, or jump to a bordering country.
3. Select up to 3 countries for comparison from Explore, Detail, or Favourites, then open **Compare** (`/compare`) to inspect them side by side.
4. Open **Favourites** (`/favourites`) to review saved countries, edit notes, or remove items.

## Application Structure
**Routes**
- `/` — `ExplorePage`: country grid, search/filter/sort controls synced with URL query parameters.
- `/country/:code` — `CountryDetailPage`: full country breakdown, borders navigation, personal note editor.
- `/compare` — `ComparePage`: responsive side-by-side table for up to 3 countries.
- `/favourites` — `FavouritesPage`: saved shortlist with inline note editing.
- `*` — `NotFoundPage`: friendly 404 screen with navigation back to Explore and Compare.

**Reusable Components & Shared State**
- Reusable UI components in `src/components/` (layout/navbar, `CountryCard`, reusable feedback states).
- Custom hooks in `src/hooks/` (`useCountries` for fetching/caching/abort handling).
- Shared state in `src/context/`:
  - `ComparisonContext` (tracks up to 3 selected country codes, prevents duplicates, persisted in `localStorage`).
  - `FavouritesContext` (stores favourite codes and personal notes in `localStorage`).

## Data Model
**Normalized Country**
- `code` (string, ISO Alpha-3, e.g. `"ROU"`)
- `name`, `officialName`, `capital`, `region` (strings)
- `flagUrl`, `flagAlt` (strings)
- `languages`, `currencies`, `borders` (string arrays)
- `population`, `area` (numbers; `area` in km²)
- `density` (number or `null`, computed as `population / area`)

**Favourite Entry (`localStorage`)**
- `{ code: string, note: string }`

**Validation Rules**
- Maximum of 3 countries allowed in comparison; duplicate codes are ignored.
- Missing/optional API fields fall back to safe defaults (`"N/A"`, `0`, `[]`) before reaching presentation components.

## Data Source
- **Public API:** REST Countries v5, accessed via a Vite dev server proxy (`/api/countries` -> `https://api.restcountries.com/countries`) using Bearer token authentication from `VITE_RESTCOUNTRIES_API_KEY`.
- **Caching & Persistence:** API results are paginated, normalized once in `src/services/countriesApi.js`, and cached in `sessionStorage`. User-created favourites, notes, and comparison selections are stored in `localStorage`.
- **Edge States:** Skeleton loaders while fetching, error alerts with a Retry button on failure, and empty-state cards when no countries match filters or lists are empty.

## Interface Plan
- Responsive Material UI grid layouts (1 column on mobile, 2 on tablet, 3+ on desktop).
- Coherent MUI theme with clear typography hierarchy, outlined cards, chips for regions/borders, and horizontally scrollable comparison table on small screens.

## Accessibility Plan
- Semantic HTML landmarks (`header`, `main`, `section`) and clear heading hierarchy (`h1` per page).
- Accessible labels on all form inputs, dropdowns, and icon buttons (`aria-label`).
- Descriptive `alt` text for every flag image and keyboard-accessible navigation links and buttons.

## Testing Plan
- Verify search, region filter, sorting, and URL parameter persistence on refresh.
- Verify navigating to `/country/:code`, clicking bordering countries, and handling invalid country codes.
- Verify adding up to 3 countries to Compare, blocking a 4th, removing one, and clearing all.
- Verify adding/removing favourites and persisting edited notes across page reloads.
- Verify 404 handling on unknown routes and clean production build (`npm run build`).

## Task Breakdown
1. Vite + React + Material UI + React Router setup and API proxy configuration.
2. API service normalization (`countriesApi.js`), `formatters.js`, and `useCountries` hook.
3. Global contexts (`ComparisonContext`, `FavouritesContext`) with `localStorage` persistence.
4. `ExplorePage` and reusable `CountryCard` component.
5. `CountryDetailPage`, `ComparePage`, `FavouritesPage`, and `NotFoundPage`.
6. Responsive checks, linting, documentation, and final build verification.

## Changes During Development
- **REST Countries v5 nested `area` field:** Initially, country areas displayed as `0 km²` because v5 returns `area` as an object (`{ kilometers, miles }`) rather than a plain number. Updated `extractAreaFromObject` in `src/services/countriesApi.js` to prioritize `area.kilometers` and bumped the `sessionStorage` cache key.
- **Vite API proxy:** Added a proxy in `vite.config.js` (`/api/countries`) to route requests cleanly to REST Countries v5 during development.
- **MUI icon import fix:** Replaced `@mui/icons-material/DeleteOutline` with `@mui/icons-material/Delete` in `ComparePage.jsx` to match the installed `@mui/icons-material` package.

## Completion Evidence
- Desktop view: ![Desktop screenshot](./screenshots/desktop.png)
- Mobile view: ![Mobile screenshot](./screenshots/mobile.png)

**Plan vs. Final Result:** All planned routes, data normalization logic, comparison table, favourites with persistent notes, and responsive layouts were implemented as designed. Adding `sessionStorage` caching and adapting the normalizer for REST Countries v5 nested fields improved reliability without adding extra dependencies.