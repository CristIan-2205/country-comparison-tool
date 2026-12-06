import { useParams } from 'react-router-dom';
import { Typography } from '@mui/material';

function CountryDetailPage() {
  const { code } = useParams();

  return (
    <section>
      <Typography variant="h4" component="h1" gutterBottom>
        Country Details: {code?.toUpperCase()}
      </Typography>
      <Typography color="text.secondary">
        Detailed information for this country will appear here.
      </Typography>
    </section>
  );
}

export default CountryDetailPage;