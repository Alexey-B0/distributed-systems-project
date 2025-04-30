import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useCart } from '../hooks/useCart';
import { CartProvider } from './CartContext';
import { AuthProvider } from './AuthContext';

jest.mock('../api/BrokerService');

const Capture = () => {
  const {
    items,
    addToCart,
    removeFromCart,
    clearCart,
    decrementProduct,
    incrementProduct,
  } = useCart();

  return (
    <div>
      <button
        onClick={() =>
          addToCart({
            item: { id: 1, name: 'Foo', price: 1.23 },
            shopId: 7,
            quantity: 1,
          })
        }
      >
        Add Foo to Cart
      </button>
      <button
        onClick={() =>
          addToCart({
            item: { id: 2, name: 'Bar', price: 2.34 },
            shopId: 7,
            quantity: 1,
          })
        }
      >
        Add Bar to Cart
      </button>
      <button
        onClick={() =>
          removeFromCart({
            item: { id: 1, name: 'Foo', price: 1.23 },
            shopId: 7,
            quantity: 1,
          })
        }
      >
        Remove Foo from Cart
      </button>
      <button
        onClick={() => {
          clearCart();
        }}
      >
        Clear Cart
      </button>
      <button
        onClick={() =>
          decrementProduct({
            item: { id: 1, name: 'Foo', price: 1.23 },
            shopId: 7,
            quantity: 1,
          })
        }
      >
        Decrement Foo in Cart
      </button>
      <button
        onClick={() =>
          incrementProduct({
            item: { id: 1, name: 'Foo', price: 1.23 },
            shopId: 7,
            quantity: 1,
          })
        }
      >
        Increment Foo in Cart
      </button>

      <div data-testid="cart-items-count">{items.size}</div>
    </div>
  );
};

describe('useCart + CartProvider', () => {
  it('add/remove/clear behave correctly', async () => {
    render(
      <AuthProvider>
        <CartProvider>
          <Capture />
        </CartProvider>
      </AuthProvider>
    );

    expect(screen.getByTestId('cart-items-count')).toHaveTextContent('0');

    fireEvent.click(screen.getByText('Add Foo to Cart'));

    await waitFor(() => {
      expect(screen.getByTestId('cart-items-count')).toHaveTextContent('1');
    });

    fireEvent.click(screen.getByText('Add Bar to Cart'));

    await waitFor(() => {
      expect(screen.getByTestId('cart-items-count')).toHaveTextContent('1');
    });

    fireEvent.click(screen.getByText('Remove Foo from Cart'));

    await waitFor(() => {
      expect(screen.getByTestId('cart-items-count')).toHaveTextContent('1');
    });

    fireEvent.click(screen.getByText('Clear Cart'));

    await waitFor(() => {
      expect(screen.getByTestId('cart-items-count')).toHaveTextContent('0');
    });
  });

  it('handles decrementing and incrementing quantity correctly', async () => {
    render(
      <AuthProvider>
        <CartProvider>
          <Capture />
        </CartProvider>
      </AuthProvider>
    );

    fireEvent.click(screen.getByText('Add Foo to Cart'));
    await waitFor(() =>
      expect(screen.getByTestId('cart-items-count')).toHaveTextContent('1')
    );

    fireEvent.click(screen.getByText('Increment Foo in Cart'));
    await waitFor(() =>
      expect(screen.getByTestId('cart-items-count')).toHaveTextContent('1')
    );

    fireEvent.click(screen.getByText('Decrement Foo in Cart'));
    await waitFor(() =>
      expect(screen.getByTestId('cart-items-count')).toHaveTextContent('1')
    );
  });

  it('throws if used outside CartProvider', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<Capture />);
    }).toThrowError('useCart must be inside CartProvider');

    spy.mockRestore();
  });
});
