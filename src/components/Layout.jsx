import { useState } from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import {
  Alert,
  AppBar,
  Badge,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Snackbar,
  Toolbar,
  Typography,
} from '@mui/material';
import PublicIcon from '@mui/icons-material/Public';
import MenuIcon from '@mui/icons-material/Menu';
import { useComparison } from '../context/ComparisonContext';
import { useFavourites } from '../context/FavouritesContext';

function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { selectedCodes, feedback, clearFeedback } = useComparison();
  const { favourites } = useFavourites();

  const navItems = [
    { label: 'Explore', path: '/', count: 0 },
    { label: 'Compare', path: '/compare', count: selectedCodes.length },
    { label: 'Favourites', path: '/favourites', count: favourites.length },
  ];

  const handleToggleDrawer = () => {
    setMobileOpen((prev) => !prev);
  };

  const isRouteActive = (path) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname.startsWith('/country/');
    }
    return location.pathname === path;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="sticky" color="primary" elevation={1}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
            <Box
              component={RouterLink}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: 'inherit',
                textDecoration: 'none',
              }}
            >
              <PublicIcon aria-hidden="true" />
              <Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
                Country Comparison
              </Typography>
            </Box>

            <Box
              component="nav"
              aria-label="Main navigation"
              sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1.5 }}
            >
              {navItems.map((item) => {
                const active = isRouteActive(item.path);
                return (
                  <Button
                    key={item.path}
                    component={RouterLink}
                    to={item.path}
                    color="inherit"
                    aria-current={active ? 'page' : undefined}
                    sx={{
                      px: 2.25,
                      bgcolor: active ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.25)',
                      },
                    }}
                  >
                    <Badge
                      badgeContent={item.count}
                      color="secondary"
                      sx={{
                        '& .MuiBadge-badge': {
                          right: -12,
                          top: 2,
                        },
                      }}
                    >
                      {item.label}
                    </Badge>
                  </Button>
                );
              })}
            </Box>

            <IconButton
              color="inherit"
              edge="end"
              aria-label="Open navigation menu"
              onClick={handleToggleDrawer}
              sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleToggleDrawer}
        sx={{ display: { xs: 'block', sm: 'none' } }}
      >
        <Box sx={{ width: 240, pt: 2 }} role="presentation">
          <List aria-label="Mobile navigation">
            {navItems.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <ListItem key={item.path} disablePadding>
                  <ListItemButton
                    component={RouterLink}
                    to={item.path}
                    selected={active}
                    aria-current={active ? 'page' : undefined}
                    onClick={handleToggleDrawer}
                  >
                    <ListItemText
                      primary={
                        item.count > 0 ? `${item.label} (${item.count})` : item.label
                      }
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Drawer>

      <Container component="main" maxWidth="lg" sx={{ py: 4, flexGrow: 1 }}>
        <Outlet />
      </Container>

      <Snackbar
        open={Boolean(feedback)}
        autoHideDuration={3000}
        onClose={clearFeedback}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {feedback ? (
          <Alert
            onClose={clearFeedback}
            severity={feedback.severity}
            variant="filled"
            sx={{ width: '100%' }}
          >
            {feedback.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}

export default Layout;