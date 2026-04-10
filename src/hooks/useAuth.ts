import { useState, useEffect, useCallback } from 'react';
import type { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    // Check for stored session
    const storedUser = localStorage.getItem('we_radio_user');
    if (storedUser) {
      try {
        setState({
          user: JSON.parse(storedUser),
          isAuthenticated: true,
          isLoading: false,
        });
      } catch {
        localStorage.removeItem('we_radio_user');
        setState(prev => ({ ...prev, isLoading: false }));
      }
    } else {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const login = useCallback(async (email: string, role: UserRole) => {
    // In production, this would be an API call
    setState(prev => ({ ...prev, isLoading: true }));
    await new Promise(resolve => setTimeout(resolve, 800));

    const user: User = {
      id: `user-${Date.now()}`,
      email,
      displayName: role === 'admin' ? 'Admin User' : 'DJ Host',
      role,
      createdAt: new Date(),
    };

    localStorage.setItem('we_radio_user', JSON.stringify(user));
    setState({
      user,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('we_radio_user');
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  return {
    ...state,
    login,
    logout,
    isAdmin: state.user?.role === 'admin',
    isDJ: state.user?.role === 'dj',
  };
}
