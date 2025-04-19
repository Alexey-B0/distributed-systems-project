import { createContext } from 'react';
import User from '../interfaces/User';
import { AxiosResponse } from 'axios';

export type AuthContextType = {
  user: User | null;
  login: (username: string, password: string) => Promise<AxiosResponse | null>;
  logout: () => void;
  createUser: (
    username: string,
    password: string
  ) => Promise<AxiosResponse | null>;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);
