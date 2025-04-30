import { SyntheticEvent, useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import ShopItem from '../interfaces/ShopItem';
import BrokerService from '../api/BrokerService';
import { Box, Grid } from '@mui/material';
import ItemContainer from '../components/ItemContainer';
import { BrokerError } from '../errors/BrokerError';

const AllProducts = () => {
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [expanded, setExpanded] = useState<number | false>(false);

  const handleChange =
    (panel: number) => (_: SyntheticEvent, isExpanded: boolean) => {
      setExpanded(isExpanded ? panel : false);
    };

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await BrokerService.getAll();
        setShopItems(response);
      } catch (error) {
        if (error instanceof BrokerError) {
            alert(`Error: ${error.message}`);
          alert('A network error has occurred, please check your connection');
        }
      }
    };

    fetchItems();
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
            <ItemContainer
              key={index}
              shopItem={item}
              id={index}
              expanded={expanded}
              handleChange={handleChange}
            />
          ))}
        </Grid>
      </Box>
    </>
  );
};

export default AllProducts;
