import React, { createContext, useContext } from 'react';
import type { AuthUser, PendingAuthState } from '../types/auth';

export interface AuthSessionContextValue {
  user: AuthUser | null;
  pendingAuth: PendingAuthState | null;
  setPendingAuth: React.Dispatch<React.SetStateAction<PendingAuthState | null>>;
  setAuthenticatedUser: (user: AuthUser) => void;
  logout: () => void;
}

export const AuthSessionContext = createContext<AuthSessionContextValue | undefined>(undefined);

export function useAuthSession(): AuthSessionContextValue {
  const ctx = useContext(AuthSessionContext);
  if (!ctx) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider');
  }
  return ctx;
}
