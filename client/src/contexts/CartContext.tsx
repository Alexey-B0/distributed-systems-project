import { useState, ReactNode } from 'react';
import ShopItem from '../interfaces/ShopItem';
import { CartContext } from './cart';
import BrokerService from '../api/BrokerService';

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Map<number, ShopItem[]>>(new Map());

  const addToCart = (shopItem: ShopItem) => {
    if (items.has(shopItem.item.id)) {
      const itemMap = items.get(shopItem.item.id) ?? [];
      itemMap.push(shopItem);
      setItems(new Map(items.set(shopItem.item.id, itemMap)));
    } else {
      setItems(new Map(items.set(shopItem.item.id, [shopItem])));
    }
  };

  const clearCart = () => setItems(new Map());

  const removeFromCart = (id: number) => {
    const updatedCart = new Map(items);

    updatedCart.delete(id);
    setItems(updatedCart);
  };

  const decrementProduct = (id: number) => {
    const updatedCart = new Map(items);
    const shopItems = updatedCart.get(id) ?? [];

    const dearestIndex = shopItems.reduce(
      (highestIndex, currentItem, currentIndex, array) => {
        return currentItem.item.price > array[highestIndex].item.price
          ? currentIndex
          : highestIndex;
      },
      0
    );

    shopItems.splice(dearestIndex, 1);
    if (shopItems.length === 0) {
      updatedCart.delete(id);
    } else {
      updatedCart.set(id, shopItems);
    }
    setItems(updatedCart);
  };

  const incrementProduct = async (id: number) => {
    const itemsUnderId = await BrokerService.getItem(id);

    const cheapestItem = itemsUnderId.reduce(
      (lowest: ShopItem, current: ShopItem) =>
        current.item.price < lowest.item.price ? current : lowest
    );

    addToCart(cheapestItem);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        clearCart,
        removeFromCart,
        decrementProduct,
        incrementProduct,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
