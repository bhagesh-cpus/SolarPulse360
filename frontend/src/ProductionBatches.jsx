
import React, { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import './ProductionBatches.css';

const initialForm = {
  batch_number: '',
  product_id: '',
  production_line_id: '',
  planned_quantity: '',
  actual_quantity: 0,
  status: 'Planned'
};

function ProductionBatches() {
  const [batches, setBatches] = useState([]);
  const [products, setProducts] = useState([]);
  const [lines, setLines] = useState([]);
  const [records, setRecords] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [batchData, productData, lineData, recordData] =
        await Promise.all([
          api.getProductionBatches(),
          api.getProducts(),
          api.getProductionLines(),
          api.getProductionRecords()
        ]);

      setBatches(Array.isArray(batchData) ? batchData : []);
      setProducts(Array.isArray(productData) ? productData : []);
      setLines(Array.isArray(lineData) ? lineData : []);
      setRecords(Array.isArray(recordData) ? recordData : []);
    } catch (err) {
      setError(err.message || 'Unable to load production batches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const productMap = useMemo(
    () => Object.fromEntries(products.map(item => [item.id, item])),
    [products]
  );

  const lineMap = useMemo(
    () => Object.fromEntries(lines.map(item => [item.id, item])),
    [lines]
  );

  const actualByBatch = useMemo(() => {
    return records.reduce((result, record) => {
      const id = record.batch_id;
      result[id] = (result[id] || 0) +
        Number(record.produced_quantity || 0);
      return result;
    }, {});
  }, [records]);

  const filteredBatches = batches.filter(batch => {
    const product = productMap[batch.product_id];
    const line = lineMap[batch.production_line_id];

    const searchable = [
      batch.batch_number,
      product?.product_name,
      product?.product_code,
      line?.line_name,
      batch.status
    ].join(' ').toLowerCase();

    return searchable.includes(search.toLowerCase());
  });

  const totalPlanned = batches.reduce(
    (sum, item) => sum + Number(item.planned_quantity || 0), 0
  );

  const totalActual = batches.reduce(
    (sum, item) => sum + Number(actualByBatch[item.id] || 0), 0
  );

  const completedBatches = batches.filter(
    item => String(item.status).toLowerCase() === 'completed'
  ).length;

  const activeBatches = batches.filter(item =>
    ['in progress', 'in-progress', 'running'].includes(
      String(item.status).toLowerCase()
    )
  ).length;

  const getProgress = batch => {
    const actual = Number(actualByBatch[batch.id] || 0);
    const planned = Number(batch.planned_quantity || 0);

    return planned > 0
      ? Math.min(100, Math.round((actual / planned) * 100))
      : 0;
  };

  const openAddModal = () => {
    setEditingBatch(null);
    setForm(initialForm);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = batch => {
    setEditingBatch(batch);

    setForm({
      batch_number: batch.batch_number || '',
      product_id: String(batch.product_id || ''),
      production_line_id: String(batch.production_line_id || ''),
      planned_quantity: String(batch.planned_quantity ?? ''),
      actual_quantity: Number(batch.actual_quantity || 0),
      status: batch.status || 'Planned'
    });

    setError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingBatch(null);
    setForm(initialForm);
    setError('');
  };

  const handleChange = event => {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      batch_number: form.batch_number.trim(),
      product_id: Number(form.product_id),
      production_line_id: Number(form.production_line_id),
      planned_quantity: Number(form.planned_quantity),
      actual_quantity: Number(form.actual_quantity || 0),
      status: form.status
    };

    if (
      !payload.batch_number ||
      !payload.product_id ||
      !payload.production_line_id ||
      !Number.isFinite(payload.planned_quantity) ||
      payload.planned_quantity <= 0
    ) {
      setError('Please enter a batch number, select a product and line, and enter a valid planned quantity.');
      setSaving(false);
      return;
    }

    try {
      if (editingBatch) {
        await api.updateProductionBatch(editingBatch.id, payload);
      } else {
        await api.createProductionBatch(payload);
      }

      closeModal();
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to save production batch.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async batch => {
    const confirmed = window.confirm(
      `Delete production batch ${batch.batch_number}? Related production records, inspections or defects may prevent deletion.`
    );

    if (!confirmed) return;

    try {
      setError('');
      await api.deleteProductionBatch(batch.id);
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to delete production batch.');
    }
  };

  const statusClass = status => {
    const value = String(status || '').toLowerCase();

    if (value === 'completed') return 'batch-status completed';
    if (value === 'in progress' || value === 'running') return 'batch-status running';
    if (value === 'cancelled') return 'batch-status cancelled';

    return 'batch-status planned';
  };

  return (
    <div className="batches-page">
      <div className="batches-heading">
        <div>
          <span className="batches-eyebrow">MANUFACTURING OPERATIONS</span>
          <h2>Production Batches</h2>
          <p>Plan, monitor and manage solar panel manufacturing batches.</p>
        </div>

        <div className="batches-actions">
          <button className="batch-secondary-button" onClick={loadData}>
            ↻ Refresh
          </button>
          <button className="batch-primary-button" onClick={openAddModal}>
            + Create Batch
          </button>
        </div>
      </div>

      {error && !modalOpen && (
        <div className="batch-error">{error}</div>
      )}

      <div className="batch-stats">
        <div className="batch-stat-card">
          <span>Total Batches</span>
          <strong>{batches.length}</strong>
          <small>Registered production batches</small>
        </div>

        <div className="batch-stat-card">
          <span>Active Batches</span>
          <strong>{activeBatches}</strong>
          <small>Currently in production</small>
        </div>

        <div className="batch-stat-card">
          <span>Completed Batches</span>
          <strong>{completedBatches}</strong>
          <small>Successfully completed</small>
        </div>

        <div className="batch-stat-card">
          <span>Actual Production</span>
          <strong>{totalActual.toLocaleString('en-IN')}</strong>
          <small>Units recorded in production</small>
        </div>
      </div>

      <section className="batch-directory">
        <div className="batch-directory-heading">
          <div>
            <h3>Production Batch Directory</h3>
            <p>Production batch records retrieved from PostgreSQL</p>
          </div>

          <div className="batch-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search batches..."
            />
          </div>
        </div>

        <div className="batch-table-wrap">
          <table className="batch-table">
            <thead>
              <tr>
                <th>BATCH ID</th>
                <th>PRODUCT</th>
                <th>PRODUCTION LINE</th>
                <th>PLANNED</th>
                <th>ACTUAL</th>
                <th>PROGRESS</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredBatches.map(batch => {
                const product = productMap[batch.product_id];
                const line = lineMap[batch.production_line_id];
                const actual = Number(actualByBatch[batch.id] || 0);
                const progress = getProgress(batch);

                return (
                  <tr key={batch.id}>
                    <td>
                      <strong className="batch-number">
                        {batch.batch_number}
                      </strong>
                      <small>#{batch.id}</small>
                    </td>

                    <td>
                      <strong>{product?.product_name || `Product #${batch.product_id}`}</strong>
                      <small>{product?.product_code || 'Product details unavailable'}</small>
                    </td>

                    <td>
                      <strong>{line?.line_name || `Line #${batch.production_line_id}`}</strong>
                      <small>{line?.location || 'Manufacturing facility'}</small>
                    </td>

                    <td>{Number(batch.planned_quantity || 0).toLocaleString('en-IN')}</td>

                    <td>{actual.toLocaleString('en-IN')}</td>

                    <td>
                      <div className="batch-progress">
                        <div className="batch-progress-track">
                          <span style={{ width: `${progress}%` }} />
                        </div>
                        <small>{progress}%</small>
                      </div>
                    </td>

                    <td>
                      <span className={statusClass(batch.status)}>
                        {batch.status}
                      </span>
                    </td>

                    <td>
                      <div className="batch-row-actions">
                        <button onClick={() => openEditModal(batch)}>
                          Edit
                        </button>
                        <button
                          className="batch-delete-button"
                          onClick={() => handleDelete(batch)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {!loading && filteredBatches.length === 0 && (
            <div className="batch-empty">
              {batches.length === 0
                ? 'No production batches registered yet.'
                : 'No batches match your search.'}
            </div>
          )}

          {loading && (
            <div className="batch-empty">Loading production batch records...</div>
          )}
        </div>

        <div className="batch-table-footer">
          Showing {filteredBatches.length} of {batches.length} production batches
        </div>
      </section>

      <section className="batch-summary">
        <div>
          <span>Total Planned Quantity</span>
          <strong>{totalPlanned.toLocaleString('en-IN')} units</strong>
        </div>
        <div>
          <span>Total Actual Quantity</span>
          <strong>{totalActual.toLocaleString('en-IN')} units</strong>
        </div>
        <div>
          <span>Overall Production Progress</span>
          <strong>
            {totalPlanned > 0
              ? Math.round((totalActual / totalPlanned) * 100)
              : 0}%
          </strong>
        </div>
      </section>

      {modalOpen && (
        <div className="batch-modal-overlay">
          <div className="batch-modal">
            <div className="batch-modal-heading">
              <div>
                <span>MANUFACTURING OPERATIONS</span>
                <h3>{editingBatch ? 'Edit Production Batch' : 'Create Production Batch'}</h3>
              </div>

              <button type="button" onClick={closeModal}>×</button>
            </div>

            {error && <div className="batch-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <label>
                Batch Number *
                <input
                  name="batch_number"
                  value={form.batch_number}
                  onChange={handleChange}
                  placeholder="Example: SPB-2026-002"
                  required
                />
              </label>

              <label>
                Solar Panel Product *
                <select
                  name="product_id"
                  value={form.product_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select product</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.product_code} — {product.product_name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Production Line *
                <select
                  name="production_line_id"
                  value={form.production_line_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select production line</option>
                  {lines.map(line => (
                    <option key={line.id} value={line.id}>
                      {line.line_name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="batch-form-grid">
                <label>
                  Planned Quantity *
                  <input
                    type="number"
                    name="planned_quantity"
                    min="1"
                    value={form.planned_quantity}
                    onChange={handleChange}
                    placeholder="1000"
                    required
                  />
                </label>

                <label>
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </label>
              </div>

              <p className="batch-form-note">
                Actual production is calculated from recorded production entries.
              </p>

              <div className="batch-modal-actions">
                <button
                  type="button"
                  className="batch-secondary-button"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="batch-primary-button"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editingBatch ? 'Update Batch' : 'Create Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductionBatches;
