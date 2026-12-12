import React, { createContext, useContext, useMemo } from 'react';
import { isClientUser } from './authState';
import { useAuthSession } from './useAuthSession';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const authSession = useAuthSession();
  const { role } = authSession;

  const contextValue = useMemo(
    () => ({
      ...authSession,
      isClientUser: isClientUser({ role }),
      isAdmin: role === 'ADMIN',
      isMod: role === 'MOD',
    }),
    [authSession, role]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
