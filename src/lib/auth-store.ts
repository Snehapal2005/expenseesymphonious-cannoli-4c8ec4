import { Store } from '@tanstack/store';
import { useStore } from '@tanstack/react-store';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
}

function loadInitialState(): AuthState {
  if (typeof window === 'undefined') return { token: null, user: null };
  try {
    const token = localStorage.getItem('et_token');
    const userStr = localStorage.getItem('et_user');
    return {
      token,
      user: userStr ? JSON.parse(userStr) : null,
    };
  } catch {
    return { token: null, user: null };
  }
}

export const authStore = new Store<AuthState>(loadInitialState());

export function setAuth(token: string, user: AuthUser) {
  localStorage.setItem('et_token', token);
  localStorage.setItem('et_user', JSON.stringify(user));
  authStore.setState(() => ({ token, user }));
}

export function clearAuth() {
  localStorage.removeItem('et_token');
  localStorage.removeItem('et_user');
  authStore.setState(() => ({ token: null, user: null }));
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('et_token');
}

export function useAuth(): AuthState {
  return useStore(authStore, (s) => s);
}
