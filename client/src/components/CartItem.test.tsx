import { render, screen, fireEvent } from '@testing-library/react';
import CartItem from './CartItem';
import type ShopItem from '../interfaces/ShopItem';

describe('CartItem', () => {
  const itemA: ShopItem = {
    item: { id: 1, name: 'Apple', price: 10 },
    shopId: 1,
    quantity: 4,
  };
  const itemB: ShopItem = {
    item: { id: 2, name: 'Banana', price: 5 },
    shopId: 1,
    quantity: 3,
  };

  const shopEntry: [number, ShopItem[]] = [1, [itemA, itemB]];

  let removeFromCart: jest.Mock;
  let incrementProduct: jest.Mock;
  let decrementProduct: jest.Mock;

  beforeEach(() => {
    removeFromCart = jest.fn();
    incrementProduct = jest.fn();
    decrementProduct = jest.fn();
  });

  it('renders each item name and its secondary text', () => {
    sessionStorage.setItem('totalStock-1-1', '10');
    sessionStorage.setItem('totalStock-1-2', '10');
    render(
      <CartItem
        shopEntry={shopEntry}
        isLoading={false}
        removeFromCart={removeFromCart}
        incrementProduct={incrementProduct}
        decrementProduct={decrementProduct}
      />
    );

    expect(screen.getByText('Apple')).toBeInTheDocument();
    expect(screen.getByText('Banana')).toBeInTheDocument();

    expect(screen.getByText('€10 ... quantity: 4')).toBeInTheDocument();
    expect(screen.getByText('€5 ... quantity: 3')).toBeInTheDocument();
    sessionStorage.clear();
  });

  it('calls the correct callbacks when buttons are clicked', () => {
    sessionStorage.setItem('totalStock-1-1', '10');
    sessionStorage.setItem('totalStock-1-2', '10');
    render(
      <CartItem
        shopEntry={shopEntry}
        isLoading={false}
        removeFromCart={removeFromCart}
        incrementProduct={incrementProduct}
        decrementProduct={decrementProduct}
      />
    );

    const buttons = screen.getAllByRole('button');

    const [decA, removeA, incA] = buttons.slice(0, 3);
    fireEvent.click(decA);
    expect(decrementProduct).toHaveBeenCalledWith(itemA);

    fireEvent.click(removeA);
    expect(removeFromCart).toHaveBeenCalledWith(itemA);

    fireEvent.click(incA);
    expect(incrementProduct).toHaveBeenCalledWith(itemA);

    const [decB, removeB, incB] = buttons.slice(3, 6);
    fireEvent.click(decB);
    expect(decrementProduct).toHaveBeenCalledWith(itemB);

    fireEvent.click(removeB);
    expect(removeFromCart).toHaveBeenCalledWith(itemB);

    fireEvent.click(incB);
    expect(incrementProduct).toHaveBeenCalledWith(itemB);
    sessionStorage.clear();
  });

  it('disables all buttons when isLoading is true', () => {
    render(
      <CartItem
        shopEntry={shopEntry}
        isLoading={true}
        removeFromCart={removeFromCart}
        incrementProduct={incrementProduct}
        decrementProduct={decrementProduct}
      />
    );

    screen.getAllByRole('button').forEach((btn) => {
      expect(btn).toBeDisabled();
    });
  });
});
