import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Navbar } from '../components/Navbar';
import { BrowserRouter } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

jest.mock('../hooks/useCart');
jest.mock('../hooks/useAuth');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Navbar', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);
  });

  it('renders basic navigation links', () => {
    (useCart as jest.Mock).mockReturnValue({ items: new Map() });
    (useAuth as jest.Mock).mockReturnValue({ user: null, logout: jest.fn() });

    renderWithRouter(<Navbar />);

    expect(screen.getByText(/home/i)).toBeInTheDocument();
    expect(screen.getByText(/products/i)).toBeInTheDocument();
    expect(screen.getByText(/sign in/i)).toBeInTheDocument();
  });

  it('shows username and logout when user is logged in', () => {
    (useCart as jest.Mock).mockReturnValue({ items: new Map() });
    (useAuth as jest.Mock).mockReturnValue({
      user: { username: 'johndoe' },
      logout: jest.fn(),
    });

    renderWithRouter(<Navbar />);

    expect(screen.getByText(/hello, johndoe/i)).toBeInTheDocument();
    expect(screen.getByText(/log out/i)).toBeInTheDocument();
  });

  it('calls logout when logout button is clicked', () => {
    const mockLogout = jest.fn();
    (useCart as jest.Mock).mockReturnValue({
      items: new Map(),
      clearCart: jest.fn(),
    });
    (useAuth as jest.Mock).mockReturnValue({
      user: { username: 'johndoe' },
      logout: mockLogout,
    });

    renderWithRouter(<Navbar />);
    fireEvent.click(screen.getByText(/log out/i));
    expect(mockLogout).toHaveBeenCalled();
  });

  it('calculates correct cart size and shows in badge', () => {
    const mockItems = new Map();
    mockItems.set(1, [
      { item: { id: 1, name: 'Item 1', price: 10 }, quantity: 2, shopId: 1 },
    ]);
    mockItems.set(2, [
      { item: { id: 2, name: 'Item 2', price: 20 }, quantity: 3, shopId: 2 },
    ]);

    (useCart as jest.Mock).mockReturnValue({ items: mockItems });
    (useAuth as jest.Mock).mockReturnValue({ user: null, logout: jest.fn() });

    renderWithRouter(<Navbar />);

    const badge = screen.getByText('5');
    expect(badge).toBeInTheDocument();
  });

  it('navigates to cart when cart icon is clicked', () => {
    (useCart as jest.Mock).mockReturnValue({ items: new Map() });
    (useAuth as jest.Mock).mockReturnValue({ user: null, logout: jest.fn() });

    renderWithRouter(<Navbar />);
    const cartButton = screen.getByTestId('cart-button');

    fireEvent.click(cartButton);
    expect(mockNavigate).toHaveBeenCalledWith('/cart');
  });
});
