const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_STORAGE_KEY = "coin-store-token";

export function getToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

function createApiError(message, status, fieldErrors) {
  const error = new Error(message);
  error.status = status;
  error.fieldErrors = fieldErrors;
  return error;
}

function createHeaders() {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function sendRequest(method, path, body) {
  let response;
  let data;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: createHeaders(),
      // JSON.stringify(undefined) is undefined, so requests without a body send none.
      body: JSON.stringify(body),
    });
    data = await response.json();
  } catch {
    // We get here when the backend is not running or does not answer with JSON.
    throw createApiError("Could not reach the server. Please try again.", 0, {});
  }

  if (!response.ok) {
    throw createApiError(data.message, response.status, data.fieldErrors);
  }

  return data;
}

export function apiGet(path) {
  return sendRequest("GET", path);
}

export function apiPost(path, body) {
  return sendRequest("POST", path, body);
}
