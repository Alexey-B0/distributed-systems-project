import { createContext } from 'react';
import User from '../interfaces/User';
import { AxiosResponse } from 'axios';

export type AuthContextType = {
  user: User | null;
  login: (
    username: string,
    password: string
  ) => Promise<AxiosResponse | undefined>;
  logout: () => void;
  createUser: (
    username: string,
    password: string
  ) => Promise<AxiosResponse | undefined>;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);
