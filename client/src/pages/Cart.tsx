import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Button,
  Grid,
  CircularProgress,
} from '@mui/material';
import BrokerService from '../api/BrokerService';
import { useCart } from '../hooks/useCart';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

const Cart = () => {
  const { items, clearCart, removeFromCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const total = items.reduce((sum, item) => sum + item.item.price, 0);
  const [isLoading, setIsLoading] = useState(false);

  const onPurchase = async () => {
    if (!user) {
      navigate('/signin');
      return;
    }

    setIsLoading(true);
    try {
      const res = await BrokerService.purchaseItems(items);

      if (res.status === 200) {
        clearCart();
        alert('Purchase successful!');
      } else {
        alert('Purchase failed. Please try again.');
      }
    } catch (error) {
      console.error('Error during purchase:', error);
      alert('An error occurred. Check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <Box sx={{ p: 2 }}>
        <Typography variant="h4" gutterBottom>
          My Cart
        </Typography>

        {items.length === 0 ? (
          <Typography>Your cart is empty.</Typography>
        ) : (
          <>
            <List>
              {items.map((shopItem, idx) => (
                <ListItem key={idx} divider>
                  <ListItemText
                    primary={shopItem.item.name}
                    secondary={`€${shopItem.item.price.toFixed(2)}`}
                  />
                  <Button
                    variant="outlined"
                    onClick={() => removeFromCart(shopItem)}
                    disabled={isLoading}
                  >
                    Remove
                  </Button>
                </ListItem>
              ))}
            </List>

            <Typography variant="h6" sx={{ mt: 2 }}>
              Total: €{total.toFixed(2)}
            </Typography>

            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid>
                <Button
                  variant="contained"
                  onClick={onPurchase}
                  disabled={isLoading}
                  startIcon={isLoading ? <CircularProgress size={20} /> : null}
                >
                  {user ? 'Purchase' : 'Log in to Purchase'}
                </Button>
              </Grid>
              <Grid>
                <Button
                  variant="outlined"
                  onClick={clearCart}
                  disabled={isLoading}
                >
                  Clear Cart
                </Button>
              </Grid>
            </Grid>
          </>
        )}
      </Box>
    </>
  );
};

export default Cart;
