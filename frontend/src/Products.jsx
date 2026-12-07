
import { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import "./Products.css";

const emptyForm = {
  product_code: "",
  product_name: "",
  product_type: "Monocrystalline Solar Module",
  power_rating: "",
  unit: "W",
  status: "Active",
};

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await api.getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return products;

    return products.filter((product) =>
      [
        product.product_code,
        product.product_name,
        product.product_type,
        product.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [products, search]);

  const activeCount = products.filter(
    (product) => product.status === "Active"
  ).length;

  const totalCapacity = products.reduce(
    (sum, product) => sum + Number(product.power_rating || 0),
    0
  );

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm({
      product_code: product.product_code || "",
      product_name: product.product_name || "",
      product_type: product.product_type || "",
      power_rating: product.power_rating ?? "",
      unit: product.unit || "W",
      status: product.status || "Active",
    });
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.product_code.trim() ||
      !form.product_name.trim() ||
      !form.product_type.trim() ||
      form.power_rating === "" ||
      Number(form.power_rating) <= 0
    ) {
      setError("Please complete all product fields with a valid power rating.");
      return;
    }

    const payload = {
      product_code: form.product_code.trim(),
      product_name: form.product_name.trim(),
      product_type: form.product_type.trim(),
      power_rating: Number(form.power_rating),
      unit: form.unit,
      status: form.status,
    };

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await api.updateProduct(editingId, payload);
        setMessage("Product updated successfully.");
      } else {
        await api.createProduct(payload);
        setMessage("Product added successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      setError(err.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Delete ${product.product_name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await api.deleteProduct(product.id);
      setMessage("Product deleted successfully.");
      await loadProducts();
    } catch (err) {
      setError(
        err.message ||
        "Unable to delete product. It may be linked to a production batch."
      );
    }
  };

  return (
    <div className="products-page">
      <div className="products-heading">
        <div>
          <span className="products-eyebrow">PRODUCT CATALOG</span>
          <h1>Solar Panel Products</h1>
          <p>
            Manage solar modules, product specifications and manufacturing
            status.
          </p>
        </div>

        <div className="products-actions">
          <button
            className="product-btn secondary"
            onClick={loadProducts}
            disabled={loading}
          >
            ↻ Refresh
          </button>
          <button className="product-btn primary" onClick={openAddForm}>
            + Add Product
          </button>
        </div>
      </div>

      {message && (
        <div className="product-alert success">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && !showForm && (
        <div className="product-alert error">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      <div className="product-stat-grid">
        <div className="product-stat-card">
          <span>Total Products</span>
          <strong>{products.length}</strong>
          <small>Registered solar modules</small>
        </div>

        <div className="product-stat-card">
          <span>Active Products</span>
          <strong>{activeCount}</strong>
          <small>Available for production</small>
        </div>

        <div className="product-stat-card">
          <span>Inactive Products</span>
          <strong>{products.length - activeCount}</strong>
          <small>Currently inactive</small>
        </div>

        <div className="product-stat-card">
          <span>Combined Rated Capacity</span>
          <strong>{totalCapacity.toLocaleString()} W</strong>
          <small>Sum of registered product ratings</small>
        </div>
      </div>

      <div className="products-table-card">
        <div className="products-table-heading">
          <div>
            <h2>Solar Product Directory</h2>
            <p>Product records retrieved from your PostgreSQL database</p>
          </div>

          <input
            className="product-search"
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="products-empty">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            {products.length === 0
              ? "No products found. Add your first solar panel product."
              : "No products match your search."}
          </div>
        ) : (
          <div className="products-table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th>PRODUCT ID</th>
                  <th>PRODUCT CODE</th>
                  <th>PRODUCT NAME</th>
                  <th>PRODUCT TYPE</th>
                  <th>POWER RATING</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>#{product.id}</td>
                    <td>
                      <strong>{product.product_code}</strong>
                    </td>
                    <td>{product.product_name}</td>
                    <td>{product.product_type}</td>
                    <td>
                      {product.power_rating} {product.unit}
                    </td>
                    <td>
                      <span
                        className={`product-status ${
                          product.status?.toLowerCase() === "active"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td>
                      <div className="product-row-actions">
                        <button
                          className="product-edit-btn"
                          onClick={() => openEditForm(product)}
                        >
                          Edit
                        </button>
                        <button
                          className="product-delete-btn"
                          onClick={() => handleDelete(product)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="products-table-footer">
          Showing {filteredProducts.length} of {products.length} products
        </div>
      </div>

      {showForm && (
        <div className="product-modal-backdrop">
          <div className="product-modal">
            <div className="product-modal-header">
              <div>
                <span className="products-eyebrow">
                  MANUFACTURING CATALOG
                </span>
                <h2>
                  {editingId !== null ? "Edit Product" : "Add Solar Product"}
                </h2>
              </div>
              <button
                className="product-modal-close"
                onClick={() => setShowForm(false)}
                type="button"
              >
                ×
              </button>
            </div>

            {error && <div className="product-alert error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <label>
                Product Code *
                <input
                  name="product_code"
                  value={form.product_code}
                  onChange={handleChange}
                  placeholder="Example: SPM-550-M10"
                  required
                />
              </label>

              <label>
                Product Name *
                <input
                  name="product_name"
                  value={form.product_name}
                  onChange={handleChange}
                  placeholder="Example: 550W Mono PERC Solar Panel"
                  required
                />
              </label>

              <label>
                Product Type *
                <select
                  name="product_type"
                  value={form.product_type}
                  onChange={handleChange}
                  required
                >
                  <option value="Monocrystalline Solar Module">
                    Monocrystalline Solar Module
                  </option>
                  <option value="Monocrystalline TOPCon Solar Module">
                    Monocrystalline TOPCon Solar Module
                  </option>
                  <option value="Polycrystalline Solar Module">
                    Polycrystalline Solar Module
                  </option>
                  <option value="Bifacial Solar Module">
                    Bifacial Solar Module
                  </option>
                  <option value="Flexible Solar Module">
                    Flexible Solar Module
                  </option>
                  <option value="Other Solar Module">
                    Other Solar Module
                  </option>
                </select>
              </label>

              <div className="product-form-row">
                <label>
                  Power Rating *
                  <input
                    type="number"
                    name="power_rating"
                    min="1"
                    step="any"
                    value={form.power_rating}
                    onChange={handleChange}
                    placeholder="550"
                    required
                  />
                </label>

                <label>
                  Unit
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                  >
                    <option value="W">W</option>
                    <option value="kW">kW</option>
                  </select>
                </label>
              </div>

              <label>
                Product Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>

              <div className="product-form-actions">
                <button
                  type="button"
                  className="product-btn secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="product-btn primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Product"
                    : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
