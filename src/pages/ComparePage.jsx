import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import { useCountries } from '../hooks/useCountries';
import { useComparison } from '../context/ComparisonContext';
import {
  formatArea,
  formatDensity,
  formatList,
  formatPopulation,
} from '../utils/formatters';

function ComparePage() {
  const { countries, loading, error, refetch } = useCountries();
  const {
    selectedCodes,
    maxCountries,
    addCountry,
    removeCountry,
    clearComparison,
  } = useComparison();

  const selectedCountries = useMemo(() => {
    const map = new Map(countries.map((item) => [item.code, item]));
    return selectedCodes.map((code) => map.get(code)).filter(Boolean);
  }, [countries, selectedCodes]);

  const availableToAdd = useMemo(
    () => countries.filter((item) => !selectedCodes.includes(item.code)),
    [countries, selectedCodes]
  );

  const metrics = useMemo(() => {
    if (selectedCountries.length === 0) return [];

    const maxPop = Math.max(...selectedCountries.map((c) => c.population || 0));
    const maxArea = Math.max(...selectedCountries.map((c) => c.area || 0));
    const maxDensity = Math.max(...selectedCountries.map((c) => c.density || 0));

    return [
      {
        label: 'Region',
        render: (c) => c.region,
      },
      {
        label: 'Capital',
        render: (c) => c.capital,
      },
      {
        label: 'Population',
        render: (c) => formatPopulation(c.population),
        highlight: (c) => maxPop > 0 && c.population === maxPop,
      },
      {
        label: 'Area',
        render: (c) => formatArea(c.area),
        highlight: (c) => maxArea > 0 && c.area === maxArea,
      },
      {
        label: 'Population Density',
        render: (c) => formatDensity(c.density),
        highlight: (c) => maxDensity > 0 && (c.density || 0) === maxDensity,
      },
      {
        label: 'Languages',
        render: (c) => formatList(c.languages),
      },
      {
        label: 'Currencies',
        render: (c) => formatList(c.currencies),
      },
      {
        label: 'Borders Count',
        render: (c) => String(c.borders.length),
      },
    ];
  }, [selectedCountries]);

  const handleSelectCountryToAdd = (event) => {
    const nextCode = event.target.value;
    if (!nextCode) return;
    const found = countries.find((item) => item.code === nextCode);
    addCountry(nextCode, found?.name);
  };

  return (
    <Box component="section">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Compare Countries
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Compare up to {maxCountries} countries side by side ({selectedCodes.length}/
            {maxCountries} selected).
          </Typography>
        </Box>

        {selectedCodes.length > 0 && (
          <Button
            variant="outlined"
            color="error"
            startIcon={<ClearAllIcon />}
            onClick={clearComparison}
          >
            Clear All
          </Button>
        )}
      </Stack>

      {!loading && !error && selectedCodes.length < maxCountries && (
        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          <FormControl fullWidth size="small">
            <InputLabel id="add-compare-country-label">
              Add a country to compare
            </InputLabel>
            <Select
              labelId="add-compare-country-label"
              label="Add a country to compare"
              value=""
              onChange={handleSelectCountryToAdd}
            >
              {availableToAdd.map((country) => (
                <MenuItem key={country.code} value={country.code}>
                  {country.name} ({country.code}) — {country.region}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Paper>
      )}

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
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Skeleton variant="rectangular" height={240} />
        </Paper>
      )}

      {!loading && !error && selectedCountries.length === 0 && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            No countries selected for comparison
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Select a country from the dropdown above or go to Explore to pick up to{' '}
            {maxCountries} countries.
          </Typography>
          <Button component={RouterLink} to="/" variant="contained">
            Go to Explore
          </Button>
        </Paper>
      )}

      {!loading && !error && selectedCountries.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table aria-label="Country comparison table">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, minWidth: 160 }}>Metric</TableCell>
                {selectedCountries.map((country) => (
                  <TableCell key={country.code} sx={{ minWidth: 210, verticalAlign: 'top' }}>
                    <Stack spacing={1}>
                      <Box
                        component="img"
                        src={country.flagUrl}
                        alt={country.flagAlt}
                        sx={{
                          width: '100%',
                          height: 95,
                          objectFit: 'cover',
                          borderRadius: 1,
                          border: '1px solid',
                          borderColor: 'divider',
                        }}
                      />
                      <Typography
                        component={RouterLink}
                        to={`/country/${country.code}`}
                        variant="subtitle1"
                        sx={{
                          fontWeight: 700,
                          textDecoration: 'none',
                          color: 'primary.main',
                          '&:hover': { textDecoration: 'underline' },
                        }}
                      >
                        {country.name}
                      </Typography>
                      <Button
                        size="small"
                        color="error"
                        variant="text"
                        startIcon={<DeleteIcon />}
                        onClick={() => removeCountry(country.code, country.name)}
                        sx={{ alignSelf: 'flex-start', px: 0.5 }}
                      >
                        Remove
                      </Button>
                    </Stack>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {metrics.map((metric) => (
                <TableRow key={metric.label} hover>
                  <TableCell component="th" scope="row" sx={{ fontWeight: 600 }}>
                    {metric.label}
                  </TableCell>
                  {selectedCountries.map((country) => {
                    const isBest = metric.highlight ? metric.highlight(country) : false;
                    return (
                      <TableCell key={country.code}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                          <span>{metric.render(country)}</span>
                          {isBest && (
                            <Chip label="Highest" size="small" color="success" variant="outlined" />
                          )}
                        </Stack>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

export default ComparePage;