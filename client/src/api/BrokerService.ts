import API from './api';

const BrokerService = {
  getAll: () => API.get('/getAll'),
  getItem: (id: number) => API.get(`/get/${id}`),
};

export default BrokerService;
