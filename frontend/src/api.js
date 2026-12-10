
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://solarpulse360-backend.onrender.com"
).replace(/\/+$/, "");

const TOKEN_KEY = "solarpulse_access_token";

// GET SAVED LOGIN TOKEN
function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// SAVE LOGIN TOKEN
function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

// LOGOUT
function logout() {
  localStorage.removeItem(TOKEN_KEY);
}

// COMMON API REQUEST
async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && options.body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));

    if (response.status === 401) {
      throw new Error("Session expired. Please log in again.");
    }

    throw new Error(
      error.detail || `API request failed: ${response.status}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// AUTHENTICATION
async function login(email, password) {
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!data.access_token) {
    throw new Error("Login failed. Access token was not received.");
  }

  saveToken(data.access_token);

  return data;
}

// GET CURRENT LOGGED-IN USER
const getCurrentUser = () => apiRequest("/api/auth/me");

// IMAGE UPLOAD
async function uploadDefectImage(file) {
  const token = getToken();

  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/api/defect-records/upload-image`,
    {
      method: "POST",
      headers,
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.detail || `Image upload failed: ${response.status}`
    );
  }

  return response.json();
}

export const api = {
  // AUTHENTICATION
  login,
  getCurrentUser,
  logout,
  getToken,

  // HEALTH
  getHealth: () => apiRequest("/api/health"),

  // PRODUCTION LINES
  getProductionLines: () => apiRequest("/api/production-lines/"),
  getProductionLine: (id) => apiRequest(`/api/production-lines/${id}`),
  createProductionLine: (data) =>
    apiRequest("/api/production-lines/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateProductionLine: (id, data) =>
    apiRequest(`/api/production-lines/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteProductionLine: (id) =>
    apiRequest(`/api/production-lines/${id}`, {
      method: "DELETE",
    }),

  // PRODUCTS
  getProducts: () => apiRequest("/api/products/"),
  getProduct: (id) => apiRequest(`/api/products/${id}`),
  createProduct: (data) =>
    apiRequest("/api/products/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateProduct: (id, data) =>
    apiRequest(`/api/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteProduct: (id) =>
    apiRequest(`/api/products/${id}`, {
      method: "DELETE",
    }),

  // PRODUCTION BATCHES
  getProductionBatches: () => apiRequest("/api/production-batches/"),
  getProductionBatch: (id) =>
    apiRequest(`/api/production-batches/${id}`),
  createProductionBatch: (data) =>
    apiRequest("/api/production-batches/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateProductionBatch: (id, data) =>
    apiRequest(`/api/production-batches/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteProductionBatch: (id) =>
    apiRequest(`/api/production-batches/${id}`, {
      method: "DELETE",
    }),

  // PRODUCTION RECORDS
  getProductionRecords: () =>
    apiRequest("/api/production-records/"),

  // QUALITY INSPECTIONS
  getQualityInspections: () =>
    apiRequest("/api/quality-inspections/"),
  getQualityInspection: (id) =>
    apiRequest(`/api/quality-inspections/${id}`),
  createQualityInspection: (data) =>
    apiRequest("/api/quality-inspections/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateQualityInspection: (id, data) =>
    apiRequest(`/api/quality-inspections/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteQualityInspection: (id) =>
    apiRequest(`/api/quality-inspections/${id}`, {
      method: "DELETE",
    }),

  // DEFECT RECORDS
  getDefectRecords: () =>
    apiRequest("/api/defect-records/"),
  createDefectRecord: (data) =>
    apiRequest("/api/defect-records/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateDefectRecord: (id, data) =>
    apiRequest(`/api/defect-records/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteDefectRecord: (id) =>
    apiRequest(`/api/defect-records/${id}`, {
      method: "DELETE",
    }),

  uploadDefectImage,

  // INVENTORY
  getInventory: () => apiRequest("/api/inventory/"),
  getInventoryItem: (id) =>
    apiRequest(`/api/inventory/${id}`),
  createInventory: (data) =>
    apiRequest("/api/inventory/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateInventory: (id, data) =>
    apiRequest(`/api/inventory/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteInventory: (id) =>
    apiRequest(`/api/inventory/${id}`, {
      method: "DELETE",
    }),

  // EQUIPMENT
  getEquipment: () => apiRequest("/api/equipment/"),
  getEquipmentById: (id) =>
    apiRequest(`/api/equipment/${id}`),
  createEquipment: (data) =>
    apiRequest("/api/equipment/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateEquipment: (id, data) =>
    apiRequest(`/api/equipment/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteEquipment: (id) =>
    apiRequest(`/api/equipment/${id}`, {
      method: "DELETE",
    }),

  // MAINTENANCE RECORDS
  getMaintenanceRecords: () =>
    apiRequest("/api/maintenance-records/"),
  getMaintenanceRecord: (id) =>
    apiRequest(`/api/maintenance-records/${id}`),
  createMaintenanceRecord: (data) =>
    apiRequest("/api/maintenance-records/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateMaintenanceRecord: (id, data) =>
    apiRequest(`/api/maintenance-records/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteMaintenanceRecord: (id) =>
    apiRequest(`/api/maintenance-records/${id}`, {
      method: "DELETE",
    }),
};

export default api;
