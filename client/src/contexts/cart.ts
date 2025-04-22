import { createContext } from 'react';
import ShopItem from '../interfaces/ShopItem';
import User from '../interfaces/User';

type CartContextType = {
  items: Map<number, ShopItem[]>;
  addToCart: (item: ShopItem) => void;
  clearCart: (user: User | null) => void;
  removeFromCart: (item: ShopItem) => void;
  decrementProduct: (item: ShopItem) => void;
  incrementProduct: (item: ShopItem) => void;
};

export const CartContext = createContext<CartContextType | undefined>(
  undefined
);
