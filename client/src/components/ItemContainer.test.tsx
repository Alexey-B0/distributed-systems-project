import { render, screen, waitFor } from '@testing-library/react';
import { SyntheticEvent } from 'react';
import ItemContainer from './ItemContainer';
import BrokerService from '../api/BrokerService';

jest.mock('../api/BrokerService');

const dummyHandleChange: (
  panel: number
) => (event: SyntheticEvent, isExpanded: boolean) => void =
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (_panel: number) =>
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    (_event: SyntheticEvent, _isExpanded: boolean): void => {};

const dummyShopItem = {
  item: { id: 1, name: 'Test Item', price: 20 },
  shopId: 1,
  quantity: 100,
};

describe('ItemContainer', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('displays "Cannot read item" when shopItem is undefined', () => {
    render(
      <ItemContainer
        shopItem={undefined}
        id={0}
        expanded={false}
        handleChange={dummyHandleChange}
      />
    );
    expect(screen.getByText('Cannot read item')).toBeInTheDocument();
  });

  it('renders shop item details when expanded and API call succeeds', async () => {
    // Dummy response data matching your interfaces.
    const dummyResponseData = [
      {
        item: { id: 0, name: 'Detail Item', price: 10 },
        quantity: 100,
        shopId: 1,
      },
    ];
    (BrokerService.getItem as jest.Mock).mockResolvedValueOnce({
      data: dummyResponseData,
    });

    render(
      <ItemContainer
        shopItem={dummyShopItem}
        id={0}
        expanded={0}
        handleChange={dummyHandleChange}
      />
    );

    expect(screen.getByText('Test Item')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Press me/i })
    ).toBeInTheDocument();

    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    );

    expect(screen.getByText('Detail Item')).toBeInTheDocument();
    expect(
      screen.getByText('Price: $10 | Stock: 100 | shop: 1')
    ).toBeInTheDocument();
  });

  it('renders fallback message when details are not available after loading', async () => {
    (BrokerService.getItem as jest.Mock).mockResolvedValueOnce({
      data: undefined,
    });

    render(
      <ItemContainer
        shopItem={dummyShopItem}
        id={1}
        expanded={1}
        handleChange={dummyHandleChange}
      />
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    );

    expect(screen.getByText('No details available')).toBeInTheDocument();
  });
});
