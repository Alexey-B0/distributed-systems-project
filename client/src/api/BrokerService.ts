import API from './api';
import shopItem from '../interfaces/ShopItem';

const BrokerService = {
  getAll: () => API.get('/getAll'),
  getItem: (id: number) => API.get(`/get/${id}`),
  purchaseItems: (items: shopItem[]) => API.post('/purchase', items),
};

export default BrokerService;
