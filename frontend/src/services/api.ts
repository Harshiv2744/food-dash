const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : "http://localhost:8080/api";

function getToken(): string | null {
  return localStorage.getItem("token");
}

function getRefreshToken(): string | null {
  return localStorage.getItem("refreshToken");
}

let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

async function tryRefresh(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  if (isRefreshing) {
    return new Promise((resolve) => {
      refreshQueue.push(resolve);
    });
  }

  isRefreshing = true;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error("Refresh failed");

    const newToken: string = json.data.token;
    localStorage.setItem("token", newToken);
    refreshQueue.forEach((cb) => cb(newToken));
    refreshQueue = [];
    return newToken;
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth:logout"));
    return null;
  } finally {
    isRefreshing = false;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

  // Auto-refresh on 401
  if (res.status === 401 && retry) {
    const newToken = await tryRefresh();
    if (newToken) {
      return request<T>(endpoint, options, false);
    }
    throw new Error("Session expired. Please log in again.");
  }

  const text = await res.text();
  const json = text ? JSON.parse(text) : {};

  if (!res.ok || !json.success) {
    throw new Error(json.message || `Request failed with status ${res.status}`);
  }
  return json.data as T;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (body: {
    name: string;
    email: string;
    password: string;
    phone: string;
    role: string;
  }) => request<{ token: string; user: any }>("/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: any }>("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  me: () => request<any>("/auth/me"),

  verifyEmail: (email: string) =>
    request<void>("/auth/forgot-password/verify", { method: "POST", body: JSON.stringify({ email }) }),

  resetPassword: (email: string, newPassword: string) =>
    request<void>("/auth/reset-password", { method: "POST", body: JSON.stringify({ email, newPassword }) }),

  updateProfile: (body: { name: string; phone: string; address?: string; email?: string; savedAddresses?: string }) =>
    request<{ token: string; refreshToken: string; user: any }>("/auth/profile", { method: "PUT", body: JSON.stringify(body) }),

  refresh: (refreshToken: string) =>
    request<{ token: string; refreshToken: string; user: any }>("/auth/refresh", { method: "POST", body: JSON.stringify({ refreshToken }) }),

  logout: (refreshToken: string) =>
    request<void>("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }),
};

// ── Restaurants ───────────────────────────────────────────────────────────────
export const restaurantApi = {
  getAll: () => request<any[]>("/restaurants"),
  search: (params: { search?: string; cuisine?: string; minRating?: number }) => {
    const q = new URLSearchParams();
    if (params.search)    q.set("search", params.search);
    if (params.cuisine)   q.set("cuisine", params.cuisine);
    if (params.minRating) q.set("minRating", String(params.minRating));
    return request<any[]>(`/restaurants/search?${q.toString()}`);
  },
  getById: (id: number) => request<any>(`/restaurants/${id}`),
  getMy: () => request<any[]>("/restaurants/my"),
  rate: (id: number, stars: number) =>
    request<number>(`/restaurants/${id}/rate`, { method: "POST", body: JSON.stringify({ stars }) }),
  getMyRating: (id: number) =>
    request<number | null>(`/restaurants/${id}/my-rating`),
  create: (body: any) =>
    request<any>("/restaurants", { method: "POST", body: JSON.stringify(body) }),
  update: (id: number, body: any) =>
    request<any>(`/restaurants/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id: number) =>
    request<void>(`/restaurants/${id}`, { method: "DELETE" }),
};

// ── Menu ──────────────────────────────────────────────────────────────────────
export const menuApi = {
  getByRestaurant: (restaurantId: number) =>
    request<any[]>(`/menu/restaurant/${restaurantId}`),
  create: (body: any) =>
    request<any>("/menu", { method: "POST", body: JSON.stringify(body) }),
  update: (id: number, body: any) =>
    request<any>(`/menu/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delete: (id: number) =>
    request<void>(`/menu/${id}`, { method: "DELETE" }),
};

// ── Cart ──────────────────────────────────────────────────────────────────────
export const cartApi = {
  get: () => request<any>("/cart"),
  add: (menuItemId: number, quantity: number) =>
    request<any>("/cart/add", { method: "POST", body: JSON.stringify({ menuItemId, quantity }) }),
  remove: (cartItemId: number) =>
    request<any>(`/cart/remove/${cartItemId}`, { method: "DELETE" }),
  update: (cartItemId: number, quantity: number) =>
    request<any>(`/cart/update/${cartItemId}?quantity=${quantity}`, { method: "PUT" }),
  clear: () => request<void>("/cart/clear", { method: "DELETE" }),
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const orderApi = {
  place: (body: { deliveryAddress: string; paymentMethod: string }) =>
    request<any>("/orders", { method: "POST", body: JSON.stringify(body) }),
  myOrders: () => request<any[]>("/orders/my-orders"),
  getById: (id: number) => request<any>(`/orders/${id}`),
  pay: (id: number) => request<any>(`/orders/${id}/pay`, { method: "PUT" }),
  cancel: (id: number) => request<any>(`/orders/${id}/cancel`, { method: "PUT" }),
  updateStatus: (id: number, status: string) =>
    request<any>(`/orders/${id}/status?status=${status}`, { method: "PUT" }),
  getAll: () => request<any[]>("/orders"),
  filter: (status: string) => request<any[]>(`/orders/filter?status=${status}`),
  restaurantOrders: () => request<any[]>("/orders/restaurant"),
  deliveryOrders: () => request<any[]>("/orders/delivery"),
};

// ── Payments ──────────────────────────────────────────────────────────────────
export const paymentApi = {
  getByOrder: (orderId: number) => request<any>(`/payments/order/${orderId}`),
};

// ── Delivery ──────────────────────────────────────────────────────────────────
export const deliveryApi = {
  active: () => request<any[]>("/delivery/active"),
  history: () => request<any[]>("/delivery/history"),
  updateStatus: (orderId: number, status: string) =>
    request<any>(`/delivery/${orderId}/status?status=${status}`, { method: "PUT" }),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminApi = {
  getUsers: () => request<any[]>("/admin/users"),
  deleteUser: (id: number) => request<void>(`/admin/users/${id}`, { method: "DELETE" }),
  updateUser: (id: number, body: { name: string; email: string; phone: string; address?: string; role: string }) =>
    request<any>(`/admin/users/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  getRestaurants: () => request<any[]>("/admin/restaurants"),
  createRestaurant: (body: any) =>
    request<any>("/admin/restaurants", { method: "POST", body: JSON.stringify(body) }),
  updateRestaurant: (id: number, body: any) =>
    request<any>(`/restaurants/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  getAnalytics: () => request<any>("/admin/analytics"),
};
