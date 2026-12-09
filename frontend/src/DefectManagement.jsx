
import React, { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import {
  AlertTriangle,
  Plus,
  RefreshCw,
  Search,
  Eye,
  X,
  ClipboardList,
  Save,
} from "lucide-react";
import "./DefectManagement.css";

const initialForm = {
  batch_id: "",
  defect_type: "",
  defect_quantity: 1,
  severity: "Medium",
  root_cause: "",
  corrective_action: "",
  status: "Open",
};

function DefectManagement() {
  const [defects, setDefects] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedDefect, setSelectedDefect] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [defectData, batchData] = await Promise.all([
        api.getDefectRecords(),
        api.getProductionBatches(),
      ]);

      setDefects(Array.isArray(defectData) ? defectData : []);
      setBatches(Array.isArray(batchData) ? batchData : []);
    } catch (err) {
      setError(err.message || "Unable to load defect records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getBatchNumber = (batchId) => {
    const batch = batches.find(
      (item) => Number(item.id) === Number(batchId)
    );

    return batch?.batch_number || `Batch #${batchId}`;
  };

  const getStatus = (defect) =>
    defect.status || defect.defect_status || "Under Review";

  const getSeverity = (defect) =>
    defect.severity || "Not Specified";

  const getDefectType = (defect) =>
    defect.defect_type || defect.defect_name || "Unspecified Defect";

  const getQuantity = (defect) =>
    Number(defect.defect_quantity ?? defect.quantity ?? 0);

  const filteredDefects = useMemo(() => {
    return defects.filter((defect) => {
      const searchText = [
        defect.id,
        getDefectType(defect),
        getBatchNumber(defect.batch_id),
        getSeverity(defect),
        getStatus(defect),
      ].join(" ").toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        getStatus(defect).toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [defects, batches, search, statusFilter]);

  const totalUnits = defects.reduce(
    (sum, defect) => sum + getQuantity(defect),
    0
  );

  const openCount = defects.filter(
    (defect) => getStatus(defect).toLowerCase() === "open"
  ).length;

  const resolvedCount = defects.filter(
    (defect) => getStatus(defect).toLowerCase() === "resolved"
  ).length;

  const highSeverityCount = defects.filter(
    (defect) => getSeverity(defect).toLowerCase() === "high"
  ).length;

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "resolved" || value === "closed") {
      return "dm-status-resolved";
    }
    if (value === "open") return "dm-status-open";
    return "dm-status-review";
  };

  const getSeverityClass = (severity) => {
    const value = String(severity || "").toLowerCase();

    if (value === "critical") return "dm-severity-critical";
    if (value === "high") return "dm-severity-high";
    if (value === "medium") return "dm-severity-medium";
    if (value === "low") return "dm-severity-low";
    return "dm-severity-normal";
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "defect_quantity" ? value : value,
    }));
  };

  const handleCreateDefect = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.batch_id) {
      setError("Please select a production batch.");
      return;
    }

    if (!form.defect_type.trim()) {
      setError("Please enter a defect type.");
      return;
    }

    if (!form.root_cause.trim() || !form.corrective_action.trim()) {
      setError("Please enter both root cause and corrective action.");
      return;
    }

    const quantity = Number(form.defect_quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Defect quantity must be a whole number greater than zero.");
      return;
    }

    const payload = {
      batch_id: Number(form.batch_id),
      defect_type: form.defect_type.trim(),
      defect_quantity: quantity,
      severity: form.severity,
      root_cause: form.root_cause.trim(),
      corrective_action: form.corrective_action.trim(),
      status: form.status,
    };

    try {
      setSaving(true);

      await api.createDefectRecord(payload);

      setForm(initialForm);
      setShowForm(false);
      setSuccess("Defect record created successfully.");

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to create defect record.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dm-page">
      <div className="dm-heading">
        <div>
          <span className="dm-eyebrow">
            MANUFACTURING QUALITY CONTROL
          </span>
          <h1>Defect Management</h1>
          <p>Monitor, investigate and track manufacturing defects.</p>
        </div>

        <div className="dm-heading-actions">
          <button
            className="dm-create-button"
            onClick={() => {
              setError("");
              setSuccess("");
              setShowForm(true);
            }}
          >
            <Plus size={17} />
            Create Defect
          </button>

          <button
            className="dm-refresh"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "dm-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="dm-error">
          <strong>{error}</strong>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      {success && (
        <div className="dm-success">
          <strong>{success}</strong>
          <button onClick={() => setSuccess("")}>Dismiss</button>
        </div>
      )}

      <div className="dm-stats">
        <div className="dm-stat-card">
          <span>Total Defect Records</span>
          <strong>{defects.length}</strong>
          <small>Recorded quality issues</small>
        </div>

        <div className="dm-stat-card">
          <span>Defective Units</span>
          <strong>{totalUnits.toLocaleString()}</strong>
          <small>Total reported defect quantity</small>
        </div>

        <div className="dm-stat-card">
          <span>Open Defects</span>
          <strong>{openCount}</strong>
          <small>Awaiting corrective action</small>
        </div>

        <div className="dm-stat-card">
          <span>Resolved Defects</span>
          <strong>{resolvedCount}</strong>
          <small>Completed investigations</small>
        </div>

        <div className="dm-stat-card">
          <span>High Severity</span>
          <strong>{highSeverityCount}</strong>
          <small>High-priority quality issues</small>
        </div>
      </div>

      <section className="dm-panel">
        <div className="dm-panel-heading">
          <div>
            <h2>Defect Records</h2>
            <p>Defect information retrieved from your PostgreSQL database</p>
          </div>

          <span className="dm-record-count">
            {filteredDefects.length} Records
          </span>
        </div>

        <div className="dm-toolbar">
          <div className="dm-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search defect, batch, severity..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Resolved">Resolved</option>
            <option value="Under Review">Under Review</option>
          </select>
        </div>

        {loading ? (
          <div className="dm-message">Loading defect records...</div>
        ) : filteredDefects.length === 0 ? (
          <div className="dm-message">
            No defect records found for this search.
          </div>
        ) : (
          <div className="dm-table-wrapper">
            <table className="dm-table">
              <thead>
                <tr>
                  <th>DEFECT ID</th>
                  <th>PRODUCTION BATCH</th>
                  <th>DEFECT TYPE</th>
                  <th>QUANTITY</th>
                  <th>SEVERITY</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredDefects.map((defect) => (
                  <tr key={defect.id}>
                    <td>
                      DF-{String(defect.id).padStart(4, "0")}
                    </td>
                    <td>{getBatchNumber(defect.batch_id)}</td>
                    <td className="dm-defect-name">
                      {getDefectType(defect)}
                    </td>
                    <td>{getQuantity(defect).toLocaleString()}</td>
                    <td>
                      <span className={`dm-severity ${getSeverityClass(getSeverity(defect))}`}>
                        {getSeverity(defect)}
                      </span>
                    </td>
                    <td>
                      <span className={`dm-status ${getStatusClass(getStatus(defect))}`}>
                        {getStatus(defect)}
                      </span>
                    </td>
                    <td>
                      <button
                        className="dm-view-button"
                        onClick={() => setSelectedDefect(defect)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div
          className="dm-modal-backdrop"
          onClick={() => !saving && setShowForm(false)}
        >
          <div
            className="dm-modal dm-create-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dm-modal-heading">
              <div>
                <span className="dm-eyebrow">QUALITY CONTROL</span>
                <h2>Create Defect Record</h2>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateDefect}>
              <div className="dm-form-grid">
                <label className="dm-form-full">
                  Production Batch *
                  <select
                    name="batch_id"
                    value={form.batch_id}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Select production batch</option>
                    {batches.map((batch) => (
                      <option key={batch.id} value={batch.id}>
                        {batch.batch_number || `Batch #${batch.id}`}
                      </option>
                    ))}
                  </select>
                  {batches.length === 0 && (
                    <small>No production batches available.</small>
                  )}
                </label>

                <label>
                  Defect Type *
                  <input
                    name="defect_type"
                    value={form.defect_type}
                    onChange={handleFormChange}
                    placeholder="e.g. Micro Cracks"
                    required
                  />
                </label>

                <label>
                  Defect Quantity *
                  <input
                    type="number"
                    name="defect_quantity"
                    min="1"
                    step="1"
                    value={form.defect_quantity}
                    onChange={handleFormChange}
                    required
                  />
                </label>

                <label>
                  Severity *
                  <select
                    name="severity"
                    value={form.severity}
                    onChange={handleFormChange}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </label>

                <label>
                  Status *
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                  >
                    <option value="Open">Open</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </label>

                <label className="dm-form-full">
                  Root Cause *
                  <textarea
                    name="root_cause"
                    value={form.root_cause}
                    onChange={handleFormChange}
                    placeholder="Describe the identified root cause..."
                    rows="3"
                    required
                  />
                </label>

                <label className="dm-form-full">
                  Corrective Action *
                  <textarea
                    name="corrective_action"
                    value={form.corrective_action}
                    onChange={handleFormChange}
                    placeholder="Describe the corrective action..."
                    rows="3"
                    required
                  />
                </label>
              </div>

              <div className="dm-form-actions">
                <button
                  type="button"
                  className="dm-cancel-button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="dm-save-button"
                  disabled={saving || batches.length === 0}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Defect"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedDefect && (
        <div
          className="dm-modal-backdrop"
          onClick={() => setSelectedDefect(null)}
        >
          <div
            className="dm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dm-modal-heading">
              <div>
                <span className="dm-eyebrow">DEFECT INVESTIGATION</span>
                <h2>DF-{String(selectedDefect.id).padStart(4, "0")}</h2>
              </div>
              <button onClick={() => setSelectedDefect(null)}>
                <X size={19} />
              </button>
            </div>

            <div className="dm-detail-grid">
              <div>
                <span>Production Batch</span>
                <strong>{getBatchNumber(selectedDefect.batch_id)}</strong>
              </div>
              <div>
                <span>Defect Type</span>
                <strong>{getDefectType(selectedDefect)}</strong>
              </div>
              <div>
                <span>Defect Quantity</span>
                <strong>{getQuantity(selectedDefect)}</strong>
              </div>
              <div>
                <span>Severity</span>
                <strong>{getSeverity(selectedDefect)}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{getStatus(selectedDefect)}</strong>
              </div>
            </div>

            <div className="dm-detail-description">
              <span>Root Cause</span>
              <p>
                {selectedDefect.root_cause ||
                  "No root cause information recorded."}
              </p>
            </div>

            <div className="dm-detail-description">
              <span>Corrective Action</span>
              <p>
                {selectedDefect.corrective_action ||
                  "No corrective action recorded."}
              </p>
            </div>

            <button
              className="dm-close-button"
              onClick={() => setSelectedDefect(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DefectManagement;

