import React, { useState } from 'react';
import { authService } from '../../features/auth/services/authService';
import { AuthSessionContext } from '../../hooks/useAuthSession';
import type { AuthUser, PendingAuthState } from '../../types/auth';

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => authService.getStoredUser());
  const [pendingAuth, setPendingAuth] = useState<PendingAuthState | null>(null);

  const setAuthenticatedUser = (nextUser: AuthUser) => {
    setUser(nextUser);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setPendingAuth(null);
  };

  return (
    <AuthSessionContext.Provider
      value={{
        user,
        pendingAuth,
        setPendingAuth,
        setAuthenticatedUser,
        logout,
      }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}
