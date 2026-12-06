# Project Plan — Country Comparison Tool

## 1. Initial Idea
People researching travel destinations, geography, or demographic statistics often have to jump between multiple Wikipedia pages or spreadsheets to compare basic indicators such as population, land area, currencies, and spoken languages.

**Intended users:** Students, travellers, and general users who want a fast, readable way to explore country facts and compare two or three countries side by side.

**Project goals:**
- Present key country data in a clean, scannable, responsive Material UI interface.
- Normalise nested and optional fields from the REST Countries API before data reaches UI components.
- Make large numbers (population, area, population density) easy to read using locale-aware formatting.
- Allow side-by-side comparison of 2–3 countries and persistent local shortlisting of favourite countries.

**Why this idea was selected:** It fits the 24-hour scope cleanly while exercising every required React skill: URL-synced search/filtering, API normalisation, shared state with `Context` and `useReducer`, `localStorage` persistence, and controlled forms with validation.

---

## 2. Scope

### Must-Have Features
- Explore all countries with search by name and filters by region and language (synced with URL query parameters).
- Display flag, capital, region, currencies, languages, formatted population, and formatted area.
- Country detail view accessible via route parameter (`/country/:code`), including clickable border countries.
- Side-by-side comparison of 2 or 3 selected countries on a responsive layout (`/compare`), highlighting key differences.
- Local favourites shortlist persisted in `localStorage` (`/favourites`), including a controlled form with validation to attach/edit a short personal note per favourite country.
- Dedicated 404 Not Found page (`*`) with clear recovery navigation.
- Complete loading, empty, success, and error states across data-driven screens.

### Optional Features (If Time Permits)
- Light/dark theme toggle persisted in `localStorage`.
- Sort options on the Explore page (alphabetical, population, area).
- Shareable comparison URL (e.g. `/compare?codes=ROU,ITA,JPN`).

### Deliberately Out of Scope
- User authentication, accounts, or cloud sync.
- Custom backend server or database.
- Interactive world maps, charting libraries, or external APIs beyond REST Countries.
- Payments, chat, or per-screen configuration panels.

---

## 3. User Journey
1. **Discover & filter:** The user lands on `/` (Explore), searches for a country by name, or narrows the list using Region and Language filters. The URL updates so filtered views can be refreshed or shared.
2. **Inspect details:** The user clicks a country card to open `/country/:code`, reviews full normalised facts, and optionally jumps to neighbouring border countries.
3. **Select for comparison:** From either Explore or Details, the user adds 2 or 3 countries to the comparison tray (the navbar badge updates immediately; attempting to add a 4th shows clear feedback).
4. **Compare side by side:** The user opens `/compare` to inspect formatted numbers (population, area, calculated density) and metadata side by side, and can add or remove countries directly from the page.
5. **Shortlist & annotate:** The user saves favourite countries to `/favourites`, adds or edits a short validated note for each country, and sees their shortlist preserved after reloading the browser.

---

## 4. Application Structure

### Routes (5 routes)
| Route | Page Component | Responsibility |
| :--- | :--- | :--- |
| `/` | `ExplorePage` | Search, region/language filtering via URL params, responsive grid of country cards. |
| `/country/:code` | `CountryDetailPage` | Detailed normalised view for one country by `cca3` code, plus border navigation. |
| `/compare` | `ComparePage` | Side-by-side comparison of 2–3 countries with quick selector and metric comparison. |
| `/favourites` | `FavouritesPage` | Locally saved shortlist with controlled, validated personal note editing. |
| `*` | `NotFoundPage` | Helpful 404 fallback with link back to Explore. |

### Reusable Components (`src/components/`)
- `Layout` / `Navbar`: Persistent responsive header with navigation links and live counts for Compare and Favourites.
- `FilterBar`: Controlled search input, Region select, Language select, and Reset button.
- `CountryCard`: Reusable summary card displaying flag, name, capital, region, formatted population, Compare toggle, and Favourite toggle.
- `CompareTable`: Responsive side-by-side comparison matrix for 2–3 countries.
- `FavouriteNoteForm`: Controlled form with validation for saving/updating a note on a shortlisted country.
- `StateFeedback` (`LoadingGrid`, `EmptyState`, `ErrorState`): Consistent UI for loading skeletons, empty results, and retryable errors.

### Custom Hooks & Shared State
- `useCountries` (`src/hooks/useCountries.js`): Fetches, normalises, and caches country data with `AbortController` cleanup, exposing `{ countries, loading, error, refetch }`.
- `useLocalStorage` (`src/hooks/useLocalStorage.js`): Safely reads/writes JSON values in `localStorage` with fallback handling.
- `ComparisonContext` (`src/context/ComparisonContext.jsx`): Uses `useReducer` (`ADD_COUNTRY`, `REMOVE_COUNTRY`, `CLEAR_ALL`) to manage up to 3 selected country codes and user feedback messages.
- `FavouritesContext` (`src/context/FavouritesContext.jsx`): Wraps `useLocalStorage` to provide immutable add, remove, and note-update operations.

---

## 5. Data Model

### Normalised `Country` Object
Produced by `normalizeCountry(raw)` in `src/services/countriesApi.js`:
```json
{
  "code": "ROU",
  "name": "Romania",
  "officialName": "Romania",
  "flagUrl": "[https://flagcdn.com/ro.svg](https://flagcdn.com/ro.svg)",
  "flagAlt": "The flag of Romania has three equal vertical bands of cobalt blue, yellow and red.",
  "capital": "Bucharest",
  "region": "Europe",
  "languages": ["Romanian"],
  "currencies": ["Romanian leu (lei)"],
  "population": 19286123,
  "area": 238391,
  "density": 80.9,
  "borders": ["BGR", "HUN", "MDA", "SRB", "UKR"]
}
