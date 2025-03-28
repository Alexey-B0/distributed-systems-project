import { Grid } from '@mui/material';
import ShopItem from '../interfaces/ShopItem';

const ItemContainer = ({ shopItem }: {shopItem: ShopItem}) => {
    return (
        <Grid size={{ xs: 2, sm: 4, md: 4 }}>
            {shopItem ? shopItem.item.name + '\'s in stock: ' + shopItem.quantity : 'Cannot read item'}
        </Grid>
    )
};

export default ItemContainer;
