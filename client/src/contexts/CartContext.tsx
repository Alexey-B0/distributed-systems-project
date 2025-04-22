import { useState, ReactNode } from 'react';
import ShopItem from '../interfaces/ShopItem';
import { CartContext } from './cart';
import BrokerService from '../api/BrokerService';
import User from '../interfaces/User';

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Map<number, ShopItem[]>>(new Map());

  // TODO:
  // Implmented clearing the cart by calling api
  // ?? Where to putAddToCart ??
  // ?? Where to put removeFromCart ??
  // ?? Where to put getCart if it is even needed ?? UseEffect on page load? So every time a user logs in, the cart is fetched from the server?
  // Upon cart update? so new cart is in line what is in database? Too much work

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

  const clearCart = async (user: User | null) => {
    if (user) {
      setItems(new Map());
      await BrokerService.emptyCart(user);
    }
  };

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
