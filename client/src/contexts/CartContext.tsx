import { useState, ReactNode } from 'react';
import ShopItem from '../interfaces/ShopItem';
import { CartContext } from './cart';

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<ShopItem[]>([]);

  const addToCart = (item: ShopItem) => setItems((prev) => [...prev, item]);

  const clearCart = () => setItems([]);

  const removeFromCart = (item: ShopItem) =>
    setItems((prev) => [
      ...prev.filter((current) => current.item.id !== item.item.id),
    ]);

  return (
    <CartContext.Provider
      value={{ items, addToCart, clearCart, removeFromCart }}
    >
      {children}
    </CartContext.Provider>
  );
};
