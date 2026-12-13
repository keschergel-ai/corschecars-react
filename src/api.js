export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '');

export const TOKEN_EXPIRY_STORAGE_KEY = 'corschecars_token_expires_at';

export function getStoredAccessToken() {
  return typeof localStorage === 'undefined' ? null : localStorage.getItem('token');
}

export function getStoredTokenExpiresAt() {
  const storedExpiry = localStorage.getItem(TOKEN_EXPIRY_STORAGE_KEY);
  if (!storedExpiry) {
    return null;
  }

  const expiresAt = Number(storedExpiry);
  return Number.isFinite(expiresAt) && expiresAt > 0 ? expiresAt : null;
}

export function persistAuthResponse(auth) {
  const expiresIn = Number(auth?.expiresIn);
  if (!auth?.accessToken || !Number.isFinite(expiresIn) || expiresIn <= 0) {
    throw new Error('El servidor devolvió una respuesta de autenticación incompleta.');
  }

  localStorage.setItem('token', auth.accessToken);
  localStorage.setItem(TOKEN_EXPIRY_STORAGE_KEY, String(Date.now() + expiresIn * 1000));
}

export function clearAuthSession() {
  localStorage.removeItem('token');
  localStorage.removeItem(TOKEN_EXPIRY_STORAGE_KEY);
  localStorage.removeItem('corschecars_usuario');
}

export function toSessionUser(profile) {
  if (!profile?.email || !profile?.role) {
    throw new Error('El servidor devolvió un perfil de usuario incompleto.');
  }

  return {
    nombre: profile.email.split('@')[0],
    correo: profile.email,
    rol: profile.role.toLowerCase()
  };
}
