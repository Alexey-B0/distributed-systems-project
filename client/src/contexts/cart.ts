import { createContext } from 'react';
import ShopItem from '../interfaces/ShopItem';

type CartContextType = {
  items: Map<number, ShopItem[]>;
  addToCart: (item: ShopItem) => void;
  clearCart: () => void;
  removeFromCart: (id: number) => void;
  decrementProduct: (id: number) => void;
  incrementProduct: (id: number) => void;
};

export const CartContext = createContext<CartContextType | undefined>(
  undefined
);
