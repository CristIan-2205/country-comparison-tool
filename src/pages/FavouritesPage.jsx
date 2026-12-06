import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import CheckIcon from '@mui/icons-material/Check';
import { useCountries } from '../hooks/useCountries';
import { useFavourites } from '../context/FavouritesContext';
import { useComparison } from '../context/ComparisonContext';
import { formatArea, formatPopulation } from '../utils/formatters';

function FavouritesPage() {
  const { countries, loading, error, refetch } = useCountries();
  const { favourites, removeFavourite, updateNote } = useFavourites();
  const { isSelected, toggleCountry } = useComparison();

  const favouriteItems = useMemo(() => {
    const map = new Map(countries.map((item) => [item.code, item]));
    return favourites
      .map((fav) => {
        const country = map.get(fav.code);
        if (!country) return null;
        return {
          ...country,
          note: fav.note || '',
        };
      })
      .filter(Boolean);
  }, [countries, favourites]);

  return (
    <Box component="section">
      <Typography variant="h4" component="h1" gutterBottom>
        Favourite Countries
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        View saved countries, edit personal notes, and quickly jump into comparison.
      </Typography>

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
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <Paper key={index} variant="outlined" sx={{ p: 2 }}>
              <Skeleton variant="rectangular" height={140} sx={{ mb: 1.5 }} />
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" width="80%" />
            </Paper>
          ))}
        </Box>
      )}

      {!loading && !error && favouriteItems.length === 0 && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            No favourite countries yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Click the heart icon on any country card in Explore or on a country detail page to save it here.
          </Typography>
          <Button component={RouterLink} to="/" variant="contained">
            Explore Countries
          </Button>
        </Paper>
      )}

      {!loading && !error && favouriteItems.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {favouriteItems.map((country) => {
            const selected = isSelected(country.code);
            return (
              <Card
                key={country.code}
                variant="outlined"
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <CardMedia
                    component="img"
                    height="145"
                    image={country.flagUrl}
                    alt={country.flagAlt}
                    sx={{
                      objectFit: 'cover',
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                    }}
                  />

                  <CardContent>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="flex-start"
                      spacing={1}
                      sx={{ mb: 1 }}
                    >
                      <Typography
                        component={RouterLink}
                        to={`/country/${country.code}`}
                        variant="h6"
                        sx={{
                          textDecoration: 'none',
                          color: 'primary.main',
                          '&:hover': { textDecoration: 'underline' },
                        }}
                      >
                        {country.name}
                      </Typography>
                      <Chip label={country.region} size="small" variant="outlined" />
                    </Stack>

                    <Typography variant="body2" color="text.secondary">
                      <strong>Capital:</strong> {country.capital}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Population:</strong> {formatPopulation(country.population)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      <strong>Area:</strong> {formatArea(country.area)}
                    </Typography>

                    <TextField
                      fullWidth
                      multiline
                      minRows={2}
                      size="small"
                      label="Personal note"
                      placeholder="Add a note..."
                      value={country.note}
                      onChange={(e) => updateNote(country.code, e.target.value)}
                    />
                  </CardContent>
                </Box>

                <CardActions sx={{ px: 2, pb: 1.5, pt: 0, justifyContent: 'space-between' }}>
                  <Button
                    size="small"
                    variant={selected ? 'contained' : 'outlined'}
                    startIcon={selected ? <CheckIcon /> : <CompareArrowsIcon />}
                    onClick={() => toggleCountry(country.code, country.name)}
                  >
                    {selected ? 'In Compare' : 'Compare'}
                  </Button>

                  <Button
                    size="small"
                    color="error"
                    startIcon={<FavoriteIcon />}
                    onClick={() => removeFavourite(country.code)}
                  >
                    Remove
                  </Button>
                </CardActions>
              </Card>
            );
          })}
        </Box>
      )}
    </Box>
  );
}

export default FavouritesPage;