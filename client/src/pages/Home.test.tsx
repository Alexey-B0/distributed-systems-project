import { render, screen } from '@testing-library/react';
import Home from '../pages/Home';
import { MemoryRouter } from 'react-router-dom';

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

describe('Home Component', () => {
  it('renders the Navbar component', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText('Shop Front')).toBeInTheDocument();
  });
});
