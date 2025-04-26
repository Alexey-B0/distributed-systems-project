import { useState, ReactNode, useEffect } from 'react';
import ShopItem from '../interfaces/ShopItem';
import { CartContext } from './cart';
import BrokerService from '../api/BrokerService';
import { useAuth } from '../hooks/useAuth';

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Map<number, ShopItem[]>>(new Map());
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setItems(new Map());
      return;
    }

    BrokerService.getCart(user)
      .then((serverCart: ShopItem[]) => {
        const cartMap = new Map<number, ShopItem[]>();

        for (const shopItem of serverCart) {
          const bucket = cartMap.get(shopItem.shopId) ?? [];
          bucket.push(shopItem);
          cartMap.set(shopItem.shopId, bucket);
        }
        setItems(cartMap);
      })
      .catch((err) => {
        console.error('Failed to fetch cart from server:', err);
      });
  }, [user]);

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
    if (user) {
      BrokerService.addToCart({ ...shopItem, quantity: 1 }, user);
    }
  };

  const clearCart = async () => {
    setItems(new Map());
    if (user) {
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
    if (user) {
      BrokerService.removeFromCart(shopItem, user);
    }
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
    if (user) {
      BrokerService.removeFromCart({ ...shopItem, quantity: 1 }, user);
    }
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
