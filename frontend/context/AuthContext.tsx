'use client';
// context/AuthContext.tsx
import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { authAPI } from '@/lib/api';

interface User { id: number; name: string; email: string; role: string; phone?: string; }
interface AuthCtx {
  user: User | null;
  loading: boolean;
  login:    (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  logout:   () => Promise<void>;
  isAdmin:  boolean;
}

const AuthContext = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authAPI.me()
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem('bj_user', JSON.stringify(data.user));
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem('bj_user');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('bj_user', JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, phone?: string) => {
    const { data } = await authAPI.register({ name, email, password, phone });
    localStorage.setItem('bj_user', JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const googleLogin = useCallback(async (credential: string) => {
    const { data } = await authAPI.googleLogin(credential);
    localStorage.setItem('bj_user', JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    await authAPI.logout().catch(() => {});
    localStorage.removeItem('bj_user');
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, googleLogin, logout, isAdmin: user?.role === 'admin' }),
    [user, loading, login, register, googleLogin, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
