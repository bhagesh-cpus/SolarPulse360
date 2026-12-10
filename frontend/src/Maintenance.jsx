
import React, { useEffect, useMemo, useState } from "react";
import api from "./api";
import "./Maintenance.css";

const emptyEquipment = {
  equipment_code: "",
  equipment_name: "",
  equipment_type: "",
  production_line_id: "",
  location: "",
  manufacturer: "",
  status: "Operational",
};

const emptyMaintenance = {
  equipment_id: "",
  maintenance_type: "Preventive",
  description: "",
  assigned_to: "",
  priority: "Medium",
  status: "Scheduled",
  scheduled_date: "",
  completed_date: "",
};

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Convert database date into local datetime format.
function toLocalDateTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const pad = (number) => String(number).padStart(2, "0");

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

// Convert local datetime into ISO format for PostgreSQL API.
function toISODateTime(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Please enter a valid date and time.");
  }

  return date.toISOString();
}

function getDateTimeParts(value) {
  if (!value) {
    return {
      date: "",
      hour: "12",
      minute: "00",
      period: "AM",
    };
  }

  const [datePart, timePart] = value.split("T");
  const [hours = "00", minutes = "00"] = (timePart || "").split(":");

  const hourNumber = Number(hours);

  return {
    date: datePart || "",
    hour: String(hourNumber % 12 || 12).padStart(2, "0"),
    minute: minutes.slice(0, 2).padStart(2, "0"),
    period: hourNumber >= 12 ? "PM" : "AM",
  };
}

// Custom date and time field with AM/PM.
function DateTimeField({ label, value, onChange }) {
  const [parts, setParts] = useState(() => getDateTimeParts(value));

  useEffect(() => {
    setParts(getDateTimeParts(value));
  }, [value]);

  const updateField = (field, newValue) => {
    const updated = {
      ...parts,
      [field]: newValue,
    };

    setParts(updated);

    if (!updated.date) {
      onChange("");
      return;
    }

    let hour = Number(updated.hour) % 12;

    if (updated.period === "PM") {
      hour += 12;
    }

    const pad = (number) => String(number).padStart(2, "0");

    const localDateTime =
      `${updated.date}T${pad(hour)}:${updated.minute}`;

    onChange(localDateTime);
  };

  return (
    <label className="maintenance-datetime-field">
      {label}

      <div className="maintenance-datetime">
        <input
          type="date"
          value={parts.date}
          onChange={(event) =>
            updateField("date", event.target.value)
          }
          aria-label={`${label} date`}
        />

        <div className="maintenance-time-controls">
          <select
            value={parts.hour}
            onChange={(event) =>
              updateField("hour", event.target.value)
            }
            aria-label={`${label} hour`}
          >
            {Array.from({ length: 12 }, (_, index) => {
              const hour = String(index + 1).padStart(2, "0");

              return (
                <option key={hour} value={hour}>
                  {hour}
                </option>
              );
            })}
          </select>

          <span className="maintenance-time-separator">:</span>

          <select
            value={parts.minute}
            onChange={(event) =>
              updateField("minute", event.target.value)
            }
            aria-label={`${label} minutes`}
          >
            {Array.from({ length: 60 }, (_, index) => {
              const minute = String(index).padStart(2, "0");

              return (
                <option key={minute} value={minute}>
                  {minute}
                </option>
              );
            })}
          </select>

          <select
            className="maintenance-period-select"
            value={parts.period}
            onChange={(event) =>
              updateField("period", event.target.value)
            }
            aria-label={`${label} AM or PM`}
          >
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        </div>
      </div>
    </label>
  );
}

function Maintenance() {
  const [activeTab, setActiveTab] = useState("records");
  const [equipment, setEquipment] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  const [showEquipmentForm, setShowEquipmentForm] = useState(false);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);

  const [editingEquipment, setEditingEquipment] = useState(null);
  const [editingMaintenance, setEditingMaintenance] = useState(null);

  const [equipmentForm, setEquipmentForm] = useState(emptyEquipment);
  const [maintenanceForm, setMaintenanceForm] = useState(emptyMaintenance);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [equipmentData, maintenanceData] = await Promise.all([
        api.getEquipment(),
        api.getMaintenanceRecords(),
      ]);

      setEquipment(Array.isArray(equipmentData) ? equipmentData : []);
      setRecords(Array.isArray(maintenanceData) ? maintenanceData : []);
    } catch (err) {
      setError(err.message || "Unable to load maintenance data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(
    () => ({
      equipment: equipment.length,
      operational: equipment.filter(
        (item) => item.status === "Operational"
      ).length,
      scheduled: records.filter(
        (item) => item.status === "Scheduled"
      ).length,
      completed: records.filter(
        (item) => item.status === "Completed"
      ).length,
      inProgress: records.filter(
        (item) => item.status === "In Progress"
      ).length,
    }),
    [equipment, records]
  );

  const filteredEquipment = equipment.filter((item) => {
    const value = search.toLowerCase();

    return (
      (item.equipment_code || "").toLowerCase().includes(value) ||
      (item.equipment_name || "").toLowerCase().includes(value) ||
      (item.equipment_type || "").toLowerCase().includes(value)
    );
  });

  const filteredRecords = records.filter((item) => {
    const machine = equipment.find(
      (entry) => entry.id === item.equipment_id
    );

    const value = search.toLowerCase();

    return (
      (item.description || "").toLowerCase().includes(value) ||
      (item.maintenance_type || "").toLowerCase().includes(value) ||
      (item.assigned_to || "").toLowerCase().includes(value) ||
      (machine?.equipment_name || "").toLowerCase().includes(value)
    );
  });

  const equipmentName = (id) => {
    const item = equipment.find((entry) => entry.id === id);

    return item ? item.equipment_name : `Equipment #${id}`;
  };

  const openEquipmentCreate = () => {
    setEditingEquipment(null);
    setEquipmentForm(emptyEquipment);
    setShowEquipmentForm(true);
  };

  const openEquipmentEdit = (item) => {
    setEditingEquipment(item);

    setEquipmentForm({
      equipment_code: item.equipment_code || "",
      equipment_name: item.equipment_name || "",
      equipment_type: item.equipment_type || "",
      production_line_id: item.production_line_id ?? "",
      location: item.location || "",
      manufacturer: item.manufacturer || "",
      status: item.status || "Operational",
    });

    setShowEquipmentForm(true);
  };

  const openMaintenanceCreate = () => {
    setEditingMaintenance(null);

    setMaintenanceForm({
      ...emptyMaintenance,
      equipment_id: equipment[0]?.id || "",
    });

    setShowMaintenanceForm(true);
  };

  const openMaintenanceEdit = (item) => {
    setEditingMaintenance(item);

    setMaintenanceForm({
      equipment_id: item.equipment_id ?? "",
      maintenance_type: item.maintenance_type || "Preventive",
      description: item.description || "",
      assigned_to: item.assigned_to || "",
      priority: item.priority || "Medium",
      status: item.status || "Scheduled",
      scheduled_date: toLocalDateTime(item.scheduled_date),
      completed_date: toLocalDateTime(item.completed_date),
    });

    setShowMaintenanceForm(true);
  };

  const saveEquipment = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      ...equipmentForm,
      production_line_id: equipmentForm.production_line_id
        ? Number(equipmentForm.production_line_id)
        : null,
    };

    try {
      if (editingEquipment) {
        await api.updateEquipment(editingEquipment.id, payload);
        setNotice("Equipment updated successfully.");
      } else {
        await api.createEquipment(payload);
        setNotice("Equipment registered successfully.");
      }

      setShowEquipmentForm(false);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save equipment.");
    } finally {
      setSaving(false);
    }
  };

  const saveMaintenance = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const scheduledDate = maintenanceForm.scheduled_date
        ? toISODateTime(maintenanceForm.scheduled_date)
        : null;

      const completedDate = maintenanceForm.completed_date
        ? toISODateTime(maintenanceForm.completed_date)
        : null;

      if (
        scheduledDate &&
        completedDate &&
        new Date(completedDate) < new Date(scheduledDate)
      ) {
        setError(
          "Completed Date cannot be earlier than Scheduled Date."
        );
        setSaving(false);
        return;
      }

      const payload = {
        ...maintenanceForm,
        equipment_id: Number(maintenanceForm.equipment_id),
        scheduled_date: scheduledDate,
        completed_date: completedDate,
      };

      if (editingMaintenance) {
        await api.updateMaintenanceRecord(
          editingMaintenance.id,
          payload
        );

        setNotice("Maintenance record updated successfully.");
      } else {
        await api.createMaintenanceRecord(payload);

        setNotice("Maintenance record scheduled successfully.");
      }

      setShowMaintenanceForm(false);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save maintenance record.");
    } finally {
      setSaving(false);
    }
  };

  const deleteEquipment = async (item) => {
    if (!window.confirm(`Delete ${item.equipment_name}?`)) return;

    setError("");
    setNotice("");

    try {
      await api.deleteEquipment(item.id);
      setNotice("Equipment deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete equipment.");
    }
  };

  const deleteMaintenance = async (item) => {
    if (!window.confirm("Delete this maintenance record?")) return;

    setError("");
    setNotice("");

    try {
      await api.deleteMaintenanceRecord(item.id);
      setNotice("Maintenance record deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete maintenance record.");
    }
  };

  return (
    <div className="maintenance-page">
      <div className="maintenance-heading">
        <div>
          <div className="maintenance-eyebrow">
            ASSET & OPERATIONS MANAGEMENT
          </div>

          <h1>Maintenance Management</h1>

          <p>
            Monitor solar manufacturing equipment and manage maintenance
            activities across your production facility.
          </p>
        </div>

        <button
          className="maintenance-refresh"
          onClick={loadData}
          disabled={loading}
        >
          ↻ Refresh Data
        </button>
      </div>

      {error && (
        <div className="maintenance-alert error">
          {error}
        </div>
      )}

      {notice && (
        <div className="maintenance-alert success">
          {notice}
        </div>
      )}

      <div className="maintenance-stats">
        <div className="maintenance-stat">
          <span className="stat-icon">⚙</span>
          <span className="stat-label">Total Equipment</span>
          <strong>{stats.equipment}</strong>
          <small>Registered assets</small>
        </div>

        <div className="maintenance-stat">
          <span className="stat-icon green">✓</span>
          <span className="stat-label">Operational</span>
          <strong>{stats.operational}</strong>
          <small>Operational equipment</small>
        </div>

        <div className="maintenance-stat">
          <span className="stat-icon orange">◷</span>
          <span className="stat-label">Scheduled</span>
          <strong>{stats.scheduled}</strong>
          <small>Upcoming maintenance</small>
        </div>

        <div className="maintenance-stat">
          <span className="stat-icon blue">✓</span>
          <span className="stat-label">Completed</span>
          <strong>{stats.completed}</strong>
          <small>Completed activities</small>
        </div>

        <div className="maintenance-stat">
          <span className="stat-icon purple">↻</span>
          <span className="stat-label">In Progress</span>
          <strong>{stats.inProgress}</strong>
          <small>Active maintenance</small>
        </div>
      </div>

      <div className="maintenance-workspace">
        <div className="maintenance-toolbar">
          <div className="maintenance-tabs">
            <button
              className={activeTab === "records" ? "active" : ""}
              onClick={() => {
                setActiveTab("records");
                setSearch("");
              }}
            >
              Maintenance Records
            </button>

            <button
              className={activeTab === "equipment" ? "active" : ""}
              onClick={() => {
                setActiveTab("equipment");
                setSearch("");
              }}
            >
              Equipment Directory
            </button>
          </div>

          <div className="maintenance-actions">
            <input
              type="search"
              placeholder="Search records..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {activeTab === "records" ? (
              <button
                className="maintenance-primary"
                disabled={equipment.length === 0}
                onClick={openMaintenanceCreate}
              >
                + Schedule Maintenance
              </button>
            ) : (
              <button
                className="maintenance-primary"
                onClick={openEquipmentCreate}
              >
                + Add Equipment
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="maintenance-empty">
            Loading live database records...
          </div>
        ) : activeTab === "records" ? (
          <div className="maintenance-table-wrap">
            <div className="maintenance-table-title">
              <div>
                <h2>Maintenance Schedule</h2>
                <p>
                  Maintenance activities retrieved from PostgreSQL
                </p>
              </div>

              <span>{filteredRecords.length} records</span>
            </div>

            <table className="maintenance-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Equipment</th>
                  <th>Maintenance Type</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Scheduled Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((item) => (
                  <tr key={item.id}>
                    <td>#{item.id}</td>

                    <td>
                      <strong>
                        {equipmentName(item.equipment_id)}
                      </strong>
                    </td>

                    <td>{item.maintenance_type}</td>

                    <td>{item.assigned_to || "Unassigned"}</td>

                    <td>
                      <span
                        className={`maintenance-pill ${String(
                          item.priority
                        ).toLowerCase()}`}
                      >
                        {item.priority}
                      </span>
                    </td>

                    <td>
                      {formatDate(item.scheduled_date)}
                    </td>

                    <td>
                      <span
                        className={`maintenance-pill ${String(
                          item.status
                        ).toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="maintenance-row-actions">
                        <button
                          onClick={() => openMaintenanceEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete"
                          onClick={() => deleteMaintenance(item)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan="8" className="maintenance-no-data">
                      No maintenance records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="maintenance-table-wrap">
            <div className="maintenance-table-title">
              <div>
                <h2>Equipment Directory</h2>
                <p>
                  Registered solar manufacturing equipment
                </p>
              </div>

              <span>{filteredEquipment.length} assets</span>
            </div>

            <table className="maintenance-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Equipment Name</th>
                  <th>Equipment Type</th>
                  <th>Production Line ID</th>
                  <th>Location</th>
                  <th>Manufacturer</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEquipment.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.equipment_code}</strong>
                    </td>

                    <td>{item.equipment_name}</td>
                    <td>{item.equipment_type}</td>
                    <td>{item.production_line_id ?? "—"}</td>
                    <td>{item.location || "—"}</td>
                    <td>{item.manufacturer || "—"}</td>

                    <td>
                      <span
                        className={`maintenance-pill ${String(
                          item.status
                        ).toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="maintenance-row-actions">
                        <button
                          onClick={() => openEquipmentEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete"
                          onClick={() => deleteEquipment(item)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredEquipment.length === 0 && (
                  <tr>
                    <td colSpan="8" className="maintenance-no-data">
                      No equipment found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* REGISTER OR EDIT EQUIPMENT */}

      {showEquipmentForm && (
        <div className="maintenance-modal-backdrop">
          <form
            className="maintenance-modal"
            onSubmit={saveEquipment}
          >
            <div className="maintenance-modal-heading">
              <div>
                <h2>
                  {editingEquipment
                    ? "Edit Equipment"
                    : "Register Equipment"}
                </h2>

                <p>Enter the equipment details below</p>
              </div>

              <button
                type="button"
                onClick={() => setShowEquipmentForm(false)}
              >
                ×
              </button>
            </div>

            <div className="maintenance-form-grid">
              <label>
                Equipment Code *
                <input
                  required
                  value={equipmentForm.equipment_code}
                  onChange={(e) =>
                    setEquipmentForm({
                      ...equipmentForm,
                      equipment_code: e.target.value,
                    })
                  }
                  placeholder="SOL-EQP-002"
                />
              </label>

              <label>
                Equipment Name *
                <input
                  required
                  value={equipmentForm.equipment_name}
                  onChange={(e) =>
                    setEquipmentForm({
                      ...equipmentForm,
                      equipment_name: e.target.value,
                    })
                  }
                  placeholder="Solar Panel Laminator 01"
                />
              </label>

              <label>
                Equipment Type *
                <input
                  required
                  value={equipmentForm.equipment_type}
                  onChange={(e) =>
                    setEquipmentForm({
                      ...equipmentForm,
                      equipment_type: e.target.value,
                    })
                  }
                  placeholder="Laminator"
                />
              </label>

              <label>
                Production Line ID
                <input
                  type="number"
                  min="1"
                  value={equipmentForm.production_line_id}
                  onChange={(e) =>
                    setEquipmentForm({
                      ...equipmentForm,
                      production_line_id: e.target.value,
                    })
                  }
                  placeholder="1"
                />
              </label>

              <label>
                Location
                <input
                  value={equipmentForm.location}
                  onChange={(e) =>
                    setEquipmentForm({
                      ...equipmentForm,
                      location: e.target.value,
                    })
                  }
                  placeholder="Manufacturing Hall A"
                />
              </label>

              <label>
                Manufacturer
                <input
                  value={equipmentForm.manufacturer}
                  onChange={(e) =>
                    setEquipmentForm({
                      ...equipmentForm,
                      manufacturer: e.target.value,
                    })
                  }
                  placeholder="Equipment manufacturer"
                />
              </label>

              <label>
                Status
                <select
                  value={equipmentForm.status}
                  onChange={(e) =>
                    setEquipmentForm({
                      ...equipmentForm,
                      status: e.target.value,
                    })
                  }
                >
                  <option>Operational</option>
                  <option>Under Maintenance</option>
                  <option>Inactive</option>
                </select>
              </label>
            </div>

            <div className="maintenance-modal-footer">
              <button
                type="button"
                className="maintenance-secondary"
                onClick={() => setShowEquipmentForm(false)}
              >
                Cancel
              </button>

              <button
                className="maintenance-primary"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingEquipment
                    ? "Save Changes"
                    : "Register Equipment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SCHEDULE OR EDIT MAINTENANCE */}

      {showMaintenanceForm && (
        <div className="maintenance-modal-backdrop">
          <form
            className="maintenance-modal"
            onSubmit={saveMaintenance}
          >
            <div className="maintenance-modal-heading">
              <div>
                <h2>
                  {editingMaintenance
                    ? "Edit Maintenance"
                    : "Schedule Maintenance"}
                </h2>

                <p>
                  Create or update an equipment maintenance activity
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowMaintenanceForm(false)}
              >
                ×
              </button>
            </div>

            <div className="maintenance-form-grid">
              <label className="full-width">
                Equipment *
                <select
                  required
                  value={maintenanceForm.equipment_id}
                  onChange={(e) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      equipment_id: e.target.value,
                    })
                  }
                >
                  <option value="">Select equipment</option>

                  {equipment.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.equipment_code} — {item.equipment_name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Maintenance Type *
                <select
                  required
                  value={maintenanceForm.maintenance_type}
                  onChange={(e) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      maintenance_type: e.target.value,
                    })
                  }
                >
                  <option>Preventive</option>
                  <option>Corrective</option>
                  <option>Inspection</option>
                  <option>Calibration</option>
                </select>
              </label>

              <label>
                Priority *
                <select
                  required
                  value={maintenanceForm.priority}
                  onChange={(e) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      priority: e.target.value,
                    })
                  }
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </label>

              <label>
                Assigned To
                <input
                  value={maintenanceForm.assigned_to}
                  onChange={(e) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      assigned_to: e.target.value,
                    })
                  }
                  placeholder="Maintenance Engineering Team"
                />
              </label>

              <label>
                Status *
                <select
                  required
                  value={maintenanceForm.status}
                  onChange={(e) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      status: e.target.value,
                    })
                  }
                >
                  <option>Scheduled</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </select>
              </label>

              <DateTimeField
                label="Scheduled Date"
                value={maintenanceForm.scheduled_date}
                onChange={(value) =>
                  setMaintenanceForm({
                    ...maintenanceForm,
                    scheduled_date: value,
                  })
                }
              />

              <DateTimeField
                label="Completed Date"
                value={maintenanceForm.completed_date}
                onChange={(value) =>
                  setMaintenanceForm({
                    ...maintenanceForm,
                    completed_date: value,
                  })
                }
              />

              <label className="full-width">
                Description *
                <textarea
                  required
                  rows="3"
                  value={maintenanceForm.description}
                  onChange={(e) =>
                    setMaintenanceForm({
                      ...maintenanceForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe the maintenance activity..."
                />
              </label>
            </div>

            <div className="maintenance-modal-footer">
              <button
                type="button"
                className="maintenance-secondary"
                onClick={() => setShowMaintenanceForm(false)}
              >
                Cancel
              </button>

              <button
                className="maintenance-primary"
                disabled={saving || equipment.length === 0}
              >
                {saving
                  ? "Saving..."
                  : editingMaintenance
                    ? "Save Changes"
                    : "Schedule Maintenance"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Maintenance;
