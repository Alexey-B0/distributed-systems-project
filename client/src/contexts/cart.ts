import { createContext } from 'react';
import ShopItem from '../interfaces/ShopItem';

type CartContextType = {
  items: ShopItem[];
  addToCart: (item: ShopItem) => void;
  clearCart: () => void;
  removeFromCart: (item: ShopItem) => void;
};

export const CartContext = createContext<CartContextType | undefined>(
  undefined
);
