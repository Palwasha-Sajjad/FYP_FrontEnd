import { DEMO_MODE, getAuthToken, getStoredSession } from "../auth";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

async function request(path, options = {}) {
  if (DEMO_MODE) {
    if (path === "/api/auth/login") {
      const { email, password } = JSON.parse(options.body);
      if (email.trim().toLowerCase() !== "admin@intelsoc.com" || password !== "IntelSOC@123") {
        throw new Error("Invalid preview email or password.");
      }
      return { token: "preview-only-session", user: { id: 1, name: "Admin User", email: "admin@intelsoc.com", role: "admin" } };
    }
    if (path === "/api/auth/me") return getStoredSession()?.user || null;
    if (options.method && options.method !== "GET") {
      throw new Error("This operation requires the live backend; unavailable in preview mode.");
    }
    if (path === "/health") return { status: "preview" };
    return { rows: [], tables: [] };
  }
  const token = getAuthToken();
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || `Request failed (${response.status})`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  health: () => request("/health"),
  login: (email, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request("/api/auth/me"),
  dashboard: () => request("/api/dashboard"),
  listUsers: () => request("/api/users"),
  createUser: (payload) =>
    request("/api/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateUser: (userId, payload) =>
    request(`/api/users/${userId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteUser: (userId) =>
    request(`/api/users/${userId}`, {
      method: "DELETE",
    }),
  listActions: () => request("/api/actions"),
  listTables: () => request("/api/tables"),
  readTable: (table, limit = 100) => request(`/api/table/${table}?limit=${limit}`),
  getSettings: () => request("/api/settings"),
  saveSetting: (key, value, updatedBy = null) =>
    request(`/api/settings/${key}`, {
      method: "PUT",
      body: JSON.stringify({ value, updatedBy }),
    }),
  createAction: (payload) =>
    request("/api/actions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export default api;
