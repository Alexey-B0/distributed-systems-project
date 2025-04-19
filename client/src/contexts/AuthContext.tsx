import { ReactNode, useState } from 'react';
import { AuthContext, AuthContextType } from './auth';
import User from '../interfaces/User';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string) => {
    // TODO: call API here, integrated with call rather than if both username and password
    if (username && password) {
      setUser({ username, password });
    }
  };

  const createUser = async (username: string, password: string) => {
    if (username && password) {
      setUser({ username, password });
    }
  };

  const logout = () => setUser(null);

  const value: AuthContextType = { user, login, logout, createUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
