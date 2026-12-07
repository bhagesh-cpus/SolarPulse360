
import React, { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import "./DefectManagement.css";

function DefectManagement() {
  const [defects, setDefects] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedDefect, setSelectedDefect] = useState(null);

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
      ]
        .join(" ")
        .toLowerCase();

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
    const value = status.toLowerCase();

    if (value === "resolved" || value === "closed") return "dm-status-resolved";
    if (value === "open") return "dm-status-open";
    return "dm-status-review";
  };

  const getSeverityClass = (severity) => {
    const value = severity.toLowerCase();

    if (value === "critical") return "dm-severity-critical";
    if (value === "high") return "dm-severity-high";
    if (value === "medium") return "dm-severity-medium";
    if (value === "low") return "dm-severity-low";
    return "dm-severity-normal";
  };

  return (
    <div className="dm-page">
      <div className="dm-heading">
        <div>
          <span className="dm-eyebrow">MANUFACTURING QUALITY CONTROL</span>
          <h1>Defect Management</h1>
          <p>Monitor, investigate and track manufacturing defects.</p>
        </div>

        <button className="dm-refresh" onClick={loadData}>
          ↻ Refresh
        </button>
      </div>

      {error && (
        <div className="dm-error">
          <strong>Unable to load defects:</strong> {error}
          <button onClick={loadData}>Retry</button>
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
          <input
            type="text"
            placeholder="Search defect, batch, severity..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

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
                    <td>DF-{String(defect.id).padStart(4, "0")}</td>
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
              <button onClick={() => setSelectedDefect(null)}>✕</button>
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
