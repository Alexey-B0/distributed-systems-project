import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Cart from './Cart';
import BrokerService from '../api/BrokerService';
import { useCart } from '../hooks/useCart';
import type ShopItem from '../interfaces/ShopItem';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../hooks/useCart', () => ({
  useCart: jest.fn(),
}));

jest.mock('../api/BrokerService', () => ({
  purchaseItems: jest.fn(),
}));

const mockUseCart = useCart as jest.MockedFunction<typeof useCart>;
const mockPurchase = BrokerService.purchaseItems as jest.Mock;

describe('Cart', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.alert = jest.fn();
  });

  it('renders the empty-cart message when there are no items', () => {
    mockUseCart.mockReturnValue({
      items: [],
      addToCart: jest.fn(),
      clearCart: jest.fn(),
      removeFromCart: jest.fn(),
    });

    render(
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    );

    expect(screen.getByText('Shop Front')).toBeInTheDocument();
    expect(screen.getByText('My Cart')).toBeInTheDocument();
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });

  it('renders items, shows total, and calls removeFromCart & clearCart', () => {
    const item: ShopItem = {
      item: { id: 1, name: 'Widget', price: 42.5 },
      quantity: 1,
      shopId: 99,
    };
    const mockRemove = jest.fn();
    const mockClear = jest.fn();

    mockUseCart.mockReturnValue({
      items: [item],
      addToCart: jest.fn(),
      clearCart: mockClear,
      removeFromCart: mockRemove,
    });

    render(
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    );

    expect(screen.getByText('Widget')).toBeInTheDocument();
    expect(screen.getByText('€42.50')).toBeInTheDocument();
    expect(screen.getByText('Total: €42.50')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /remove item/i }));
    expect(mockRemove).toHaveBeenCalledWith(item);

    fireEvent.click(screen.getByRole('button', { name: /clear cart/i }));
    expect(mockClear).toHaveBeenCalled();
  });

  it('performs purchase: calls purchaseItems, then clearCart and alert', async () => {
    const item: ShopItem = {
      item: { id: 2, name: 'Gadget', price: 9.99 },
      quantity: 1,
      shopId: 7,
    };
    const mockClear = jest.fn();

    mockUseCart.mockReturnValue({
      items: [item],
      addToCart: jest.fn(),
      clearCart: mockClear,
      removeFromCart: jest.fn(),
    });

    mockPurchase.mockResolvedValueOnce({});

    render(
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /purchase now/i }));

    await waitFor(() => {
      expect(mockPurchase).toHaveBeenCalledWith([item]);
      expect(mockClear).toHaveBeenCalled();
      expect(window.alert).toHaveBeenCalledWith('Purchase successful!');
    });
  });
});
