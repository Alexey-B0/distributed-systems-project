import { ReactNode, useState } from 'react';
import { AuthContext, AuthContextType, User } from './auth';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string) => {
    // TODO: call API here
    if (username && password) {
      setUser({ username });
    }
  };

  const logout = () => setUser(null);

  const value: AuthContextType = { user, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
