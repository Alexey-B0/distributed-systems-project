import { ReactNode, useState } from 'react';
import { AuthContext, AuthContextType } from './auth';
import User from '../interfaces/User';
import BrokerService from '../api/BrokerService';
import { parseAxiosError } from '../errors/parseAxiosError';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string) => {
    try {
      const res = await BrokerService.verifyUser({ username, password });

      setUser({ username });
      return res;
    } catch (error) {
      throw parseAxiosError(error, 'login');
    }
  };

  const createUser = async (username: string, password: string) => {
    try {
      const res = await BrokerService.addUser({ username, password });
      setUser({ username });
      return res;
    } catch (error) {
      throw parseAxiosError(error, 'login');
    }
  };

  const logout = () => setUser(null);

  const value: AuthContextType = { user, login, logout, createUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
