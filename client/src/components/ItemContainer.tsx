import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Button,
    CircularProgress,
    Grid,
    List,
    ListItem,
    ListItemText,
    Typography,
} from '@mui/material';
import ShopItem from '../interfaces/ShopItem';
import {ExpandMore} from '@mui/icons-material';
import {SyntheticEvent, useEffect, useState} from 'react';
import BrokerService from '../api/BrokerService';
import {useCart} from '../hooks/useCart';

const ItemContainer = ({
  shopItem,
  id,
  expanded,
  handleChange,
}: ItemContainerProps) => {
  const [specifiedItems, setSpecifiedItems] = useState<ShopItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { addToCart } = useCart();

  const addCheapest = async (e: SyntheticEvent) => {
    e.stopPropagation();
    if (shopItem?.item.id) {
      const res = await BrokerService.getItem(shopItem.item.id);
      const items = res;

      if (items.length > 0) {
        const cheapestItem = items.reduce(
          (lowest: ShopItem, current: ShopItem) =>
            current.item.price < lowest.item.price ? current : lowest
        );
        addToCart(cheapestItem);
      }
    }
  };

  useEffect(() => {
    if (expanded === id && shopItem?.item.id) {
      setLoading(true);
      BrokerService.getItem(shopItem.item.id)
        .then((res) => {
          setSpecifiedItems(res);
          res.forEach((shopItem) => {
            const key = `totalStock-${shopItem.shopId}-${shopItem.item.id}`;
            sessionStorage.removeItem(key);
            sessionStorage.setItem(key, String(shopItem.quantity));
          });
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [expanded, id, shopItem]);

  return shopItem ? (
    <Grid size={{ xs: 2, sm: 4, md: 4 }}>
      <Accordion expanded={expanded === id} onChange={handleChange(id)}>
        <AccordionSummary
          expandIcon={<ExpandMore />}
          aria-label="Expand"
          aria-controls="p1-content"
          id="p1-header"
          component="div"
        >
          <Typography component="span">{shopItem.item.name} </Typography>
          <Button
            data-testid="general-add-to-cart-button"
            sx={{ marginLeft: 'auto' }}
            variant="outlined"
            color="primary"
            onClick={(e) => addCheapest(e)}
          >
            Add to Cart
          </Button>
        </AccordionSummary>
        <AccordionDetails>
          {loading ? (
            <CircularProgress size={24} />
          ) : specifiedItems.length > 0 ? (
            <List>
              {specifiedItems.map((item, index) => (
                <ListItem
                  key={index}
                  secondaryAction={
                    <Button
                      data-testid="detail-add-to-cart-button"
                      size="small"
                      endIcon
                      variant="outlined"
                      color="primary"
                      sx={{ marginLeft: 'auto' }}
                      onClick={() => {
                        addToCart(item);
                      }}
                    >
                      Add to Cart
                    </Button>
                  }
                >
                  <ListItemText
                    primary={item.item.name}
                    secondary={`Price: $${item.item.price} | Stock: ${item.quantity} | shop: ${item.shopId}`}
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography>No details available</Typography>
          )}
        </AccordionDetails>
      </Accordion>
    </Grid>
  ) : (
    <Typography>Cannot read item</Typography>
  );
};

type ItemContainerProps = {
  shopItem: ShopItem | undefined;
  id: number;
  expanded: number | false;
  handleChange: (
    panel: number
  ) => (event: SyntheticEvent, isExpanded: boolean) => void;
};

export default ItemContainer;
