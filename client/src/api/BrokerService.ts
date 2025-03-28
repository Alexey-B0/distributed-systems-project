import API from './api';
import ShopItem from '../interfaces/ShopItem';

const BrokerService = {
  getAll: () => API.get('/getAll'),
  getItem: (id: number) => API.get(`/get/${id}`),
  purchaseItems: (items: ShopItem[]) => API.post('/purchase', items),
};

export default BrokerService;
