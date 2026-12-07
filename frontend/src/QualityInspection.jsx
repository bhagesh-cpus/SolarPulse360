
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
  Activity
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

function QualityInspection() {
  const [inspections, setInspections] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedInspection, setSelectedInspection] = useState(null);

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
      batch?.batch_number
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

        <button className="qi-refresh" onClick={loadData} disabled={loading}>
          <RefreshCw size={17} className={loading ? 'qi-spin' : ''} />
          Refresh
        </button>
      </section>

      {error && (
        <div className="qi-error">
          <AlertTriangle size={19} />
          <div>
            <strong>Unable to load inspection records</strong>
            <p>{error}</p>
          </div>
          <button onClick={loadData}>Retry</button>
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
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredInspections.map(item => {
                  const batch = batchMap[item.batch_id];

                  const inspected = Number(item.inspected_quantity || 0);
                  const passed = Number(item.passed_quantity || 0);
                  const rejected = Number(item.rejected_quantity || 0);

                  const rate = inspected > 0
                    ? ((passed / inspected) * 100).toFixed(1)
                    : '0.0';

                  return (
                    <tr key={item.id}>
                      <td>
                        <strong className="qi-id">
                          QI-{String(item.id).padStart(4, '0')}
                        </strong>
                      </td>

                      <td>
                        <strong>{batch?.batch_number || `Batch #${item.batch_id}`}</strong>
                        <small className="qi-subtext">
                          Batch ID: {item.batch_id}
                        </small>
                      </td>

                      <td>{item.inspector_name || 'Not assigned'}</td>

                      <td>{formatNumber(inspected)}</td>

                      <td className="qi-good">
                        {formatNumber(passed)}
                      </td>

                      <td className="qi-bad">
                        {formatNumber(rejected)}
                      </td>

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
                        <button
                          className="qi-view"
                          title="View inspection details"
                          onClick={() => setSelectedInspection(item)}
                        >
                          <Eye size={17} />
                        </button>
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
                <strong>
                  {batchMap[selectedInspection.batch_id]?.batch_number ||
                    `Batch #${selectedInspection.batch_id}`}
                </strong>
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
                <small>Inspection Status</small>
                <strong>
                  <span className={`qi-status ${getStatusClass(selectedInspection.inspection_status)}`}>
                    {selectedInspection.inspection_status || 'Unknown'}
                  </span>
                </strong>
              </div>

              <div className="qi-detail-full">
                <small>Inspection Date</small>
                <strong>{formatDate(selectedInspection.inspected_at)}</strong>
              </div>

              <div className="qi-detail-full">
                <small>Remarks</small>
                <p>{selectedInspection.remarks || 'No remarks recorded.'}</p>
              </div>
            </div>

            <button
              className="qi-close-button"
              onClick={() => setSelectedInspection(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default QualityInspection;
