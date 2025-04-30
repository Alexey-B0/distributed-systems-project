import axios from 'axios';
import { BrokerError } from './BrokerError';

export const parseAxiosError = (
  error: unknown,
  origin: string
): BrokerError => {
  if (axios.isAxiosError(error)) {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An Axios error occurred';
    return new BrokerError(message, error.response?.status, origin);
  }

  if (error instanceof BrokerError) {
    return error;
  }

  return new BrokerError('Network error occurred', undefined, origin);
};
