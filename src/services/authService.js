import { clearAuthSession } from '../api';
import { apiFetch } from './apiClient';

export function login(credentials, options = {}) {
  return apiFetch('/api/auth/login', {
    ...options,
    method: 'POST',
    body: JSON.stringify(credentials)
  });
}

export function register(details, options = {}) {
  return apiFetch('/api/auth/register', {
    ...options,
    method: 'POST',
    body: JSON.stringify(details)
  });
}

export function getCurrentUser(options = {}) {
  return apiFetch('/api/auth/me', options);
}

export function refreshToken(options = {}) {
  return apiFetch('/api/auth/refresh', {
    ...options,
    method: 'POST'
  });
}

export function logout() {
  clearAuthSession();
}
