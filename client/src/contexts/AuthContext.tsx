import { ReactNode, useState } from 'react';
import { AuthContext, AuthContextType } from './auth';
import User from '../interfaces/User';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string) => {
    // TODO: call API here, integrated with call rather than if both username and password
    if (username && password) {
      setUser({ username });
    }
  };

  const logout = () => setUser(null);

  const value: AuthContextType = { user, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
