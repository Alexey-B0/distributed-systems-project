import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import ShopItem from '../interfaces/ShopItem';
import BrokerService from '../api/BrokerService';

const AllProducts = () => {
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);

  useEffect(() => {
    BrokerService.getAll()
      .then((res) => setShopItems(res.data))
      .catch(console.error);
  }, []);

  return (
    <>
      <Navbar />
      <h1>Products Page</h1>
      <ul>
        {shopItems.map((item) => (
          <li key={item.shopId}>
            {item.item.name} - {item.quantity} in stock
          </li>
        ))}
      </ul>
    </>
  );
};

export default AllProducts;
