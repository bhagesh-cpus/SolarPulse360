
import React, { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import './Inventory.css';

import {
  Boxes,
  Package,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Search,
  X,
  Plus,
  Pencil,
  Trash2,
  Warehouse
} from 'lucide-react';

const emptyForm = {
  material_code: '',
  material_name: '',
  category: 'Solar Cell',
  available_quantity: '',
  unit: 'Nos',
  reorder_level: '',
  storage_location: ''
};

function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadInventory = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await api.getInventory();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Inventory loading error:', err);
      setError(err.message || 'Unable to load inventory records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const getQuantity = item =>
    Number(item.available_quantity ?? 0);

  const getReorderLevel = item =>
    Number(item.reorder_level ?? 0);

  const getStatus = item =>
    getQuantity(item) <= getReorderLevel(item)
      ? 'Low Stock'
      : 'Available';

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const searchText = [
        item.material_code,
        item.material_name,
        item.category,
        item.storage_location,
        item.unit
      ].join(' ').toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());
      const status = getStatus(item);

      const matchesFilter =
        filter === 'All' ||
        (filter === 'Low Stock' && status === 'Low Stock') ||
        (filter === 'Available' && status === 'Available');

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const lowStockCount = items.filter(
    item => getStatus(item) === 'Low Stock'
  ).length;

  const totalQuantity = items.reduce(
    (sum, item) => sum + getQuantity(item),
    0
  );

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ ...emptyForm });
    setError('');
    setModalOpen(true);
  };

  const openEditModal = item => {
    setEditingItem(item);

    setForm({
      material_code: item.material_code || '',
      material_name: item.material_name || '',
      category: item.category || 'Other',
      available_quantity: String(getQuantity(item)),
      unit: item.unit || 'Nos',
      reorder_level: String(getReorderLevel(item)),
      storage_location: item.storage_location || ''
    });

    setError('');
    setModalOpen(true);
  };

  const handleChange = event => {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      material_code: form.material_code.trim(),
      material_name: form.material_name.trim(),
      category: form.category,
      available_quantity: Number(form.available_quantity),
      unit: form.unit,
      reorder_level: Number(form.reorder_level),
      storage_location: form.storage_location.trim() || null
    };

    try {
      if (editingItem) {
        await api.updateInventory(editingItem.id, payload);
      } else {
        await api.createInventory(payload);
      }

      setModalOpen(false);
      setForm({ ...emptyForm });
      setEditingItem(null);
      await loadInventory();
    } catch (err) {
      console.error('Inventory save error:', err);
      setError(err.message || 'Unable to save inventory record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async item => {
    const confirmed = window.confirm(
      `Delete inventory item "${item.material_name}"?`
    );

    if (!confirmed) return;

    setError('');

    try {
      await api.deleteInventory(item.id);
      await loadInventory();
    } catch (err) {
      console.error('Inventory delete error:', err);
      setError(err.message || 'Unable to delete inventory item.');
    }
  };

  return (
    <div className="inventory-page">
      <section className="inventory-heading">
        <div>
          <span className="inventory-eyebrow">
            MATERIAL & STOCK CONTROL
          </span>
          <h2>Inventory Management</h2>
          <p>
            Monitor solar manufacturing materials, stock levels and warehouse availability.
          </p>
        </div>

        <div className="inventory-actions">
          <button
            className="inventory-refresh"
            onClick={loadInventory}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button className="inventory-add" onClick={openAddModal}>
            <Plus size={17} />
            Add Material
          </button>
        </div>
      </section>

      {error && (
        <div className="inventory-error">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button onClick={() => setError('')}>
            <X size={16} />
          </button>
        </div>
      )}

      <section className="inventory-stats">
        <article className="inventory-stat">
          <div className="inventory-stat-icon blue">
            <Boxes size={22} />
          </div>
          <span>Total Material Records</span>
          <strong>{items.length}</strong>
          <small>Registered materials</small>
        </article>

        <article className="inventory-stat">
          <div className="inventory-stat-icon purple">
            <Package size={22} />
          </div>
          <span>Total Stock Quantity</span>
          <strong>{totalQuantity.toLocaleString('en-IN')}</strong>
          <small>Across all material records</small>
        </article>

        <article className="inventory-stat">
          <div className="inventory-stat-icon orange">
            <AlertTriangle size={22} />
          </div>
          <span>Low Stock Materials</span>
          <strong>{lowStockCount}</strong>
          <small>At or below reorder level</small>
        </article>

        <article className="inventory-stat">
          <div className="inventory-stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <span>Available Materials</span>
          <strong>
            {items.filter(item => getStatus(item) === 'Available').length}
          </strong>
          <small>Currently available</small>
        </article>
      </section>

      <section className="inventory-directory">
        <div className="inventory-directory-header">
          <div>
            <h3>Material Inventory Directory</h3>
            <p>
              Stock information retrieved from your PostgreSQL database
            </p>
          </div>

          <div className="inventory-search">
            <Search size={17} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search materials..."
            />
          </div>
        </div>

        <div className="inventory-filters">
          {['All', 'Available', 'Low Stock'].map(option => (
            <button
              key={option}
              className={filter === option ? 'active' : ''}
              onClick={() => setFilter(option)}
            >
              {option}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="inventory-empty">
            <RefreshCw size={22} />
            <p>Loading inventory from PostgreSQL...</p>
          </div>
        ) : (
          <div className="inventory-table-wrap">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>MATERIAL</th>
                  <th>CATEGORY</th>
                  <th>QUANTITY</th>
                  <th>REORDER LEVEL</th>
                  <th>LOCATION</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map(item => {
                  const status = getStatus(item);

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="inventory-material">
                          <div className="inventory-material-icon">
                            <Package size={18} />
                          </div>
                          <div>
                            <strong>{item.material_name}</strong>
                            <small>{item.material_code}</small>
                          </div>
                        </div>
                      </td>

                      <td>{item.category || '—'}</td>

                      <td>
                        <strong>
                          {getQuantity(item).toLocaleString('en-IN')}
                        </strong>{' '}
                        {item.unit || 'Nos'}
                      </td>

                      <td>
                        {getReorderLevel(item).toLocaleString('en-IN')}
                      </td>

                      <td>
                        <span className="inventory-location">
                          <Warehouse size={15} />
                          {item.storage_location || 'Not assigned'}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`inventory-status ${
                            status === 'Low Stock' ? 'low' : 'available'
                          }`}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="inventory-row-actions">
                          <button
                            title="Edit material"
                            onClick={() => openEditModal(item)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            title="Delete material"
                            onClick={() => handleDelete(item)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredItems.length === 0 && (
              <div className="inventory-empty">
                <Boxes size={28} />
                <strong>No inventory records found</strong>
                <p>
                  Add a material or change your search and filters.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="inventory-modal-backdrop"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            className="inventory-modal"
            onClick={event => event.stopPropagation()}
          >
            <div className="inventory-modal-header">
              <div>
                <h3>
                  {editingItem ? 'Edit Material' : 'Add New Material'}
                </h3>
                <p>Enter the material details below</p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="inventory-form-grid">
                <label>
                  Material Code
                  <input
                    name="material_code"
                    value={form.material_code}
                    onChange={handleChange}
                    placeholder="e.g. SOL-GLS-001"
                    minLength={2}
                    maxLength={50}
                    required
                  />
                </label>

                <label>
                  Material Name
                  <input
                    name="material_name"
                    value={form.material_name}
                    onChange={handleChange}
                    placeholder="e.g. Tempered Solar Glass"
                    minLength={2}
                    maxLength={150}
                    required
                  />
                </label>

                <label>
                  Material Category
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option>Solar Cell</option>
                    <option>Glass</option>
                    <option>Encapsulant</option>
                    <option>Backsheet</option>
                    <option>Frame</option>
                    <option>Junction Box</option>
                    <option>Electrical Material</option>
                    <option>Packaging</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Available Quantity
                  <input
                    type="number"
                    name="available_quantity"
                    min="0"
                    step="0.01"
                    value={form.available_quantity}
                    onChange={handleChange}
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
                    <option>Nos</option>
                    <option>Kg</option>
                    <option>Meter</option>
                    <option>Roll</option>
                    <option>Liter</option>
                    <option>Box</option>
                    <option>Set</option>
                  </select>
                </label>

                <label>
                  Reorder Level
                  <input
                    type="number"
                    name="reorder_level"
                    min="0"
                    step="0.01"
                    value={form.reorder_level}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Warehouse Location
                  <input
                    name="storage_location"
                    value={form.storage_location}
                    onChange={handleChange}
                    placeholder="e.g. Raw Material Warehouse A"
                    maxLength={150}
                  />
                </label>
              </div>

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="inventory-cancel"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-save"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingItem
                      ? 'Update Material'
                      : 'Save Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
