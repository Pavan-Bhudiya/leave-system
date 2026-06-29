'use client';

import { getMe, logout as apiLogout } from './api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ADMIN';
}

export function getUser(): User | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const cached = sessionStorage.getItem('user');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {}
  }
  return null;
}

export async function getCurrentUser(): Promise<User | null> {
  if (typeof window === 'undefined') return null;
  try {
    const user = await getMe();
    sessionStorage.setItem('user', JSON.stringify(user));
    return user;
  } catch {
    return null;
  }
}

export function logout() {
  sessionStorage.removeItem('user');
  apiLogout();
}