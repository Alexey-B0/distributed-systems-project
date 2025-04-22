import { useState, ReactNode } from 'react';
import ShopItem from '../interfaces/ShopItem';
import { CartContext } from './cart';

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Map<number, ShopItem[]>>(new Map());

  const addToCart = (shopItem: ShopItem) => {
    setItems((prev) => {
      const newCart = new Map(prev);

      const itemsList = [...(newCart.get(shopItem.shopId) ?? [])];
      const itemIndex = itemsList.findIndex(
        (item) => item.item.id === shopItem.item.id
      );

      if (itemIndex > -1) {
        const existingItem = itemsList[itemIndex];
        itemsList[itemIndex] = {
          ...existingItem,
          quantity: existingItem.quantity + 1,
        };
      } else {
        itemsList.push({ ...shopItem, quantity: 1 });
      }

      newCart.set(shopItem.shopId, itemsList);
      return newCart;
    });
  };

  const clearCart = () => setItems(new Map());

  const removeFromCart = (shopItem: ShopItem) => {
    setItems((prev) => {
      const updatedCart = new Map(prev);
      const itemList = [...(updatedCart.get(shopItem.shopId) ?? [])];

      const newItemList = itemList.filter(
        (item) => item.item.id !== shopItem.item.id
      );

      if (newItemList.length === 0) {
        updatedCart.delete(shopItem.shopId);
      } else {
        updatedCart.set(shopItem.shopId, newItemList);
      }

      return updatedCart;
    });
  };

  const decrementProduct = (shopItem: ShopItem) => {
    setItems((prev) => {
      const updatedCart = new Map(prev);

      const itemsList = [...(updatedCart.get(shopItem.shopId) ?? [])];
      const itemIndex = itemsList.findIndex(
        (item) => item.item.id === shopItem.item.id
      );

      const existingItem = itemsList[itemIndex];
      itemsList[itemIndex] = {
        ...existingItem,
        quantity: existingItem.quantity - 1,
      };

      if (itemsList[itemIndex].quantity === 0) {
        itemsList.splice(itemIndex, 1);
      }

      if (itemsList.length === 0) {
        updatedCart.delete(shopItem.shopId);
      } else {
        updatedCart.set(shopItem.shopId, itemsList);
      }

      return updatedCart;
    });
  };

  const incrementProduct = addToCart;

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
