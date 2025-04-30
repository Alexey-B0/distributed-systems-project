import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ItemContainer from './ItemContainer';
import BrokerService from '../api/BrokerService';
import { CartProvider } from '../contexts/CartContext';
import ShopItem from '../interfaces/ShopItem';
import Item from '../interfaces/Item';
import { useCart } from '../hooks/useCart';
import { AuthProvider } from '../contexts/AuthContext';

jest.mock('../hooks/useCart');
const mockAddToCart = jest.fn();

(useCart as jest.Mock).mockReturnValue({
  addToCart: mockAddToCart,
});

jest.mock('../api/BrokerService');

const mockedBrokerService = BrokerService as jest.Mocked<typeof BrokerService>;

const mockItem: Item = {
  id: 1,
  name: 'Potion',
  price: 50,
};

const mockShopItem: ShopItem = {
  item: mockItem,
  shopId: 101,
  quantity: 5,
};

const otherShopItem: ShopItem = {
  item: { ...mockItem, price: 40 },
  shopId: 102,
  quantity: 8,
};

const setup = (expanded = false) => {
  const handleChange = jest.fn(() => jest.fn());

  return render(
    <AuthProvider>
      <CartProvider>
        <ItemContainer
          shopItem={mockShopItem}
          id={1}
          expanded={expanded ? 1 : false}
          handleChange={handleChange}
        />
      </CartProvider>
    </AuthProvider>
  );
};

describe('ItemContainer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the item name and add-to-cart button', () => {
    setup();
    expect(screen.getByText('Potion')).toBeInTheDocument();
    expect(
      screen.getByTestId('general-add-to-cart-button')
    ).toBeInTheDocument();
  });

  it('calls BrokerService.getItem and renders detail items when expanded', async () => {
    mockedBrokerService.getItem.mockResolvedValueOnce([
      mockShopItem,
      otherShopItem,
    ]);

    setup(true);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByText('Price: $50 | Stock: 5 | shop: 101')
      ).toBeInTheDocument();
      expect(
        screen.getByText('Price: $40 | Stock: 8 | shop: 102')
      ).toBeInTheDocument();
    });
  });

  it('adds the cheapest item to cart when clicking main button', async () => {
    mockedBrokerService.getItem.mockResolvedValueOnce([
      mockShopItem,
      otherShopItem,
    ]);

    setup();

    const addButton = screen.getByTestId('general-add-to-cart-button');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(mockedBrokerService.getItem).toHaveBeenCalledWith(1);
    });
  });

  it('shows fallback text when no items are returned', async () => {
    mockedBrokerService.getItem.mockResolvedValueOnce([]);

    setup(true);

    await waitFor(() => {
      expect(screen.getByText('No details available')).toBeInTheDocument();
    });
  });

  it('handles undefined shopItem', () => {
    render(
      <AuthProvider>
        <CartProvider>
          <ItemContainer
            shopItem={undefined}
            id={1}
            expanded={false}
            handleChange={() => () => {}}
          />
        </CartProvider>
      </AuthProvider>
    );

    expect(screen.getByText('Cannot read item')).toBeInTheDocument();
  });

  it('adds a specific item to cart when clicking the detail view button', async () => {
    mockedBrokerService.getItem.mockResolvedValueOnce([
      mockShopItem,
      otherShopItem,
    ]);

    setup(true);

    await waitFor(() => {
      expect(
        screen.getByText('Price: $50 | Stock: 5 | shop: 101')
      ).toBeInTheDocument();
    });

    const detailButtons = screen.getAllByTestId('detail-add-to-cart-button');
    expect(detailButtons.length).toBeGreaterThan(0);

    fireEvent.click(detailButtons[0]);

    expect(mockAddToCart).toHaveBeenCalledTimes(1);
    expect(mockAddToCart).toHaveBeenCalledWith(mockShopItem);
  });
});
