export const API_BASE_URL = 'http://localhost:8080';

export async function getApiErrorMessage(response) {
  try {
    const body = await response.json();
    return body.detail || body.title || `La solicitud falló (${response.status}).`;
  } catch {
    return `La solicitud falló (${response.status}).`;
  }
}
