import { render, screen } from '@testing-library/react';
import CartItemGroup from './CartItemGroup';
import type ShopItem from '../interfaces/ShopItem';

describe('CartItemGroup', () => {
  const sampleEntries: [number, ShopItem[]][] = [
    [
      10,
      [
        { item: { id: 1, name: 'A', price: 1 }, shopId: 10, quantity: 2 },
        { item: { id: 2, name: 'B', price: 2 }, shopId: 10, quantity: 3 },
      ],
    ],
    [20, [{ item: { id: 3, name: 'C', price: 3 }, shopId: 20, quantity: 1 }]],
  ];

  const removeFromCart = jest.fn();
  const decrementProduct = jest.fn();
  const incrementProduct = jest.fn();

  it('renders one group list per shop entry with correct headers', () => {
    const itemsMap = new Map(sampleEntries);
    const { container } = render(
      <CartItemGroup
        items={itemsMap}
        isLoading={false}
        removeFromCart={removeFromCart}
        decrementProduct={decrementProduct}
        incrementProduct={incrementProduct}
      />
    );

    const topUl = container.querySelector('ul');
    expect(topUl).toBeTruthy();
    expect(topUl!.children.length).toBe(sampleEntries.length);

    sampleEntries.forEach(([shopId]) => {
      expect(screen.getByText(`Shop ID: ${shopId}`)).toBeInTheDocument();
    });
  });

  it('renders a nested list (from CartItem) under each group', () => {
    const itemsMap = new Map(sampleEntries);
    const { container } = render(
      <CartItemGroup
        items={itemsMap}
        isLoading={false}
        removeFromCart={removeFromCart}
        decrementProduct={decrementProduct}
        incrementProduct={incrementProduct}
      />
    );

    const topUl = container.querySelector('ul');
    const groupLis = Array.from(topUl!.children);
    groupLis.forEach((li) => {
      expect(li.querySelector('ul')).toBeInTheDocument();
    });
  });
});
