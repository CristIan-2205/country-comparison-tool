import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import CheckIcon from '@mui/icons-material/Check';
import { useComparison } from '../context/ComparisonContext';
import { useFavourites } from '../context/FavouritesContext';
import { formatArea, formatPopulation } from '../utils/formatters';

function CountryCard({ country }) {
  const { isSelected, toggleCountry } = useComparison();
  const { isFavourite, toggleFavourite } = useFavourites();

  const selected = isSelected(country.code);
  const favourite = isFavourite(country.code);

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'box-shadow 0.2s ease',
        '&:hover': { boxShadow: 3 },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/country/${country.code}`}
        sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      >
        <CardMedia
          component="img"
          height="150"
          image={country.flagUrl}
          alt={country.flagAlt}
          loading="lazy"
          sx={{
            objectFit: 'cover',
            bgcolor: 'grey.100',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        />

        <CardContent sx={{ flexGrow: 1, width: '100%' }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 1,
              mb: 1.5,
            }}
          >
            <Typography variant="h6" component="h2" sx={{ fontSize: '1.05rem', lineHeight: 1.3 }}>
              {country.name}
            </Typography>
            <Chip label={country.region} size="small" variant="outlined" />
          </Box>

          <Typography variant="body2" color="text.secondary">
            <strong>Capital:</strong> {country.capital}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <strong>Population:</strong> {formatPopulation(country.population)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <strong>Area:</strong> {formatArea(country.area)}
          </Typography>
        </CardContent>
      </CardActionArea>

      <CardActions
        sx={{
          px: 2,
          pb: 1.5,
          pt: 0,
          justifyContent: 'space-between',
        }}
      >
        <Button
          size="small"
          variant={selected ? 'contained' : 'outlined'}
          startIcon={selected ? <CheckIcon /> : <CompareArrowsIcon />}
          onClick={() => toggleCountry(country.code, country.name)}
        >
          {selected ? 'In Compare' : 'Compare'}
        </Button>

        <Tooltip title={favourite ? 'Remove from favourites' : 'Add to favourites'}>
          <IconButton
            color={favourite ? 'error' : 'default'}
            aria-label={
              favourite
                ? `Remove ${country.name} from favourites`
                : `Add ${country.name} to favourites`
            }
            onClick={() => toggleFavourite(country.code)}
          >
            {favourite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
}

export default CountryCard;