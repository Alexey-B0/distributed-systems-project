import { List, ListItem, ListItemText } from '@mui/material';
import ShopItem from '../interfaces/ShopItem';
import CartItem from './CartItem';

type CartItemGroupProps = {
  items: Map<number, ShopItem[]>;
  isLoading: boolean;
  removeFromCart: (shopItem: ShopItem) => void;
  incrementProduct: (shopItem: ShopItem) => void;
  decrementProduct: (shopItem: ShopItem) => void;
};

const CartItemGroup = ({
  items,
  isLoading,
  removeFromCart,
  decrementProduct,
  incrementProduct,
}: CartItemGroupProps) => {
  return (
    <List>
      {Array.from(items.entries()).map((shopEntry, index) => (
        <ListItem
          key={index}
          divider
          sx={{
            flexDirection: 'column',
            alignItems: 'flex-start',
          }}
        >
          <ListItemText primary={`Shop ID: ${shopEntry[0]}`} />
          <CartItem
            shopEntry={shopEntry}
            isLoading={isLoading}
            removeFromCart={removeFromCart}
            decrementProduct={decrementProduct}
            incrementProduct={incrementProduct}
          />
        </ListItem>
      ))}
    </List>
  );
};

export default CartItemGroup;
