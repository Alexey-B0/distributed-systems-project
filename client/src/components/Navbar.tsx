import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Stack,
  Button,
  Badge,
} from '@mui/material';
import ShopIcon from '@mui/icons-material/Shop';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';

export const Navbar = () => {
  const { items, clearCart } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const sizeofCart: () => number = () => {
    const itemIterator = items.values();
    let runningTotal = 0;

    for (let i = 0; i < items.size; i++) {
      const valueTotal =
        itemIterator
          .next()
          .value?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
      runningTotal += valueTotal;
    }
    return runningTotal;
  };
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
          {user && (
            <>
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                Hello, {user.username}!
              </Typography>
              <Button
                color="inherit"
                onClick={() => {
                  logout();
                  clearCart();
                }}
              >
                log out
              </Button>
            </>
          )}
          <Button component={Link} to="/" color="inherit">
            Home
          </Button>
          <Button component={Link} to="/page1" color="inherit">
            Page 1
          </Button>
          <Button component={Link} to="/signin" color="inherit">
            Sign In
          </Button>
          <IconButton
            data-testid="cart-button"
            color="inherit"
            onClick={() => navigate('/cart')}
          >
            <Badge badgeContent={sizeofCart()} color="secondary">
              <ShoppingCartIcon />
            </Badge>
          </IconButton>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};
