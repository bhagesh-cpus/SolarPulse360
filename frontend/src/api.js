
const API_BASE_URL = "http://localhost:8001";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));

    throw new Error(
      error.detail || `API request failed: ${response.status}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  // ==========================================
  // HEALTH
  // ==========================================

  getHealth: () =>
    apiRequest("/api/health"),

  // ==========================================
  // PRODUCTION LINES
  // ==========================================

  getProductionLines: () =>
    apiRequest("/api/production-lines/"),

  getProductionLine: (id) =>
    apiRequest(`/api/production-lines/${id}`),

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

  // ==========================================
  // PRODUCTS
  // ==========================================

  getProducts: () =>
    apiRequest("/api/products/"),

  getProduct: (id) =>
    apiRequest(`/api/products/${id}`),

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

  // ==========================================
  // PRODUCTION BATCHES
  // ==========================================

  getProductionBatches: () =>
    apiRequest("/api/production-batches/"),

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

  // ==========================================
  // PRODUCTION RECORDS
  // ==========================================

  getProductionRecords: () =>
    apiRequest("/api/production-records/"),

  // ==========================================
  // QUALITY INSPECTIONS
  // ==========================================

  getQualityInspections: () =>
    apiRequest("/api/quality-inspections/"),

  // ==========================================
  // DEFECT RECORDS
  // ==========================================

  getDefectRecords: () =>
    apiRequest("/api/defect-records/"),

  // ==========================================
  // INVENTORY
  // ==========================================

  getInventory: () =>
    apiRequest("/api/inventory/"),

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

  // ==========================================
  // EQUIPMENT
  // ==========================================

  getEquipment: () =>
    apiRequest("/api/equipment/"),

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

  // ==========================================
  // MAINTENANCE RECORDS
  // ==========================================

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




