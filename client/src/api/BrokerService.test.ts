import BrokerService from './BrokerService';
import API from './api';
import { BrokerError } from '../errors/BrokerError';
import { AxiosError } from 'axios';
import User from '../interfaces/User';

jest.mock('./api');

const mockGet = API.get as jest.Mock;
const mockPost = API.post as jest.Mock;
const mockPut = API.put as jest.Mock;
const mockDelete = API.delete as jest.Mock;

const mockItem = {
  id: 1,
  name: 'Potion',
  price: 50,
};

const mockShopItem = {
  item: mockItem,
  shopId: 101,
  quantity: 10,
};

const mockUser: User = {
  username: 'Bob',
};

const mockRoot = {
  _links: {
    browseItems: { href: '/items' },
    purchase: { href: '/purchase' },
    getItem: { href: '/items/{itemId}' },
    addUser: { href: '/users' },
    verifyUser: { href: '/verify' },
    addToCart: { href: '/addToCart/{userId}' },
    removeFromCart: { href: '/removeFromCart/{userId}' },
    getCart: { href: '/getCart/{userId}' },
    emptyCart: { href: '/emptyCart/{userId}' },
  },
};

beforeEach(() => {
  jest.clearAllMocks();
  mockGet.mockImplementation((url: string) => {
    if (url === '') {
      return Promise.resolve({ data: mockRoot });
    }
    if (url.startsWith('/items') || url.startsWith('/getCart')) {
      return Promise.resolve({
        data: {
          _embedded: {
            shopItemList: [mockShopItem],
          },
        },
      });
    }
    return Promise.resolve({ data: {} });
  });

  mockPost.mockResolvedValue({ data: { success: true } });
  mockPut.mockResolvedValue({ data: { success: true } });
  mockDelete.mockResolvedValue({ data: { success: true } });
});

describe('BrokerService', () => {
  it('fetches all items', async () => {
    const items = await BrokerService.getAll();
    expect(items).toEqual([mockShopItem]);
    expect(mockGet).toHaveBeenCalledWith('');
    expect(mockGet).toHaveBeenCalledWith('/items');
  });

  it('purchases items', async () => {
    const response = await BrokerService.purchaseItems([mockShopItem]);
    expect(response).toEqual({ data: { success: true } });
    expect(mockPost).toHaveBeenCalledWith('/purchase', [mockShopItem]);
  });

  it('gets a specific item by ID', async () => {
    const itemId = 1;
    const items = await BrokerService.getItem(itemId);
    expect(items).toEqual([mockShopItem]);
    expect(mockGet).toHaveBeenCalledWith('/items/1');
  });

  it('adds a user', async () => {
    const user = { username: 'Ash Ketchum' };
    const response = await BrokerService.addUser(user as User);
    expect(response).toEqual({ data: { success: true } });
    expect(mockPost).toHaveBeenCalledWith('/users', user);
  });

  it('verifies a user', async () => {
    const user = { username: 'Misty' };
    const response = await BrokerService.verifyUser(user as User);
    expect(response).toEqual({ data: { success: true } });
    expect(mockPost).toHaveBeenCalledWith('/verify', user);
  });

  it('throws BrokerError when required link is missing', async () => {
    const rootWithoutLink = {
      _links: {},
    };

    mockGet.mockResolvedValueOnce({ data: rootWithoutLink });

    await expect(BrokerService.getAll()).rejects.toThrow(BrokerError);
  });

  it('handles Axios errors gracefully', async () => {
    const axiosError = {
      isAxiosError: true,
      response: {
        data: { message: 'Server exploded' },
        status: 500,
        statusText: 'Internal Server Error',
        headers: {},
        config: {},
      },
      message: 'Request failed',
    } as unknown as AxiosError;

    mockGet.mockRejectedValueOnce(axiosError);

    await expect(BrokerService.getAll()).rejects.toThrow('Server exploded');
  });

  it('adds an item to the cart', async () => {
    await BrokerService.addToCart(mockShopItem, mockUser);
    expect(mockPost).toHaveBeenCalledWith('/addToCart/Bob', mockShopItem);
  });

  it('removes an item from the cart', async () => {
    await BrokerService.removeFromCart(mockShopItem, mockUser);
    expect(mockPut).toHaveBeenCalledWith('/removeFromCart/Bob', mockShopItem);
  });

  it('gets the user cart', async () => {
    const cart = await BrokerService.getCart(mockUser);
    expect(cart).toEqual([mockShopItem]);
    expect(mockGet).toHaveBeenCalledWith('/getCart/Bob');
  });

  it('empties the user cart', async () => {
    await BrokerService.emptyCart(mockUser);
    expect(mockDelete).toHaveBeenCalledWith('/emptyCart/Bob');
  });
});
