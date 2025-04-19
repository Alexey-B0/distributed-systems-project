import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Button,
  Grid,
} from '@mui/material';
import BrokerService from '../api/BrokerService';
import { useCart } from '../hooks/useCart';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const { items, clearCart, removeFromCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const total = items.reduce((sum, item) => sum + item.item.price, 0);

  const onPurchase = async () => {
    if (!user) {
      navigate('/signin');
      return;
    }
    await BrokerService.purchaseItems(items).then((res) => {
      if (res.status !== 200) {
        alert('Purchase failed! Please try again later.');
        return;
      }
    });
    clearCart();
    alert('Purchase successful!');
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
              {items.map((shopItem, index) => (
                <ListItem key={index}>
                  <ListItemText
                    primary={shopItem.item.name}
                    secondary={`€${shopItem.item.price.toFixed(2)}`}
                  />
                  <Button
                    variant="contained"
                    onClick={() => {
                      removeFromCart(shopItem);
                    }}
                  >
                    Remove Item
                  </Button>
                </ListItem>
              ))}
            </List>
            <Typography variant="h6">Total: €{total.toFixed(2)}</Typography>
            <Grid spacing={2} container>
              {' '}
              <Button variant="contained" sx={{ mt: 2 }} onClick={onPurchase}>
                {user ? 'Purchase' : 'Log in to Purchase'}
              </Button>
              <Button variant="contained" sx={{ mt: 2 }} onClick={clearCart}>
                Clear Cart
              </Button>
            </Grid>
          </>
        )}
      </Box>
    </>
  );
};

export default Cart;
