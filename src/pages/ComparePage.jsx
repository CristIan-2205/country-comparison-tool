import { Typography } from '@mui/material';

function ComparePage() {
  return (
    <section>
      <Typography variant="h4" component="h1" gutterBottom>
        Compare Countries
      </Typography>
      <Typography color="text.secondary">
        Select two or three countries to compare them side by side.
      </Typography>
    </section>
  );
}

export default ComparePage;