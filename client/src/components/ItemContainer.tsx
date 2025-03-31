import {
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Button,
} from '@mui/material';
import ShopItem from '../interfaces/ShopItem';
import { ExpandMore } from '@mui/icons-material';
import { SyntheticEvent, useEffect, useState } from 'react';
import BrokerService from '../api/BrokerService';

const ItemContainer = ({
  shopItem,
  id,
  expanded,
  handleChange,
}: ItemContainerProps) => {
  const [SpecifiedItems, setSpecifiedItems] = useState<ShopItem[] | undefined>(
    undefined
  );
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (expanded === id && shopItem?.item.id) {
      setLoading(true);
      BrokerService.getItem(shopItem.item.id)
        .then((res) => {
          setSpecifiedItems(res.data);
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
        >
          <Typography component="span">{shopItem.item.name} </Typography>
          <Button
            sx={{ marginLeft: 'auto' }}
            variant="outlined"
            color="primary"
            onClick={(e) => e.stopPropagation()}
          >
            Press me
          </Button>
        </AccordionSummary>
        <AccordionDetails>
          {loading ? (
            <CircularProgress size={24} />
          ) : SpecifiedItems ? (
            <List>
              {SpecifiedItems.map((item, index) => (
                <ListItem
                  key={index}
                  secondaryAction={
                    <Button
                      size="small"
                      endIcon
                      variant="outlined"
                      color="primary"
                    >
                      Press me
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
