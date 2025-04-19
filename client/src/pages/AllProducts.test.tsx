import { render, screen, waitFor } from '@testing-library/react';
import AllProducts from '../pages/AllProducts';
import BrokerService from '../api/BrokerService';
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

jest.mock('../api/BrokerService');

describe('AllProducts', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders Navbar, heading and products list after fetching data', async () => {
    const dummyShopItems = [
      {
        item: { id: 1, name: 'Test Product 1', price: 10 },
        shopId: 1,
        quantity: 100,
      },
      {
        item: { id: 2, name: 'Test Product 2', price: 20 },
        shopId: 2,
        quantity: 200,
      },
    ];

    (BrokerService.getAll as jest.Mock).mockResolvedValueOnce({
      data: dummyShopItems,
    });

    render(
      <MemoryRouter>
        <AllProducts />
      </MemoryRouter>
    );

    expect(screen.getByText('Shop Front')).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: /Products Page/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Test Product 1')).toBeInTheDocument();
      expect(screen.getByText('Test Product 2')).toBeInTheDocument();
    });
  });

  it('renders heading with no products if API returns an empty array', async () => {
    (BrokerService.getAll as jest.Mock).mockResolvedValueOnce({ data: [] });

    render(
      <MemoryRouter>
        <AllProducts />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Products Page/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('Test Product 1')).not.toBeInTheDocument();
      expect(screen.queryByText('Test Product 2')).not.toBeInTheDocument();
    });
  });
});
