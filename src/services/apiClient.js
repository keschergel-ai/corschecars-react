import { API_BASE_URL, getStoredAccessToken } from '../api';

function getErrorMessage(body, status) {
  if (body && typeof body === 'object') {
    if (body.errors && typeof body.errors === 'object') {
      const fieldErrors = Object.entries(body.errors)
        .map(([field, message]) => `${field}: ${message}`)
        .join('; ');
      if (fieldErrors) {
        return fieldErrors;
      }
    }
    if (body.detail) return body.detail;
    if (body.title) return body.title;
    if (body.message) return body.message;
  }

  return `La solicitud falló (${status}).`;
}

function normalizeHeaders(providedHeaders) {
  if (providedHeaders instanceof Headers) {
    return Object.fromEntries(providedHeaders.entries());
  }
  if (Array.isArray(providedHeaders)) {
    return Object.fromEntries(providedHeaders);
  }
  return { ...(providedHeaders || {}) };
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers?.get?.('content-type') || '';
  if (!contentType && typeof response.json === 'function') {
    return response.json();
  }

  if (!contentType.includes('json')) {
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  return response.json();
}

export async function apiFetch(endpoint, options = {}) {
  const headers = normalizeHeaders(options.headers);
  if (!Object.keys(headers).some((name) => name.toLowerCase() === 'content-type')) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getStoredAccessToken();
  if (token && !Object.keys(headers).some((name) => name.toLowerCase() === 'authorization')) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  let body;
  try {
    body = await parseResponse(response);
  } catch {
    if (response.ok) {
      throw new Error('El servidor devolvió una respuesta inválida.');
    }
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(body, response.status));
  }

  return body;
}
