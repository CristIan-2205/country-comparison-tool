import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import CheckIcon from '@mui/icons-material/Check';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { useCountries } from '../hooks/useCountries';
import { useComparison } from '../context/ComparisonContext';
import { useFavourites } from '../context/FavouritesContext';
import {
  formatArea,
  formatDensity,
  formatList,
  formatPopulation,
} from '../utils/formatters';

function CountryDetailPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { countries, loading, error, refetch } = useCountries();
  const { isSelected, toggleCountry } = useComparison();
  const { isFavourite, getFavourite, toggleFavourite, updateNote } = useFavourites();

  const normalizedCode = (code || '').toUpperCase();

  const country = useMemo(
    () => countries.find((item) => item.code === normalizedCode) || null,
    [countries, normalizedCode]
  );

  const countryByCode = useMemo(() => {
    const map = new Map();
    countries.forEach((item) => map.set(item.code, item));
    return map;
  }, [countries]);

  const favouriteEntry = getFavourite(normalizedCode);
  const favourite = isFavourite(normalizedCode);
  const selected = country ? isSelected(country.code) : false;

  const [noteDraft, setNoteDraft] = useState(favouriteEntry?.note || '');

  useEffect(() => {
    setNoteDraft(favouriteEntry?.note || '');
  }, [normalizedCode, favouriteEntry?.note]);

  const handleNoteChange = (event) => {
    const nextNote = event.target.value;
    setNoteDraft(nextNote);
    if (favourite) {
      updateNote(normalizedCode, nextNote);
    }
  };

  const handleToggleFavouriteWithNote = () => {
    const wasFavourite = favourite;
    toggleFavourite(normalizedCode);
    if (!wasFavourite && noteDraft.trim()) {
      updateNote(normalizedCode, noteDraft.trim());
    }
  };

  return (
    <Box component="section">
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        Back
      </Button>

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
          <Skeleton variant="rectangular" height={220} sx={{ mb: 2 }} />
          <Skeleton variant="text" width="45%" height={40} />
          <Skeleton variant="text" width="70%" />
          <Skeleton variant="text" width="60%" />
        </Paper>
      )}

      {!loading && !error && !country && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>
            Country not found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            No country matches the code &ldquo;{normalizedCode}&rdquo;.
          </Typography>
          <Button component={RouterLink} to="/" variant="contained">
            Back to Explore
          </Button>
        </Paper>
      )}

      {!loading && !error && country && (
        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '320px 1fr' },
              gap: 3.5,
              alignItems: 'start',
              mb: 3,
            }}
          >
            <Box
              component="img"
              src={country.flagUrl}
              alt={country.flagAlt}
              sx={{
                width: '100%',
                maxHeight: 220,
                objectFit: 'cover',
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'grey.100',
              }}
            />

            <Box>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                flexWrap="wrap"
                useFlexGap
                sx={{ mb: 1 }}
              >
                <Chip label={country.region} color="primary" size="small" />
                <Chip label={country.code} variant="outlined" size="small" />
              </Stack>

              <Typography variant="h4" component="h1" gutterBottom>
                {country.name}
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                Official name: {country.officialName}
              </Typography>

              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                <Button
                  variant={selected ? 'contained' : 'outlined'}
                  startIcon={selected ? <CheckIcon /> : <CompareArrowsIcon />}
                  onClick={() => toggleCountry(country.code, country.name)}
                >
                  {selected ? 'In Compare' : 'Add to Compare'}
                </Button>

                <Button
                  variant={favourite ? 'contained' : 'outlined'}
                  color={favourite ? 'error' : 'primary'}
                  startIcon={favourite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  onClick={handleToggleFavouriteWithNote}
                >
                  {favourite ? 'Favourited' : 'Add to Favourites'}
                </Button>
              </Stack>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
              gap: 2.5,
              mb: 3,
            }}
          >
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Capital
              </Typography>
              <Typography variant="h6" sx={{ mt: 0.5 }}>
                {country.capital}
              </Typography>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Population
              </Typography>
              <Typography variant="h6" sx={{ mt: 0.5 }}>
                {formatPopulation(country.population)}
              </Typography>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Area
              </Typography>
              <Typography variant="h6" sx={{ mt: 0.5 }}>
                {formatArea(country.area)}
              </Typography>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Population Density
              </Typography>
              <Typography variant="h6" sx={{ mt: 0.5 }}>
                {formatDensity(country.density)}
              </Typography>
            </Paper>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2.5,
              mb: 3,
            }}
          >
            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Languages
              </Typography>
              <Typography variant="body1">
                {formatList(country.languages)}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Currencies
              </Typography>
              <Typography variant="body1">
                {formatList(country.currencies)}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Bordering Countries
            </Typography>
            {country.borders.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                None (island or no land borders listed)
              </Typography>
            ) : (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {country.borders.map((borderCode) => {
                  const neighbor = countryByCode.get(borderCode);
                  return (
                    <Chip
                      key={borderCode}
                      component={RouterLink}
                      to={`/country/${borderCode}`}
                      clickable
                      variant="outlined"
                      label={neighbor ? `${neighbor.name} (${borderCode})` : borderCode}
                    />
                  );
                })}
              </Stack>
            )}
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Personal Note
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              {favourite
                ? 'Saved automatically in your favourites.'
                : 'Add a note and click Add to Favourites to save it with this country.'}
            </Typography>
            <TextField
              fullWidth
              multiline
              minRows={2}
              placeholder="Write a trip note, interesting fact, or reminder..."
              value={noteDraft}
              onChange={handleNoteChange}
            />
          </Box>
        </Paper>
      )}
    </Box>
  );
}

export default CountryDetailPage;