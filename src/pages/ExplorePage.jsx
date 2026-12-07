import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Skeleton,
  Typography,
} from '@mui/material';
import TextField from '@mui/material/TextField';
import { useCountries } from '../hooks/useCountries';
import CountryCard from '../components/CountryCard';

const ITEMS_PER_PAGE = 24;

function ExplorePage() {
  const { countries, loading, error, refetch } = useCountries();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const region = searchParams.get('region') || 'all';
  const language = searchParams.get('language') || 'all';
  const sort = searchParams.get('sort') || 'name-asc';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);

    if (!value || value === 'all' || (key === 'sort' && value === 'name-asc')) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }

    if (key !== 'page') {
      next.delete('page');
    }

    setSearchParams(next, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const regions = useMemo(() => {
    const unique = new Set(countries.map((c) => c.region).filter(Boolean));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [countries]);

  const languages = useMemo(() => {
    const unique = new Set();
    countries.forEach((country) => {
      (country.languages || []).forEach((lang) => unique.add(lang));
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [countries]);

  const safeRegion = region === 'all' || regions.includes(region) ? region : 'all';
  const safeLanguage =
    language === 'all' || languages.includes(language) ? language : 'all';

  const filteredCountries = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = countries.filter((country) => {
      const matchesRegion = region === 'all' || country.region === region;
      if (!matchesRegion) return false;

      const matchesLanguage =
        language === 'all' || (country.languages || []).includes(language);
      if (!matchesLanguage) return false;

      if (!normalizedQuery) return true;

      return (
        country.name.toLowerCase().includes(normalizedQuery) ||
        country.capital.toLowerCase().includes(normalizedQuery) ||
        country.code.toLowerCase().includes(normalizedQuery) ||
        (country.languages || []).some((lang) =>
          lang.toLowerCase().includes(normalizedQuery)
        )
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'pop-desc':
          return b.population - a.population;
        case 'pop-asc':
          return a.population - b.population;
        case 'area-desc':
          return b.area - a.area;
        case 'area-asc':
          return a.area - b.area;
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [countries, query, region, language, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredCountries.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);

  const paginatedCountries = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredCountries.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCountries, safePage]);

  const hasActiveFilters =
    query.trim() !== '' ||
    region !== 'all' ||
    language !== 'all' ||
    sort !== 'name-asc';

  return (
    <Box component="section">
      <Typography variant="h4" component="h1" gutterBottom>
        Explore Countries
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Search, filter, and select up to 3 countries to compare side by side.
      </Typography>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          mb: 3,
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: '1fr 1fr',
            md: '2fr 1fr 1fr 1fr auto',
          },
          gap: 2,
          alignItems: 'center',
        }}
      >
        <TextField
          label="Search country, capital, or language"
          placeholder="e.g. Romania, Tokyo, Spanish..."
          type="search"
          size="small"
          value={query}
          onChange={(e) => updateParam('q', e.target.value)}
        />

        <FormControl size="small">
          <InputLabel id="region-filter-label">Region</InputLabel>
          <Select
            labelId="region-filter-label"
            label="Region"
            value={safeRegion}
            onChange={(e) => updateParam('region', e.target.value)}
          >
            <MenuItem value="all">All Regions</MenuItem>
            {regions.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small">
          <InputLabel id="language-filter-label">Language</InputLabel>
          <Select
            labelId="language-filter-label"
            label="Language"
            value={safeLanguage}
            onChange={(e) => updateParam('language', e.target.value)}
          >
            <MenuItem value="all">All Languages</MenuItem>
            {languages.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small">
          <InputLabel id="sort-select-label">Sort by</InputLabel>
          <Select
            labelId="sort-select-label"
            label="Sort by"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
          >
            <MenuItem value="name-asc">Name (A–Z)</MenuItem>
            <MenuItem value="name-desc">Name (Z–A)</MenuItem>
            <MenuItem value="pop-desc">Population (High–Low)</MenuItem>
            <MenuItem value="pop-asc">Population (Low–High)</MenuItem>
            <MenuItem value="area-desc">Area (Large–Small)</MenuItem>
            <MenuItem value="area-asc">Area (Small–Large)</MenuItem>
          </Select>
        </FormControl>

        <Button
          variant="text"
          onClick={handleResetFilters}
          disabled={!hasActiveFilters}
          sx={{ whiteSpace: 'nowrap' }}
        >
          Reset
        </Button>
      </Paper>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={refetch}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 3,
          }}
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <Paper key={index} variant="outlined" sx={{ overflow: 'hidden' }}>
              <Skeleton variant="rectangular" height={150} />
              <Box sx={{ p: 2 }}>
                <Skeleton variant="text" width="70%" height={28} />
                <Skeleton variant="text" width="55%" />
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="50%" />
              </Box>
            </Paper>
          ))}
        </Box>
      )}

      {!loading && !error && filteredCountries.length === 0 && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            No countries found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Try a different search term or clear your active filters.
          </Typography>
          <Button variant="outlined" onClick={handleResetFilters}>
            Clear filters
          </Button>
        </Paper>
      )}

      {!loading && !error && filteredCountries.length > 0 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Showing {paginatedCountries.length} of {filteredCountries.length} countries
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
                lg: 'repeat(4, 1fr)',
              },
              gap: 3,
            }}
          >
            {paginatedCountries.map((country) => (
              <CountryCard key={country.code} country={country} />
            ))}
          </Box>

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={safePage}
                color="primary"
                onChange={(_, value) => {
                  updateParam('page', value > 1 ? value : '');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
}

export default ExplorePage;