import { Typography } from '@mui/material';

function FavouritesPage() {
  return (
    <section>
      <Typography variant="h4" component="h1" gutterBottom>
        Favourite Countries
      </Typography>
      <Typography color="text.secondary">
        Your saved shortlist of countries will appear here.
      </Typography>
    </section>
  );
}

export default FavouritesPage;