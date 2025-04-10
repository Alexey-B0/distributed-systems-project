import BrokerService from './BrokerService';
import API from './api';
import ShopItem from '../interfaces/ShopItem';

jest.mock('./api');

describe('BrokerService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch all items successfully with getAll', async () => {
    const mockResponseData = [
      { item: { id: 1, name: 'Item 1', price: 10 }, shopId: 1, quantity: 100 },
      { item: { id: 2, name: 'Item 2', price: 20 }, shopId: 2, quantity: 200 },
    ];

    (API.get as jest.Mock).mockResolvedValueOnce({ data: mockResponseData });

    const response = await BrokerService.getAll();

    expect(API.get).toHaveBeenCalledWith('/getAll');
    expect(response.data).toEqual(mockResponseData);
  });

  it('should fetch a single item by ID successfully with getItem', async () => {
    const mockItemId = 1;
    const mockResponseData = {
      item: { id: mockItemId, name: 'Item 1', price: 10 },
      shopId: 1,
      quantity: 100,
    };

    (API.get as jest.Mock).mockResolvedValueOnce({ data: mockResponseData });

    const response = await BrokerService.getItem(mockItemId);

    expect(API.get).toHaveBeenCalledWith(`/get/${mockItemId}`);
    expect(response.data).toEqual(mockResponseData);
  });

  it('should post items successfully with purchaseItems', async () => {
    const mockItems: ShopItem[] = [
      { item: { id: 1, name: 'Item 1', price: 10 }, shopId: 1, quantity: 2 },
      { item: { id: 2, name: 'Item 2', price: 20 }, shopId: 2, quantity: 3 },
    ];

    (API.post as jest.Mock).mockResolvedValueOnce({ data: { success: true } });

    const response = await BrokerService.purchaseItems(mockItems);

    expect(API.post).toHaveBeenCalledWith('/purchase', mockItems);
    expect(response.data.success).toBe(true);
  });

  it('should handle failure gracefully when getAll is called', async () => {
    (API.get as jest.Mock).mockRejectedValueOnce(new Error('Failed to fetch'));

    await expect(BrokerService.getAll()).rejects.toThrow('Failed to fetch');

    expect(API.get).toHaveBeenCalledWith('/getAll');
  });

  it('should handle failure gracefully when getItem is called', async () => {
    const mockItemId = 1;

    (API.get as jest.Mock).mockRejectedValueOnce(
      new Error('Failed to fetch item')
    );

    await expect(BrokerService.getItem(mockItemId)).rejects.toThrow(
      'Failed to fetch item'
    );

    expect(API.get).toHaveBeenCalledWith(`/get/${mockItemId}`);
  });

  it('should handle failure gracefully when purchaseItems is called', async () => {
    const mockItems: ShopItem[] = [
      { item: { id: 1, name: 'Item 1', price: 10 }, shopId: 1, quantity: 2 },
    ];

    (API.post as jest.Mock).mockRejectedValueOnce(
      new Error('Failed to purchase items')
    );

    await expect(BrokerService.purchaseItems(mockItems)).rejects.toThrow(
      'Failed to purchase items'
    );

    expect(API.post).toHaveBeenCalledWith('/purchase', mockItems);
  });
});
