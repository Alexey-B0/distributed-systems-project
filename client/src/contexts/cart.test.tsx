import { act, render } from '@testing-library/react';
import { useCart } from '../hooks/useCart';
import type ShopItem from '../interfaces/ShopItem';
import { CartProvider } from './CartContext';

let api!: ReturnType<typeof useCart>;

const Capture = () => {
  api = useCart();
  return null;
};

describe('useCart + CartProvider', () => {
  it('add/remove/clear behave correctly', () => {
    render(
      <CartProvider>
        <Capture />
      </CartProvider>
    );

    expect(api.items).toEqual([]);

    const dummy: ShopItem = {
      item: { id: 1, name: 'Foo', price: 1.23 },
      shopId: 7,
      quantity: 2,
    };

    act(() => {
      api.addToCart(dummy);
    });
    expect(api.items).toEqual([dummy]);

    act(() => {
      api.removeFromCart(dummy);
    });
    expect(api.items).toEqual([]);

    act(() => {
      api.addToCart(dummy);
      api.clearCart();
    });
    expect(api.items).toEqual([]);
  });

  it('throws if used outside CartProvider', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<Capture />);
    }).toThrowError('useCart must be inside CartProvider');

    spy.mockRestore();
  });
});
