import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import ShopItem from '../interfaces/ShopItem';
import BrokerService from '../api/BrokerService';
import {Box, Grid} from '@mui/material';
import ItemContainer from '../components/ItemContainer';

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
      <Box sx={{ flexgrow: 1 }}>
        <Grid
          container
          spacing={{ xs: 2, md: 3 }}
          columns={{ xs: 4, sm: 8, md: 12 }}
        >
          {shopItems.map((item, index) => (
            <ItemContainer key={index} shopItem={item}/>
          ))}
        </Grid>
      </Box>
    </>
  );
};

export default AllProducts;
