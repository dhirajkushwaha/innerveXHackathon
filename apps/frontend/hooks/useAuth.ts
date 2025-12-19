import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'citizen' | 'doctor' | 'hospital' | 'regulator';
  specialty?: string; // For doctors
}

interface UseAuthReturn {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

/**
 * Authentication hook for managing user session
 */
export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (token) {
      // TODO: Fetch user profile from backend
      // For now, set a placeholder user
      setUser({
        id: '1',
        email: 'user@example.com',
        name: 'Demo User',
        role: 'citizen',
      });
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await apiClient.login({ email, password });
      // TODO: Fetch user profile after login
      setUser({
        id: response.data.userId || '1',
        email,
        name: response.data.name || email,
        role: response.data.role || 'citizen',
      });
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    apiClient.logout();
    setUser(null);
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
  };
}

