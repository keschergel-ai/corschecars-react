import { apiFetch } from './apiClient';

export function listarVehiculos(options = {}) {
  return apiFetch('/api/vehiculos', options);
}

export function crearVehiculo(vehicle, options = {}) {
  return apiFetch('/api/vehiculos', {
    ...options,
    method: 'POST',
    body: JSON.stringify(vehicle)
  });
}

export function actualizarVehiculo(id, vehicle, options = {}) {
  return apiFetch(`/api/vehiculos/${id}`, {
    ...options,
    method: 'PUT',
    body: JSON.stringify(vehicle)
  });
}

export function eliminarVehiculo(id, options = {}) {
  return apiFetch(`/api/vehiculos/${id}`, {
    ...options,
    method: 'DELETE'
  });
}
