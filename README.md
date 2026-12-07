# Country Comparison Tool

A responsive React web application for exploring world countries, viewing detailed country profiles, comparing up to three countries side by side, and saving a local shortlist with personal notes.

## Main Features
- **Explore Countries (`/`):** Search by name or capital, filter by region, langauge, and sort countries with state synced to URL parameters.
- **Country Detail (`/country/:code`):** View flag, official name, capital, population, area, population density, languages, currencies, clickable bordering countries, and save a personal note.
- **Compare Countries (`/compare`):** Compare up to 3 countries side by side with formatted numbers and highlighted highest values for population, area, and density.
- **Favourites (`/favourites`):** Manage a local shortlist of favourite countries with editable notes persisted in `localStorage`.
- **Error & Fallback Handling:** Loading skeletons, error banners with retry, empty states, and a dedicated 404 Not Found page (`*`).

## Tech Stack
- React 19 & Vite
- React Router v7
- Material UI (MUI) & MUI Icons
- REST Countries v5 API

## Setup Instructions
1. Clone the repository and enter the project folder:
   ```bash
   git clone [https://github.com/CristIan-2205/country-comparison-tool.git](https://github.com/CristIan-2205/country-comparison-tool.git)
   cd country-comparison-tool
