import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';

function NotFoundPage() {
  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 8,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <ErrorOutlineIcon sx={{ fontSize: 64, color: 'text.secondary' }} aria-hidden="true" />
      <Typography variant="h3" component="h1">
        404 — Page not found
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
        The page you are looking for does not exist or the link may be broken.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained" size="large" sx={{ mt: 1 }}>
        Back to Explore
      </Button>
    </Box>
  );
}

export default NotFoundPage;