import {
  Button,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import ShopItem from '../interfaces/ShopItem';

type CartItemGroupProps = {
  shopEntry: [number, ShopItem[]];
  isLoading: boolean;
  removeFromCart: (shopItem: ShopItem) => void;
  incrementProduct: (shopItem: ShopItem) => void;
  decrementProduct: (shopItem: ShopItem) => void;
};

const CartItem = ({
  shopEntry,
  isLoading,
  removeFromCart,
  decrementProduct,
  incrementProduct,
}: CartItemGroupProps) => {
  return (
    <List sx={{ width: '100%' }}>
      {shopEntry[1].map((shopItem, index) => {
        const storageKey = `totalStock-${shopItem.shopId}-${shopItem.item.id}`;
        const availableStock = Number(sessionStorage.getItem(storageKey));
        return (
          <ListItem key={index}>
            <Grid
              container
              alignItems="center"
              justifyContent="space-between"
              width="100%"
            >
              <Grid>
                <ListItemText
                  primary={shopItem.item.name}
                  secondary={
                    `€${shopItem.item.price} ` +
                    '...' +
                    ` quantity: ${shopItem.quantity}`
                  }
                />
              </Grid>
              <Grid>
                <IconButton
                  color="primary"
                  onClick={() => decrementProduct(shopItem)}
                  disabled={isLoading}
                  sx={{
                    border: '1px solid',
                    borderRadius: '50%',
                    mr: 1,
                  }}
                >
                  <RemoveIcon />
                </IconButton>
                <Button
                  variant="outlined"
                  onClick={() => removeFromCart(shopItem)}
                  disabled={isLoading}
                >
                  Remove Item
                </Button>
                <IconButton
                  color="primary"
                  onClick={() => incrementProduct(shopItem)}
                  disabled={isLoading || shopItem.quantity >= availableStock}
                  sx={{
                    border: '1px solid',
                    borderRadius: '50%',
                    ml: 1,
                  }}
                >
                  <AddIcon />
                </IconButton>
              </Grid>
            </Grid>
          </ListItem>
        );
      })}
    </List>
  );
};

export default CartItem;
