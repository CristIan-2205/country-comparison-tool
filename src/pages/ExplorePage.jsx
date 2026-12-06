import { Typography } from '@mui/material';

function ExplorePage() {
  return (
    <section>
      <Typography variant="h4" component="h1" gutterBottom>
        Explore Countries
      </Typography>
      <Typography color="text.secondary">
        Search and filter countries by name, region, or language.
      </Typography>
    </section>
  );
}

export default ExplorePage;