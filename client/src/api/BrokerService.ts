import API from './api';
import ShopItem from '../interfaces/ShopItem';
import User from '../interfaces/User';

const BrokerService = {
  getAll: () => API.get('/getAll'),
  getItem: (id: number) => API.get(`/get/${id}`),
  purchaseItems: (items: ShopItem[]) => API.post('/purchase', items),
  addUser: (user: User) => API.post('/addUser', user),
  verifyUser: (user: User) => API.post('/verifyUser', user),
};

export default BrokerService;
