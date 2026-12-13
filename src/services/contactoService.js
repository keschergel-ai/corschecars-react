import { apiFetch } from './apiClient';

export function enviarContacto(contacto, options = {}) {
  return apiFetch('/api/contactos', {
    ...options,
    method: 'POST',
    body: JSON.stringify(contacto)
  });
}
