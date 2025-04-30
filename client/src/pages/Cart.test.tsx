import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Cart from './Cart';
import BrokerService from '../api/BrokerService';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { BrokerError } from '../errors/BrokerError';

jest.mock('../components/Navbar', () => ({
  Navbar: () => <div data-testid="navbar" />,
}));

jest.mock('../components/CartItemGroup', () => ({
  __esModule: true,
  default: () => <div data-testid="cart-item-group" />,
}));

jest.mock('../hooks/useCart');
jest.mock('../hooks/useAuth');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));
jest.mock('../api/BrokerService');

const mockNavigate = useNavigate as jest.Mock;
const mockPurchase = BrokerService.purchaseItems as jest.Mock;
const navSpy = jest.fn();

const clearCart = jest.fn();
const removeFromCart = jest.fn();
const decrementProduct = jest.fn();
const incrementProduct = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  (useCart as jest.Mock).mockReturnValue({
    items: new Map(),
    clearCart,
    removeFromCart,
    decrementProduct,
    incrementProduct,
  });
  (useAuth as jest.Mock).mockReturnValue({ user: null });
  mockNavigate.mockReturnValue(() => {});
  mockNavigate.mockReturnValue(navSpy);
});

describe('Cart', () => {
  it('renders empty-cart state', async () => {
    render(<Cart />);

    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByText('My Cart')).toBeInTheDocument();

    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });

  it('renders items and total when cart has items', async () => {
    const item1 = {
      item: { id: 1, name: 'A', price: 5 },
      shopId: 10,
      quantity: 2,
    };
    const item2 = {
      item: { id: 2, name: 'B', price: 3 },
      shopId: 20,
      quantity: 1,
    };
    const itemsMap = new Map();
    itemsMap.set(10, [item1]);
    itemsMap.set(20, [item2]);

    (useCart as jest.Mock).mockReturnValue({
      items: itemsMap,
      clearCart,
      removeFromCart,
      decrementProduct,
      incrementProduct,
    });
    (useAuth as jest.Mock).mockReturnValue({ user: { username: 'u' } });

    render(<Cart />);

    expect(screen.getByTestId('cart-item-group')).toBeInTheDocument();

    expect(screen.getByText('Total: €13.00')).toBeInTheDocument();

    const purchaseNow = screen.getByRole('button', { name: /purchase now/i });
    expect(purchaseNow).toBeEnabled();

    const clearBtn = screen.getByRole('button', { name: /clear cart/i });
    expect(clearBtn).toBeEnabled();
    fireEvent.click(clearBtn);
    expect(clearCart).toHaveBeenCalled();
  });

  it('handles successful purchase', async () => {
    const item = {
      item: { id: 1, name: 'A', price: 5 },
      shopId: 10,
      quantity: 2,
    };
    const itemsMap = new Map([[10, [item]]]);
    (useCart as jest.Mock).mockReturnValue({
      items: itemsMap,
      clearCart,
      removeFromCart,
      decrementProduct,
      incrementProduct,
    });
    (useAuth as jest.Mock).mockReturnValue({ user: { username: 'u' } });

    mockPurchase.mockResolvedValueOnce({ data: { message: 'Done!' } });
    window.alert = jest.fn();

    render(<Cart />);

    const purchaseNow = screen.getByRole('button', { name: /purchase now/i });
    fireEvent.click(purchaseNow);

    expect(purchaseNow).toBeDisabled();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    await waitFor(() => {
      expect(mockPurchase).toHaveBeenCalledWith([item]);
      expect(window.alert).toHaveBeenCalledWith('Done!');
      expect(clearCart).toHaveBeenCalled();
    });

    expect(screen.getByRole('button', { name: /purchase now/i })).toBeEnabled();
  });

  it('handles purchase failure with BrokerError', async () => {
    const item = {
      item: { id: 1, name: 'A', price: 5 },
      shopId: 10,
      quantity: 2,
    };
    const itemsMap = new Map([[10, [item]]]);
    (useCart as jest.Mock).mockReturnValue({
      items: itemsMap,
      clearCart,
      removeFromCart,
      decrementProduct,
      incrementProduct,
    });
    (useAuth as jest.Mock).mockReturnValue({ user: { username: 'u' } });

    mockPurchase.mockRejectedValueOnce(new BrokerError('Oops'));
    window.alert = jest.fn();

    render(<Cart />);

    fireEvent.click(screen.getByRole('button', { name: /purchase now/i }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('Oops');
      expect(clearCart).not.toHaveBeenCalled();
    });
  });

  it('shows login button and navigates to /signin if user is not logged in', async () => {
    const item = {
      item: { id: 3, name: 'Thingy', price: 5.55 },
      quantity: 1,
      shopId: 1,
    };
    const itemsMap = new Map([[10, [item]]]);

    (useAuth as jest.Mock).mockReturnValue({ user: null });

    (useCart as jest.Mock).mockReturnValue({
      items: itemsMap,
      clearCart,
      removeFromCart,
      decrementProduct,
      incrementProduct,
    });

    render(<Cart />);

    const loginBtn = await screen.findByRole('button', {
      name: /log in to purchase/i,
    });

    expect(loginBtn).toBeInTheDocument();

    fireEvent.click(loginBtn);

    expect(navSpy).toHaveBeenCalledWith('/signin');
  });
});
