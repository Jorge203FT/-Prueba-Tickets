const API_URL = "http://localhost:3000";

export function getToken() {
  return localStorage.getItem("token");
}

export function saveSession(token: string, user: any) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function getUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Error en la solicitud");
  }

  return data;
}

export const api = {
  register: (body: any) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: any) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  config: () => request("/api/config"),

  buyTicket: () =>
    request("/api/tickets/buy", {
      method: "POST",
    }),

  myTickets: (page = 1) => request(`/api/tickets/my?page=${page}`),

  ticketDetail: (id: string) => request(`/api/tickets/${id}`),

  adminStats: () => request("/api/admin/stats"),

  adminSales: (page = 1) => request(`/api/admin/sales?page=${page}`),

  adminUsers: (q = "", page = 1) =>
  request(`/api/admin/users?q=${q}&page=${page}`),

  updateConfig: (body: any) =>
    request("/api/admin/config", {
      method: "PUT",
      body: JSON.stringify(body),
    }),
};