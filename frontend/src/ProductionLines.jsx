
import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Factory,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  MapPin,
  Activity,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

import { api } from './api';
import './ProductionLines.css';

function ProductionLines() {
  const [lines, setLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingLine, setEditingLine] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const emptyForm = {
    line_name: '',
    location: '',
    status: 'Active'
  };

  const [form, setForm] = useState(emptyForm);

  async function loadLines() {
    try {
      setLoading(true);
      setError('');

      const data = await api.getProductionLines();
      setLines(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      setError(err.message || 'Unable to load production lines.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLines();
  }, []);

  function openAddForm() {
    setEditingLine(null);
    setForm(emptyForm);
    setError('');
    setSuccess('');
    setShowForm(true);
  }

  function openEditForm(line) {
    setEditingLine(line);
    setForm({
      line_name: line.line_name || '',
      location: line.location || '',
      status: line.status || 'Active'
    });
    setError('');
    setSuccess('');
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingLine(null);
    setForm(emptyForm);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.line_name.trim()) {
      setError('Please enter a production line name.');
      return;
    }

    if (!form.location.trim()) {
      setError('Please enter the production line location.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = {
        line_name: form.line_name.trim(),
        location: form.location.trim(),
        status: form.status
      };

      if (editingLine) {
        await api.updateProductionLine(editingLine.id, payload);
        setSuccess('Production line updated successfully.');
      } else {
        await api.createProductionLine(payload);
        setSuccess('Production line created successfully.');
      }

      closeForm();
      await loadLines();

      setSuccess(
        editingLine
          ? 'Production line updated successfully.'
          : 'Production line created successfully.'
      );
    } catch (err) {
      setError(err.message || 'Unable to save production line.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(line) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${line.line_name}"?`
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await api.deleteProductionLine(line.id);
      setSuccess('Production line deleted successfully.');

      await loadLines();
    } catch (err) {
      setError(
        err.message ||
        'Unable to delete this production line. It may be linked to other records.'
      );
    }
  }

  const filteredLines = lines.filter(line => {
    const searchable = [
      line.line_name,
      line.location,
      line.status
    ].join(' ').toLowerCase();

    return searchable.includes(search.toLowerCase());
  });

  const activeCount = lines.filter(
    line => String(line.status).toLowerCase() === 'active'
  ).length;

  const inactiveCount = lines.length - activeCount;

  return (
    <div className="content production-lines-page">
      <section className="production-lines-heading">
        <div>
          <div className="production-lines-label">
            <span className="online-dot" />
            MANUFACTURING OPERATIONS
          </div>

          <h2>Production Lines</h2>

          <p>
            Manage manufacturing lines and monitor their operational status.
          </p>
        </div>

        <div className="production-lines-actions">
          <button
            className="outline-button"
            onClick={loadLines}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="primary-button"
            onClick={openAddForm}
          >
            <Plus size={17} />
            Add Production Line
          </button>
        </div>
      </section>

      {error && (
        <div className="production-message error-message">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {success && (
        <div className="production-message success-message">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}

      <section className="production-line-metrics">
        <article className="production-line-metric">
          <div className="production-line-metric-icon blue">
            <Factory size={21} />
          </div>
          <div>
            <span>Total Production Lines</span>
            <strong>{lines.length}</strong>
          </div>
        </article>

        <article className="production-line-metric">
          <div className="production-line-metric-icon green">
            <Activity size={21} />
          </div>
          <div>
            <span>Active Lines</span>
            <strong>{activeCount}</strong>
          </div>
        </article>

        <article className="production-line-metric">
          <div className="production-line-metric-icon orange">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Inactive Lines</span>
            <strong>{inactiveCount}</strong>
          </div>
        </article>
      </section>

      <section className="panel production-lines-panel">
        <div className="production-lines-toolbar">
          <div>
            <h3>Manufacturing Line Directory</h3>
            <p>Production line records from your PostgreSQL database</p>
          </div>

          <div className="production-lines-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search production lines..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="production-lines-empty">
            <RefreshCw size={25} />
            <p>Loading production lines...</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="production-lines-table">
              <thead>
                <tr>
                  <th>LINE ID</th>
                  <th>PRODUCTION LINE</th>
                  <th>LOCATION</th>
                  <th>STATUS</th>
                  <th>CREATED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredLines.map(line => (
                  <tr key={line.id}>
                    <td>
                      <strong className="production-line-id">
                        #{line.id}
                      </strong>
                    </td>

                    <td>
                      <div className="production-line-name">
                        <span className="production-line-table-icon">
                          <Factory size={17} />
                        </span>
                        <strong>{line.line_name}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="production-line-location">
                        <MapPin size={14} />
                        {line.location || 'Not specified'}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`production-line-status ${
                          String(line.status).toLowerCase() === 'active'
                            ? 'active'
                            : 'inactive'
                        }`}
                      >
                        {line.status || 'Unknown'}
                      </span>
                    </td>

                    <td>
                      {line.created_at
                        ? new Date(line.created_at).toLocaleDateString('en-IN')
                        : '—'}
                    </td>

                    <td>
                      <div className="production-line-actions">
                        <button
                          className="line-action-button edit"
                          title="Edit production line"
                          onClick={() => openEditForm(line)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="line-action-button delete"
                          title="Delete production line"
                          onClick={() => handleDelete(line)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredLines.length === 0 && (
              <div className="production-lines-empty">
                <Factory size={30} />
                <strong>No production lines found</strong>
                <p>
                  {search
                    ? 'Try another search term.'
                    : 'Add your first production line to get started.'}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="production-lines-footer">
          Showing {filteredLines.length} of {lines.length} production lines
        </div>
      </section>

      {showForm && (
        <div className="production-modal-overlay">
          <div className="production-modal">
            <div className="production-modal-heading">
              <div>
                <h3>
                  {editingLine
                    ? 'Edit Production Line'
                    : 'Add Production Line'}
                </h3>
                <p>
                  Enter the manufacturing line information below.
                </p>
              </div>

              <button
                className="production-modal-close"
                onClick={closeForm}
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="line_name">Production Line Name</label>
              <input
                id="line_name"
                name="line_name"
                value={form.line_name}
                onChange={handleChange}
                placeholder="e.g. Solar Panel Manufacturing Line B"
                required
              />

              <label htmlFor="location">Manufacturing Location</label>
              <input
                id="location"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Manufacturing Hall B"
                required
              />

              <label htmlFor="status">Operational Status</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Maintenance">Maintenance</option>
              </select>

              {error && (
                <div className="production-message error-message">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div className="production-modal-actions">
                <button
                  type="button"
                  className="outline-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingLine
                      ? 'Update Production Line'
                      : 'Save Production Line'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductionLines;
