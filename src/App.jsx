import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import theme from './theme/theme';
import { ComparisonProvider } from './context/ComparisonContext';
import { FavouritesProvider } from './context/FavouritesContext';
import Layout from './components/Layout';
import ExplorePage from './pages/ExplorePage';
import CountryDetailPage from './pages/CountryDetailPage';
import ComparePage from './pages/ComparePage';
import FavouritesPage from './pages/FavouritesPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ComparisonProvider>
        <FavouritesProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<ExplorePage />} />
                <Route path="/country/:code" element={<CountryDetailPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/favourites" element={<FavouritesPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </FavouritesProvider>
      </ComparisonProvider>
    </ThemeProvider>
  );
}

export default App;