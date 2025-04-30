import { render, screen, waitFor } from '@testing-library/react';
import AllProducts from './AllProducts';
import BrokerService from '../api/BrokerService';
import { CartProvider } from '../contexts/CartContext';
import { AuthProvider } from '../contexts/AuthContext';
import { BrowserRouter } from 'react-router-dom';
import { BrokerError } from '../errors/BrokerError';

jest.mock('../api/BrokerService');

describe('AllProducts', () => {
  const mockItems = [
    {
      item: { id: 1, name: 'Product 1', price: 10 },
      shopId: 101,
      quantity: 3,
    },
    {
      item: { id: 2, name: 'Product 2', price: 20 },
      shopId: 102,
      quantity: 1,
    },
  ];

  beforeEach(() => {
    (BrokerService.getAll as jest.Mock).mockResolvedValue(mockItems);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the products page and displays items', async () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <AllProducts />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Products Page')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText('Product 1')).toBeInTheDocument();
      expect(screen.getByText('Product 2')).toBeInTheDocument();
    });
  });

  it('shows an alert when API call fails', async () => {
    window.alert = jest.fn();
    (BrokerService.getAll as jest.Mock).mockRejectedValue(
      new BrokerError('Network error')
    );

    render(
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <AllProducts />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        'A network error has occurred, please check your connection'
      );
    });
  });
});
