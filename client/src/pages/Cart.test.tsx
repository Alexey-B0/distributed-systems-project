import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Cart from './Cart';
import BrokerService from '../api/BrokerService';
import { useCart } from '../hooks/useCart';
import type ShopItem from '../interfaces/ShopItem';
import { MemoryRouter } from 'react-router-dom';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

let mockUser: string | null = 'John'; // Default to logged-in

jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    createUser: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
    get user() {
      return mockUser;
    },
  }),
}));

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

    mockPurchase.mockResolvedValueOnce({ status: 200 });

    render(
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    );

    const purchaseButton = await screen.getByRole('button', {
      name: /purchase now/i,
    });

    fireEvent.click(purchaseButton);

    await waitFor(() => {
      expect(mockPurchase).toHaveBeenCalledWith([item]);
      expect(mockClear).toHaveBeenCalled();
      expect(window.alert).toHaveBeenCalledWith('Purchase successful!');
    });
  });

  it('handles bad request for purchase items gracefully', async () => {
    const item: ShopItem = {
      item: { id: 2, name: 'Gadget', price: 9.99 },
      quantity: 1,
      shopId: 7,
    };

    mockUseCart.mockReturnValue({
      items: [item],
      addToCart: jest.fn(),
      clearCart: jest.fn(),
      removeFromCart: jest.fn(),
    });

    mockPurchase.mockResolvedValueOnce({ status: 500 });

    render(
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    );

    const purchaseButton = await screen.getByRole('button', {
      name: /purchase now/i,
    });

    fireEvent.click(purchaseButton);

    await waitFor(() => {
      expect(mockPurchase).toHaveBeenCalledWith([item]);
      expect(window.alert).toHaveBeenCalledWith(
        'We are experiencing some difficluties on our end. Please try again later'
      );
    });
  });

  it('handles undefined response for purchase items gracefully', async () => {
    const item: ShopItem = {
      item: { id: 2, name: 'Gadget', price: 9.99 },
      quantity: 1,
      shopId: 7,
    };

    mockUseCart.mockReturnValue({
      items: [item],
      addToCart: jest.fn(),
      clearCart: jest.fn(),
      removeFromCart: jest.fn(),
    });

    mockPurchase.mockResolvedValueOnce(undefined);

    render(
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    );

    const purchaseButton = await screen.getByRole('button', {
      name: /purchase now/i,
    });

    fireEvent.click(purchaseButton);

    await waitFor(() => {
      expect(mockPurchase).toHaveBeenCalledWith([item]);
      expect(window.alert).toHaveBeenCalledWith(
        'A network error has occured, please check your connection'
      );
    });
  });

  it('shows login button and navigates to /signin if user is not logged in', async () => {
    const item: ShopItem = {
      item: { id: 3, name: 'Thingy', price: 5.55 },
      quantity: 1,
      shopId: 1,
    };

    mockUser = null;

    mockUseCart.mockReturnValue({
      items: [item],
      addToCart: jest.fn(),
      clearCart: jest.fn(),
      removeFromCart: jest.fn(),
    });

    render(
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    );

    const loginBtn = await screen.findByRole('button', {
      name: /log in to purchase/i,
    });

    expect(loginBtn).toBeInTheDocument();

    fireEvent.click(loginBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/signin');
  });
});
