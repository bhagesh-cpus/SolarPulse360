
import React, { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import {
  ClipboardCheck,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Package,
  Eye,
  X,
  Activity,
  Plus,
  Pencil,
  Trash2,
  Save
} from 'lucide-react';
import './QualityInspection.css';

const toArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') return [data];
  return [];
};

const formatNumber = (value) =>
  Number(value || 0).toLocaleString('en-IN');

const formatDate = (value) => {
  if (!value) return 'Not available';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Not available';

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const emptyForm = {
  batch_id: '',
  inspector_name: '',
  inspected_quantity: '',
  passed_quantity: '',
  rejected_quantity: '',
  inspection_status: 'Passed',
  remarks: ''
};

function QualityInspection() {
  const [inspections, setInspections] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingInspection, setEditingInspection] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [inspectionResponse, batchResponse] = await Promise.all([
        api.getQualityInspections(),
        api.getProductionBatches()
      ]);

      setInspections(toArray(inspectionResponse));
      setBatches(toArray(batchResponse));
    } catch (err) {
      console.error('Quality Inspection loading error:', err);
      setError(err.message || 'Unable to load quality inspection data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const batchMap = useMemo(() => {
    return Object.fromEntries(
      batches.map(batch => [batch.id, batch])
    );
  }, [batches]);

  const totalInspected = inspections.reduce(
    (sum, item) => sum + Number(item.inspected_quantity || 0),
    0
  );

  const totalPassed = inspections.reduce(
    (sum, item) => sum + Number(item.passed_quantity || 0),
    0
  );

  const totalRejected = inspections.reduce(
    (sum, item) => sum + Number(item.rejected_quantity || 0),
    0
  );

  const passRate = totalInspected > 0
    ? ((totalPassed / totalInspected) * 100).toFixed(1)
    : '0.0';

  const passedInspections = inspections.filter(
    item => String(item.inspection_status || '').toLowerCase() === 'passed'
  ).length;

  const filteredInspections = inspections.filter(item => {
    const batch = batchMap[item.batch_id];

    const searchable = [
      item.inspector_name,
      item.inspection_status,
      item.remarks,
      item.batch_id,
      batch?.batch_number,
      batch?.batch_code
    ].join(' ').toLowerCase();

    const matchesSearch = searchable.includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' ||
      String(item.inspection_status || '').toLowerCase() ===
      statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const getStatusClass = (status) => {
    const value = String(status || '').toLowerCase();

    if (value === 'passed') return 'qi-status-passed';
    if (value === 'failed' || value === 'rejected') return 'qi-status-failed';

    return 'qi-status-review';
  };

  const getBatchName = (batchId) => {
    const batch = batchMap[batchId];

    return batch?.batch_number ||
      batch?.batch_code ||
      `Batch #${batchId}`;
  };

  const openCreateForm = () => {
    setEditingInspection(null);
    setForm(emptyForm);
    setError('');
    setSuccess('');
    setFormOpen(true);
  };

  const openEditForm = (inspection) => {
    setEditingInspection(inspection);
    setForm({
      batch_id: String(inspection.batch_id),
      inspector_name: inspection.inspector_name || '',
      inspected_quantity: String(inspection.inspected_quantity ?? ''),
      passed_quantity: String(inspection.passed_quantity ?? ''),
      rejected_quantity: String(inspection.rejected_quantity ?? ''),
      inspection_status: inspection.inspection_status || 'Under Review',
      remarks: inspection.remarks || ''
    });
    setSelectedInspection(null);
    setError('');
    setSuccess('');
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingInspection(null);
    setForm(emptyForm);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    const inspected = Number(form.inspected_quantity);
    const passed = Number(form.passed_quantity);
    const rejected = Number(form.rejected_quantity);

    if (!form.batch_id || !form.inspector_name.trim()) {
      setError('Please select a batch and enter the inspector name.');
      return;
    }

    if (
      !Number.isInteger(inspected) ||
      !Number.isInteger(passed) ||
      !Number.isInteger(rejected) ||
      inspected <= 0 ||
      passed < 0 ||
      rejected < 0
    ) {
      setError('Enter valid whole-number quantities. Inspected must be greater than zero.');
      return;
    }

    if (passed + rejected !== inspected) {
      setError('Passed quantity plus rejected quantity must equal inspected quantity.');
      return;
    }

    const payload = {
      batch_id: Number(form.batch_id),
      inspector_name: form.inspector_name.trim(),
      inspected_quantity: inspected,
      passed_quantity: passed,
      rejected_quantity: rejected,
      inspection_status: form.inspection_status,
      remarks: form.remarks.trim() || null
    };

    setSaving(true);

    try {
      if (editingInspection) {
        await api.updateQualityInspection(editingInspection.id, payload);
        setSuccess('Quality inspection updated successfully.');
      } else {
        await api.createQualityInspection(payload);
        setSuccess('Quality inspection created successfully.');
      }

      setFormOpen(false);
      setEditingInspection(null);
      setForm(emptyForm);
      await loadData();
    } catch (err) {
      console.error('Quality inspection save error:', err);
      setError(err.message || 'Unable to save quality inspection.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (inspection) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete QI-${String(inspection.id).padStart(4, '0')}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      await api.deleteQualityInspection(inspection.id);
      setSelectedInspection(null);
      setSuccess('Quality inspection deleted successfully.');
      await loadData();
    } catch (err) {
      console.error('Quality inspection delete error:', err);
      setError(err.message || 'Unable to delete quality inspection.');
    }
  };

  const calculateRate = (passed, inspected) => {
    const total = Number(inspected || 0);
    return total > 0
      ? ((Number(passed || 0) / total) * 100).toFixed(1)
      : '0.0';
  };

  return (
    <div className="qi-page">
      <section className="qi-heading">
        <div>
          <div className="qi-eyebrow">
            <ClipboardCheck size={15} />
            QUALITY ASSURANCE
          </div>

          <h2>Quality Inspection</h2>

          <p>
            Monitor solar panel inspection results, product quality and rejection records.
          </p>
        </div>

        <div className="qi-heading-actions">
          <button
            className="qi-refresh"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={17} className={loading ? 'qi-spin' : ''} />
            Refresh
          </button>

          <button className="qi-add-button" onClick={openCreateForm}>
            <Plus size={18} />
            Create Inspection
          </button>
        </div>
      </section>

      {error && (
        <div className="qi-error">
          <AlertTriangle size={19} />
          <div>
            <strong>Quality Inspection</strong>
            <p>{error}</p>
          </div>
          <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      {success && (
        <div className="qi-success">
          <CheckCircle2 size={19} />
          <span>{success}</span>
          <button onClick={() => setSuccess('')}>Dismiss</button>
        </div>
      )}

      <section className="qi-stats">
        <article className="qi-stat-card">
          <div className="qi-stat-top">
            <span>Total Inspected</span>
            <div className="qi-stat-icon qi-blue">
              <Package size={21} />
            </div>
          </div>
          <h3>{formatNumber(totalInspected)}</h3>
          <p>Solar modules inspected</p>
        </article>

        <article className="qi-stat-card">
          <div className="qi-stat-top">
            <span>Passed Units</span>
            <div className="qi-stat-icon qi-green">
              <CheckCircle2 size={21} />
            </div>
          </div>
          <h3>{formatNumber(totalPassed)}</h3>
          <p>Units meeting quality standards</p>
        </article>

        <article className="qi-stat-card">
          <div className="qi-stat-top">
            <span>Rejected Units</span>
            <div className="qi-stat-icon qi-orange">
              <AlertTriangle size={21} />
            </div>
          </div>
          <h3>{formatNumber(totalRejected)}</h3>
          <p>Units requiring attention</p>
        </article>

        <article className="qi-stat-card">
          <div className="qi-stat-top">
            <span>Quality Pass Rate</span>
            <div className="qi-stat-icon qi-purple">
              <Activity size={21} />
            </div>
          </div>
          <h3>{passRate}%</h3>
          <p>Based on recorded inspection units</p>
        </article>
      </section>

      <section className="qi-panel">
        <div className="qi-panel-heading">
          <div>
            <h3>Inspection Records</h3>
            <p>Quality inspection data retrieved from PostgreSQL</p>
          </div>

          <span className="qi-live">
            <i />
            DATABASE RECORDS
          </span>
        </div>

        <div className="qi-toolbar">
          <div className="qi-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search batch, inspector or remarks..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Passed">Passed</option>
            <option value="Failed">Failed</option>
            <option value="Rejected">Rejected</option>
            <option value="Under Review">Under Review</option>
          </select>
        </div>

        {loading ? (
          <div className="qi-empty">
            <RefreshCw size={25} className="qi-spin" />
            <p>Loading inspection records...</p>
          </div>
        ) : (
          <div className="qi-table-wrap">
            <table className="qi-table">
              <thead>
                <tr>
                  <th>INSPECTION ID</th>
                  <th>PRODUCTION BATCH</th>
                  <th>INSPECTOR</th>
                  <th>INSPECTED</th>
                  <th>PASSED</th>
                  <th>REJECTED</th>
                  <th>PASS RATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredInspections.map(item => {
                  const inspected = Number(item.inspected_quantity || 0);
                  const passed = Number(item.passed_quantity || 0);
                  const rejected = Number(item.rejected_quantity || 0);
                  const rate = calculateRate(passed, inspected);

                  return (
                    <tr key={item.id}>
                      <td>
                        <strong className="qi-id">
                          QI-{String(item.id).padStart(4, '0')}
                        </strong>
                      </td>

                      <td>
                        <strong>{getBatchName(item.batch_id)}</strong>
                        <small className="qi-subtext">
                          Batch ID: {item.batch_id}
                        </small>
                      </td>

                      <td>{item.inspector_name || 'Not assigned'}</td>
                      <td>{formatNumber(inspected)}</td>
                      <td className="qi-good">{formatNumber(passed)}</td>
                      <td className="qi-bad">{formatNumber(rejected)}</td>

                      <td>
                        <div className="qi-rate">
                          <div>
                            <span style={{ width: `${Math.min(Number(rate), 100)}%` }} />
                          </div>
                          <small>{rate}%</small>
                        </div>
                      </td>

                      <td>
                        <span className={`qi-status ${getStatusClass(item.inspection_status)}`}>
                          {item.inspection_status || 'Unknown'}
                        </span>
                      </td>

                      <td>
                        <div className="qi-action-buttons">
                          <button
                            className="qi-view"
                            title="View inspection"
                            onClick={() => setSelectedInspection(item)}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            className="qi-edit"
                            title="Edit inspection"
                            onClick={() => openEditForm(item)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="qi-delete"
                            title="Delete inspection"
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

            {filteredInspections.length === 0 && (
              <div className="qi-empty">
                <ClipboardCheck size={30} />
                <strong>No inspection records found</strong>
                <p>Try changing your search or status filter.</p>
              </div>
            )}
          </div>
        )}

        <div className="qi-table-footer">
          Showing {filteredInspections.length} of {inspections.length} inspection records
        </div>
      </section>

      <section className="qi-summary">
        <div className="qi-summary-icon">
          <ClipboardCheck size={23} />
        </div>

        <div>
          <strong>Quality Assurance Summary</strong>
          <p>
            {passedInspections} inspection records currently have Passed status.
            A total of {formatNumber(totalRejected)} rejected units are recorded
            across all inspections.
          </p>
        </div>
      </section>

      {formOpen && (
        <div className="qi-modal-overlay">
          <div className="qi-modal qi-form-modal">
            <div className="qi-modal-heading">
              <div>
                <span>QUALITY ASSURANCE</span>
                <h3>{editingInspection ? 'Edit Inspection' : 'Create Inspection'}</h3>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="qi-form-grid">
                <label>
                  Production Batch *
                  <select
                    name="batch_id"
                    value={form.batch_id}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Select production batch</option>
                    {batches.map(batch => (
                      <option key={batch.id} value={batch.id}>
                        {getBatchName(batch.id)}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Inspector Name *
                  <input
                    name="inspector_name"
                    value={form.inspector_name}
                    onChange={handleFormChange}
                    placeholder="Enter inspector name"
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Inspected Quantity *
                  <input
                    type="number"
                    name="inspected_quantity"
                    min="1"
                    step="1"
                    value={form.inspected_quantity}
                    onChange={handleFormChange}
                    placeholder="e.g. 100"
                    required
                  />
                </label>

                <label>
                  Passed Quantity *
                  <input
                    type="number"
                    name="passed_quantity"
                    min="0"
                    step="1"
                    value={form.passed_quantity}
                    onChange={handleFormChange}
                    placeholder="e.g. 95"
                    required
                  />
                </label>

                <label>
                  Rejected Quantity *
                  <input
                    type="number"
                    name="rejected_quantity"
                    min="0"
                    step="1"
                    value={form.rejected_quantity}
                    onChange={handleFormChange}
                    placeholder="e.g. 5"
                    required
                  />
                </label>

                <label>
                  Inspection Status *
                  <select
                    name="inspection_status"
                    value={form.inspection_status}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="Passed">Passed</option>
                    <option value="Failed">Failed</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Under Review">Under Review</option>
                  </select>
                </label>

                <label className="qi-form-full">
                  Remarks
                  <textarea
                    name="remarks"
                    value={form.remarks}
                    onChange={handleFormChange}
                    placeholder="Enter inspection remarks (optional)"
                    maxLength={500}
                    rows={3}
                  />
                </label>
              </div>

              <div className="qi-form-hint">
                Pass rate: {calculateRate(form.passed_quantity, form.inspected_quantity)}%
                <span>
                  Passed + Rejected must equal Inspected.
                </span>
              </div>

              <div className="qi-form-actions">
                <button
                  type="button"
                  className="qi-cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="qi-save-button"
                  disabled={saving || batches.length === 0}
                >
                  {saving ? (
                    <RefreshCw size={16} className="qi-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {saving
                    ? 'Saving...'
                    : editingInspection
                      ? 'Update Inspection'
                      : 'Save Inspection'}
                </button>
              </div>

              {batches.length === 0 && (
                <p className="qi-form-warning">
                  No production batches are available. Create a production batch first.
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {selectedInspection && (
        <div
          className="qi-modal-overlay"
          onClick={() => setSelectedInspection(null)}
        >
          <div
            className="qi-modal"
            onClick={event => event.stopPropagation()}
          >
            <div className="qi-modal-heading">
              <div>
                <span>INSPECTION DETAILS</span>
                <h3>QI-{String(selectedInspection.id).padStart(4, '0')}</h3>
              </div>

              <button onClick={() => setSelectedInspection(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="qi-detail-grid">
              <div>
                <small>Production Batch</small>
                <strong>{getBatchName(selectedInspection.batch_id)}</strong>
              </div>

              <div>
                <small>Inspector</small>
                <strong>{selectedInspection.inspector_name || 'Not assigned'}</strong>
              </div>

              <div>
                <small>Inspected Quantity</small>
                <strong>{formatNumber(selectedInspection.inspected_quantity)}</strong>
              </div>

              <div>
                <small>Passed Quantity</small>
                <strong className="qi-good">
                  {formatNumber(selectedInspection.passed_quantity)}
                </strong>
              </div>

              <div>
                <small>Rejected Quantity</small>
                <strong className="qi-bad">
                  {formatNumber(selectedInspection.rejected_quantity)}
                </strong>
              </div>

              <div>
                <small>Pass Rate</small>
                <strong>
                  {calculateRate(
                    selectedInspection.passed_quantity,
                    selectedInspection.inspected_quantity
                  )}%
                </strong>
              </div>

              <div>
                <small>Inspection Status</small>
                <strong>
                  <span className={`qi-status ${getStatusClass(selectedInspection.inspection_status)}`}>
                    {selectedInspection.inspection_status || 'Unknown'}
                  </span>
                </strong>
              </div>

              <div>
                <small>Inspection Date</small>
                <strong>{formatDate(selectedInspection.inspected_at)}</strong>
              </div>

              <div className="qi-detail-full">
                <small>Remarks</small>
                <p>{selectedInspection.remarks || 'No remarks recorded.'}</p>
              </div>
            </div>

            <div className="qi-detail-actions">
              <button
                className="qi-cancel-button"
                onClick={() => setSelectedInspection(null)}
              >
                Close
              </button>

              <button
                className="qi-save-button"
                onClick={() => openEditForm(selectedInspection)}
              >
                <Pencil size={16} />
                Edit Inspection
              </button>

              <button
                className="qi-delete-button"
                onClick={() => handleDelete(selectedInspection)}
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QualityInspection;
