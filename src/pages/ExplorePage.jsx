import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useCountries } from '../hooks/useCountries';
import { formatPopulation } from '../utils/formatters';

function ExplorePage() {
  const { countries, loading, error, refetch } = useCountries();

  return (
    <section>
      <Typography variant="h4" component="h1" gutterBottom>
        Explore Countries
      </Typography>

      {loading && (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 2 }}>
          <CircularProgress size={20} />
          <Typography color="text.secondary">Loading countries...</Typography>
        </Stack>
      )}

      {error && (
        <Alert
          severity="error"
          sx={{ mt: 2 }}
          action={
            <Button color="inherit" size="small" onClick={refetch}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!loading && !error && (
        <Typography color="text.secondary">
          Loaded {countries.length} countries. Example: {countries[0]?.name} (population:{' '}
          {formatPopulation(countries[0]?.population)}).
        </Typography>
      )}
    </section>
  );
}

export default ExplorePage;