import { useState, useCallback } from 'react';

interface User {
  _id: string;
  phone: string;
  name: string;
  role: string;
  avatar?: string;
}

// 默认用户（免登录模式）
const DEFAULT_USER: User = {
  _id: 'default',
  phone: '00000000000',
  name: '蓝天救援',
  role: 'admin',
};

export function useAuth() {
  const [user] = useState<User | null>(DEFAULT_USER);

  const login = useCallback(async () => {}, []);
  const register = useCallback(async () => {}, []);
  const logout = useCallback(() => {}, []);

  return { user, loading: false, login, register, logout, isAuthenticated: true };
}

export type { User };
