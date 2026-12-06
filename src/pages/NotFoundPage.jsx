import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';

function NotFoundPage() {
  return (
    <Box component="section" sx={{ py: 4 }}>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 }, textAlign: 'center' }}>
        <Typography variant="h2" component="p" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
          404
        </Typography>
        <Typography variant="h5" component="h1" gutterBottom>
          Page not found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460, mx: 'auto', mb: 3 }}>
          The page you are looking for does not exist or may have been moved.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
          <Button
            component={RouterLink}
            to="/"
            variant="contained"
            startIcon={<HomeIcon />}
          >
            Back to Explore
          </Button>
          <Button
            component={RouterLink}
            to="/compare"
            variant="outlined"
            startIcon={<CompareArrowsIcon />}
          >
            Open Compare
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}

export default NotFoundPage;