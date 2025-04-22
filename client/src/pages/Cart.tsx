import { Box, Typography, Button, Grid, CircularProgress } from '@mui/material';
import BrokerService from '../api/BrokerService';
import { useCart } from '../hooks/useCart';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { BrokerError } from '../errors/BrokerError';
import CartItemGroup from '../components/CartItemGroup';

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
          .value?.reduce(
            (sum, item) => sum + item.item.price * item.quantity,
            0
          ) ?? 0;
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
      const shopItemsArray = Array.from(items.values()).flat();
      const response = await BrokerService.purchaseItems(shopItemsArray);
      alert(response?.data?.message ?? 'Purchase successful!');
      clearCart(user);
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
            <CartItemGroup
              items={items}
              isLoading={isLoading}
              removeFromCart={removeFromCart}
              decrementProduct={decrementProduct}
              incrementProduct={incrementProduct}
            />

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
                  onClick={() => {
                    clearCart(user);
                  }}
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
