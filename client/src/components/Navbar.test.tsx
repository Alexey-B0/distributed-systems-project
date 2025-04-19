import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom'; // needed as the Navbar uses Link from react-router-dom
import { Navbar } from './Navbar';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('../hooks/useCart', () => ({
  useCart: () => ({
    addToCart: jest.fn(),
    clearCart: jest.fn(),
    removeFromCart: jest.fn(),
    items: [],
  }),
}));

jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    createUser: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
    user: [],
  }),
}));

describe('Navbar', () => {
  it('renders the navbar with shop icon and links', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const logoButton = screen.getByLabelText('logo');
    expect(logoButton).toBeInTheDocument();

    expect(screen.getByText('Shop Front')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Page 1')).toBeInTheDocument();
    expect(screen.getByTestId('cart-button')).toBeInTheDocument();
  });

  it('has correct link href attributes', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const homeLink = screen.getByText('Home').closest('a');
    const page1Link = screen.getByText('Page 1').closest('a');
    const logoLink = screen.getByLabelText('logo').closest('a');
    const cartButton = screen.getByTestId('cart-button');
    cartButton.click();

    expect(homeLink).toHaveAttribute('href', '/');
    expect(page1Link).toHaveAttribute('href', '/page1');
    expect(logoLink).toHaveAttribute('href', '/');

    expect(mockNavigate).toHaveBeenCalledWith('/cart');
  });
});
