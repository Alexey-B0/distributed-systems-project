import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Stack,
  Button,
} from '@mui/material';
import ShopIcon from '@mui/icons-material/Shop';
import { Link } from 'react-router-dom';

export const Navbar = () => {
  return (
    <AppBar position="static">
      <Toolbar>
        <IconButton
          size="large"
          edge="start"
          color="inherit"
          aria-label="logo"
          component={Link}
          to="/"
        >
          <ShopIcon />
        </IconButton>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Shop Front
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button component={Link} to="/" color="inherit">
            Home
          </Button>
          <Button component={Link} to="/page1" color="inherit">
            Page 1
          </Button>
          <Button component={Link} to="/signin" color="inherit">
            Sign In
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};
