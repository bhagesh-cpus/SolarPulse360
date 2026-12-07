
import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Factory,
  Package,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  RefreshCw,
  TrendingUp,
  Boxes,
  Gauge
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts';

import { api } from './api';
import './Analytics.css';

const toArray = (value) => Array.isArray(value) ? value : [];

const numberFormat = (value) =>
  Number(value || 0).toLocaleString('en-IN');

const percent = (part, total) =>
  total > 0 ? Number(((part / total) * 100).toFixed(1)) : 0;

function AnalyticsMetric({ title, value, description, icon: Icon, color }) {
  return (
    <article className="analytics-metric">
      <div className="analytics-metric-top">
        <span>{title}</span>
        <div className={`analytics-metric-icon ${color}`}>
          <Icon size={21} />
        </div>
      </div>
      <strong>{value}</strong>
      <small>{description}</small>
    </article>
  );
}

export default function Analytics() {
  const [data, setData] = useState({
    lines: [],
    products: [],
    batches: [],
    records: [],
    inspections: [],
    defects: [],
    inventory: [],
    equipment: [],
    maintenance: []
  });

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadAnalytics = async () => {
    setLoading(true);

    const requests = [
      ['Production Lines', 'lines', api.getProductionLines],
      ['Products', 'products', api.getProducts],
      ['Production Batches', 'batches', api.getProductionBatches],
      ['Production Records', 'records', api.getProductionRecords],
      ['Quality Inspections', 'inspections', api.getQualityInspections],
      ['Defect Records', 'defects', api.getDefectRecords],
      ['Inventory', 'inventory', api.getInventory],
      ['Equipment', 'equipment', api.getEquipment],
      ['Maintenance Records', 'maintenance', api.getMaintenanceRecords]
    ];

    const results = await Promise.allSettled(
      requests.map(([, , request]) => request())
    );

    const nextData = {};
    const nextErrors = [];

    results.forEach((result, index) => {
      const [name, key] = requests[index];

      if (result.status === 'fulfilled') {
        nextData[key] = toArray(result.value);
      } else {
        nextData[key] = [];
        nextErrors.push(name);
        console.error(`${name} request failed:`, result.reason);
      }
    });

    setData(nextData);
    setErrors(nextErrors);
    setLastUpdated(new Date());
    setLoading(false);
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const metrics = useMemo(() => {
    const totalProduced = data.records.reduce(
      (sum, item) => sum + Number(item.produced_quantity || 0), 0
    );

    const goodUnits = data.records.reduce(
      (sum, item) => sum + Number(item.good_quantity || 0), 0
    );

    const rejectedUnits = data.records.reduce(
      (sum, item) => sum + Number(item.rejected_quantity || 0), 0
    );

    const inspectedUnits = data.inspections.reduce(
      (sum, item) => sum + Number(item.inspected_quantity || 0), 0
    );

    const passedUnits = data.inspections.reduce(
      (sum, item) => sum + Number(item.passed_quantity || 0), 0
    );

    const openDefects = data.defects.filter(
      item => String(item.status || '').toLowerCase() === 'open'
    );

    const openDefectQuantity = openDefects.reduce(
      (sum, item) => sum + Number(item.defect_quantity || 0), 0
    );

    const operationalEquipment = data.equipment.filter(
      item => String(item.status || '').toLowerCase() === 'operational'
    ).length;

    const completedMaintenance = data.maintenance.filter(
      item => String(item.status || '').toLowerCase() === 'completed'
    ).length;

    const activeLines = data.lines.filter(
      item => String(item.status || '').toLowerCase() === 'active'
    ).length;

    return {
      totalProduced,
      goodUnits,
      rejectedUnits,
      inspectedUnits,
      passedUnits,
      qualityRate: percent(passedUnits, inspectedUnits),
      openDefectQuantity,
      openDefectCount: openDefects.length,
      operationalEquipment,
      completedMaintenance,
      activeLines
    };
  }, [data]);

  const productionChart = useMemo(() => {
    const actualByBatch = {};

    data.records.forEach(record => {
      actualByBatch[record.batch_id] =
        (actualByBatch[record.batch_id] || 0) +
        Number(record.produced_quantity || 0);
    });

    return data.batches.map(batch => ({
      name: batch.batch_number || `Batch ${batch.id}`,
      planned: Number(batch.planned_quantity || 0),
      actual: Number(actualByBatch[batch.id] || 0)
    }));
  }, [data.batches, data.records]);

  const qualityChart = [
    { name: 'Passed', value: metrics.passedUnits },
    {
      name: 'Rejected',
      value: Math.max(metrics.inspectedUnits - metrics.passedUnits, 0)
    }
  ].filter(item => item.value > 0);

  const defectChart = useMemo(() => {
    const grouped = {};

    data.defects.forEach(item => {
      const type = item.defect_type || 'Unspecified';
      grouped[type] =
        (grouped[type] || 0) + Number(item.defect_quantity || 0);
    });

    return Object.entries(grouped).map(([name, quantity]) => ({
      name,
      quantity
    }));
  }, [data.defects]);

  const maintenanceChart = useMemo(() => {
    const grouped = {};

    data.maintenance.forEach(item => {
      const status = item.status || 'Unspecified';
      grouped[status] = (grouped[status] || 0) + 1;
    });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value
    }));
  }, [data.maintenance]);

  const lowStock = data.inventory.filter(item => {
    const quantity = Number(
      item.quantity ?? item.available_quantity ?? item.current_stock ?? 0
    );
    const reorder = Number(
      item.reorder_level ?? item.minimum_stock ?? 0
    );
    return reorder > 0 && quantity <= reorder;
  }).length;

  return (
    <div className="analytics-page">
      <section className="analytics-heading">
        <div>
          <div className="analytics-eyebrow">
            <Activity size={15} />
            MANUFACTURING INTELLIGENCE
          </div>
          <h2>Manufacturing Analytics</h2>
          <p>
            Production, quality, inventory and equipment insights
            from your SolarPulse 360 database.
          </p>
        </div>

        <button
          className="analytics-refresh"
          onClick={loadAnalytics}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </section>

      <div className="analytics-data-status">
        <span className="analytics-live-dot" />
        {loading
          ? 'Loading PostgreSQL analytics...'
          : 'Analytics connected to live API records'}
        {lastUpdated && (
          <small>
            Updated {lastUpdated.toLocaleTimeString('en-IN')}
          </small>
        )}
      </div>

      {errors.length > 0 && (
        <div className="analytics-error">
          <AlertTriangle size={19} />
          <div>
            <strong>Some analytics data could not be loaded.</strong>
            <p>
              {errors.join(', ')}. Check the backend APIs and refresh.
            </p>
          </div>
        </div>
      )}

      <section className="analytics-metrics-grid">
        <AnalyticsMetric
          title="Total Production"
          value={numberFormat(metrics.totalProduced)}
          description={`${numberFormat(metrics.goodUnits)} good units`}
          icon={Factory}
          color="blue"
        />

        <AnalyticsMetric
          title="Quality Pass Rate"
          value={`${metrics.qualityRate}%`}
          description={`${numberFormat(metrics.passedUnits)} units passed`}
          icon={CheckCircle2}
          color="green"
        />

        <AnalyticsMetric
          title="Open Defect Units"
          value={numberFormat(metrics.openDefectQuantity)}
          description={`${metrics.openDefectCount} open defect reports`}
          icon={AlertTriangle}
          color="orange"
        />

        <AnalyticsMetric
          title="Active Production Lines"
          value={numberFormat(metrics.activeLines)}
          description={`${data.lines.length} registered lines`}
          icon={Activity}
          color="purple"
        />

        <AnalyticsMetric
          title="Operational Equipment"
          value={numberFormat(metrics.operationalEquipment)}
          description={`${data.equipment.length} registered machines`}
          icon={Gauge}
          color="teal"
        />

        <AnalyticsMetric
          title="Inventory Items"
          value={numberFormat(data.inventory.length)}
          description={`${lowStock} items at or below reorder level`}
          icon={Boxes}
          color="indigo"
        />
      </section>

      <section className="analytics-chart-grid">
        <article className="analytics-panel analytics-wide">
          <div className="analytics-panel-heading">
            <div>
              <h3>Production Performance</h3>
              <p>Planned quantity compared with recorded production</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className="analytics-chart">
            {productionChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productionChart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="planned" name="Planned" fill="#aab5c5" />
                  <Bar dataKey="actual" name="Actual" fill="#2878ec" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="analytics-empty">
                No production batch data is available yet.
              </p>
            )}
          </div>
        </article>

        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Quality Distribution</h3>
              <p>Passed and rejected inspection units</p>
            </div>
            <CheckCircle2 size={20} />
          </div>

          <div className="analytics-chart">
            {qualityChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={qualityChart}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {qualityChart.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={index === 0 ? '#16b887' : '#f2a64a'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="analytics-empty">
                No quality inspection data is available yet.
              </p>
            )}
          </div>
        </article>

        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Defect Analysis</h3>
              <p>Reported defect quantities by type</p>
            </div>
            <AlertTriangle size={20} />
          </div>

          <div className="analytics-chart">
            {defectChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={defectChart} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="name" width={100} />
                  <Tooltip />
                  <Bar
                    dataKey="quantity"
                    name="Defect units"
                    fill="#e45b68"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="analytics-empty">
                No defect records are available yet.
              </p>
            )}
          </div>
        </article>

        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Maintenance Overview</h3>
              <p>Maintenance records grouped by status</p>
            </div>
            <Wrench size={20} />
          </div>

          <div className="analytics-chart">
            {maintenanceChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={maintenanceChart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="value"
                    name="Maintenance records"
                    stroke="#8b70d6"
                    fill="#8b70d6"
                    fillOpacity={0.18}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="analytics-empty">
                No maintenance records are available yet.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="analytics-summary-grid">
        <article className="analytics-summary-card">
          <div className="analytics-summary-icon blue">
            <Package size={21} />
          </div>
          <div>
            <span>Registered Products</span>
            <strong>{numberFormat(data.products.length)}</strong>
          </div>
        </article>

        <article className="analytics-summary-card">
          <div className="analytics-summary-icon green">
            <Factory size={21} />
          </div>
          <div>
            <span>Production Batches</span>
            <strong>{numberFormat(data.batches.length)}</strong>
          </div>
        </article>

        <article className="analytics-summary-card">
          <div className="analytics-summary-icon purple">
            <Wrench size={21} />
          </div>
          <div>
            <span>Completed Maintenance</span>
            <strong>{numberFormat(metrics.completedMaintenance)}</strong>
          </div>
        </article>

        <article className="analytics-summary-card">
          <div className="analytics-summary-icon orange">
            <AlertTriangle size={21} />
          </div>
          <div>
            <span>Rejected Production Units</span>
            <strong>{numberFormat(metrics.rejectedUnits)}</strong>
          </div>
        </article>
      </section>

      <footer className="analytics-footer">
        <span>SolarPulse 360 · Manufacturing Analytics</span>
        <span>
          {loading
            ? 'Updating data'
            : 'Values calculated from available API records'}
        </span>
      </footer>
    </div>
  );
}


