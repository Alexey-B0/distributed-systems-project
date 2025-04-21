import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Button,
  Grid,
  CircularProgress,
  IconButton,
} from '@mui/material';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import BrokerService from '../api/BrokerService';
import { useCart } from '../hooks/useCart';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { BrokerError } from '../errors/BrokerError';

const Cart = () => {
  const {
    items,
    clearCart,
    removeFromCart,
    decrementProduct,
    incrementProduct,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const total = () => {
    const itemIterator = items.values();
    let runningTotal = 0;

    for (let i = 0; i < items.size; i++) {
      const valueTotal =
        itemIterator
          .next()
          .value?.reduce((sum, item) => sum + item.item.price, 0) ?? 0;
      runningTotal += valueTotal;
    }
    return runningTotal;
  };

  const onPurchase = async () => {
    if (!user) {
      navigate('/signin');
      return;
    }

    setIsLoading(true);
    try {
      const response = await BrokerService.purchaseItems(
        Array.from(items.values(), ([value]) => value)
      );
      alert(response?.data?.message ?? 'Purchase successful!');
      clearCart();
    } catch (error) {
      if (error instanceof BrokerError) {
        alert(error.message || 'Purchase failed, please try again');
      }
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

        {items.size === 0 ? (
          <Typography>Your cart is empty.</Typography>
        ) : (
          <>
            <List>
              {Array.from(items.values()).map((shopItems, index) => (
                <ListItem key={index} divider>
                  <ListItemText
                    primary={shopItems[0].item.name}
                    secondary={
                      `€${shopItems.reduce((sum, item) => sum + item.item.price, 0).toFixed(2)} ` +
                      '...' +
                      ` quantity: ${shopItems.length}`
                    }
                  />
                  <IconButton
                    color="primary"
                    onClick={() => decrementProduct(shopItems[0].item.id)}
                    disabled={isLoading}
                    sx={{ border: '1px solid', borderRadius: '50%', mr: 1 }}
                  >
                    <RemoveIcon />
                  </IconButton>
                  <Button
                    variant="outlined"
                    onClick={() => removeFromCart(shopItems[0].item.id)}
                    disabled={isLoading}
                  >
                    Remove Item
                  </Button>
                  <IconButton
                    color="primary"
                    onClick={() => incrementProduct(shopItems[0].item.id)}
                    disabled={isLoading}
                    sx={{ border: '1px solid', borderRadius: '50%', ml: 1 }}
                  >
                    <AddIcon />
                  </IconButton>
                </ListItem>
              ))}
            </List>

            <Typography variant="h6" sx={{ mt: 2 }}>
              Total: €{total().toFixed(2)}
            </Typography>

            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid>
                <Button
                  variant="contained"
                  onClick={onPurchase}
                  disabled={isLoading}
                  startIcon={isLoading ? <CircularProgress size={20} /> : null}
                >
                  {user ? 'Purchase now' : 'Log in to Purchase'}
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
