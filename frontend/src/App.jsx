import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Factory,
  Boxes,
  ClipboardCheck,
  AlertTriangle,
  BarChart3,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  Sun,
  Activity,
  CheckCircle2,
  Package,
  ArrowUpRight,
  CalendarDays,
  Plus,
  MoreHorizontal,
  Wrench,
  ChevronDown,
  Gauge
} from 'lucide-react';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

import { api } from './api';

import ProductionLines from './ProductionLines';
import Products from './Products';
import ProductionBatches from './ProductionBatches';
import QualityInspection from './QualityInspection';
import DefectManagement from './DefectManagement';
import Inventory from './Inventory';
import Maintenance from './Maintenance';
import Analytics from './Analytics';

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Production Lines', icon: Factory },
  { name: 'Products', icon: Boxes },
  { name: 'Production Batches', icon: Package },
  { name: 'Quality Inspection', icon: ClipboardCheck },
  { name: 'Defect Management', icon: AlertTriangle },
  { name: 'Inventory', icon: Boxes },
  { name: 'Maintenance', icon: Wrench },
  { name: 'Analytics', icon: BarChart3 }
];

const asArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') return [data];
  return [];
};

const numberFormat = (value) =>
  Number(value || 0).toLocaleString('en-IN');

const percentage = (part, total) =>
  total > 0 ? Number(((part / total) * 100).toFixed(1)) : 0;

const formatDate = (value) => {
  if (!value) return 'Date not available';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Date not available';

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
};

function Metric({ title, value, icon: Icon, color, note }) {
  return (
    <article className="metric-card">
      <div className="metric-heading">
        <span>{title}</span>
        <div className={`metric-icon ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2>{value}</h2>

      <div className="metric-change">
        <Activity size={15} />
        <strong>{note}</strong>
        <span>live database</span>
      </div>
    </article>
  );
}

function ActivityItem({ icon: Icon, color, title, description, time }) {
  return (
    <div className="activity-item">
      <div className={`activity-icon ${color}`}>
        <Icon size={18} />
      </div>

      <div>
        <strong>{title}</strong>
        <p>{description}</p>
        <small>{time}</small>
      </div>
    </div>
  );
}

function App() {
  const [active, setActive] = useState('Overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Authentication states
  const [authUser, setAuthUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard data
  const [lines, setLines] = useState([]);
  const [products, setProducts] = useState([]);
  const [batches, setBatches] = useState([]);
  const [productionRecords, setProductionRecords] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [defects, setDefects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [apiErrors, setApiErrors] = useState([]);

  // Restore login session when the application opens
  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const token = api.getToken();

      if (!token) {
        if (mounted) {
          setAuthUser(null);
          setAuthChecking(false);
          setLoading(false);
        }
        return;
      }

      try {
        const user = await api.getCurrentUser();

        if (mounted) {
          setAuthUser(user);
        }
      } catch (error) {
        api.logout();

        if (mounted) {
          setAuthUser(null);
          setLoginError(
            'Your session has expired. Please log in again.'
          );
        }
      } finally {
        if (mounted) {
          setAuthChecking(false);
        }
      }
    }

    checkSession();

    return () => {
      mounted = false;
    };
  }, []);

  // Login function
  async function handleLogin(event) {
    event.preventDefault();

    setLoginError('');
    setLoginLoading(true);

    try {
      const response = await api.login(
        loginEmail.trim(),
        loginPassword
      );

      setAuthUser(response.user);
      setLoginPassword('');
      setActive('Overview');
    } catch (error) {
      setLoginError(
        error.message || 'Unable to log in. Please check your details.'
      );
    } finally {
      setLoginLoading(false);
    }
  }

  // Logout function
  function handleLogout() {
    api.logout();

    setAuthUser(null);
    setLoginEmail('');
    setLoginPassword('');
    setLoginError('');
    setActive('Overview');
    setMenuOpen(false);

    setLines([]);
    setProducts([]);
    setBatches([]);
    setProductionRecords([]);
    setInspections([]);
    setDefects([]);
    setApiErrors([]);

    setLoading(false);
  }

  // Load dashboard data only after successful authentication
  useEffect(() => {
    let mounted = true;

    if (!authUser) {
      setLoading(false);

      return () => {
        mounted = false;
      };
    }

    async function loadDashboard() {
      setLoading(true);

      const requests = await Promise.allSettled([
        api.getProductionLines(),
        api.getProducts(),
        api.getProductionBatches(),
        api.getProductionRecords(),
        api.getQualityInspections(),
        api.getDefectRecords()
      ]);

      if (!mounted) return;

      const setters = [
        setLines,
        setProducts,
        setBatches,
        setProductionRecords,
        setInspections,
        setDefects
      ];

      const names = [
        'Production Lines',
        'Products',
        'Production Batches',
        'Production Records',
        'Quality Inspections',
        'Defect Records'
      ];

      const errors = [];

      requests.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          setters[index](asArray(result.value));
        } else {
          errors.push(names[index]);
          console.error(
            `${names[index]} API error:`,
            result.reason
          );
        }
      });

      setApiErrors(errors);
      setLoading(false);
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, [authUser]);

  const productMap = Object.fromEntries(
    products.map(product => [product.id, product])
  );

  const lineMap = Object.fromEntries(
    lines.map(line => [line.id, line])
  );

  const totalProduction = productionRecords.reduce(
    (sum, record) =>
      sum + Number(record.produced_quantity || 0),
    0
  );

  const goodUnits = productionRecords.reduce(
    (sum, record) =>
      sum + Number(record.good_quantity || 0),
    0
  );

  const rejectedUnits = productionRecords.reduce(
    (sum, record) =>
      sum + Number(record.rejected_quantity || 0),
    0
  );

  const inspectedUnits = inspections.reduce(
    (sum, item) =>
      sum + Number(item.inspected_quantity || 0),
    0
  );

  const passedInspectionUnits = inspections.reduce(
    (sum, item) =>
      sum + Number(item.passed_quantity || 0),
    0
  );

  const rejectedInspectionUnits = inspections.reduce(
    (sum, item) =>
      sum + Number(item.rejected_quantity || 0),
    0
  );

  const qualityRate = percentage(
    passedInspectionUnits,
    inspectedUnits
  );

  const activeLines = lines.filter(
    line =>
      String(line.status || '').toLowerCase() === 'active'
  ).length;

  const openDefects = defects.filter(
    defect =>
      String(defect.status || '').toLowerCase() === 'open'
  );

  const openDefectUnits = openDefects.reduce(
    (sum, defect) =>
      sum + Number(defect.defect_quantity || 0),
    0
  );

  const actualProductionByBatch = productionRecords.reduce(
    (result, record) => {
      const batchId = record.batch_id;

      result[batchId] =
        (result[batchId] || 0) +
        Number(record.produced_quantity || 0);

      return result;
    },
    {}
  );

  const totalPlanned = batches.reduce(
    (sum, batch) =>
      sum + Number(batch.planned_quantity || 0),
    0
  );

  const totalActual = batches.reduce(
    (sum, batch) =>
      sum + Number(actualProductionByBatch[batch.id] || 0),
    0
  );

  const batchProgress = percentage(
    totalActual,
    totalPlanned
  );

  const productionData = batches.map(batch => ({
    batch: batch.batch_number,
    actual: Number(actualProductionByBatch[batch.id] || 0),
    target: Number(batch.planned_quantity || 0)
  }));

  const qualityData = inspections.map(item => ({
    batch: `Batch ${item.batch_id}`,
    passed: Number(item.passed_quantity || 0),
    rejected: Number(item.rejected_quantity || 0)
  }));

  const visibleBatches = batches.filter(batch => {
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

  const recentActivities = [];

  inspections.forEach(item => {
    recentActivities.push({
      id: `inspection-${item.id}`,
      icon: CheckCircle2,
      color: 'green',
      title: 'Quality inspection recorded',
      description: `${item.passed_quantity} passed and ${item.rejected_quantity} rejected in Batch ${item.batch_id}`,
      time: formatDate(item.inspected_at),
      date: new Date(item.inspected_at || 0).getTime()
    });
  });

  batches.forEach(batch => {
    recentActivities.push({
      id: `batch-${batch.id}`,
      icon: Factory,
      color: 'blue',
      title: 'Production batch registered',
      description: `${batch.batch_number} — ${batch.status}`,
      time: formatDate(batch.created_at),
      date: new Date(batch.created_at || 0).getTime()
    });
  });

  defects.forEach(defect => {
    recentActivities.push({
      id: `defect-${defect.id}`,
      icon: AlertTriangle,
      color: 'orange',
      title: 'Defect report recorded',
      description: `${defect.defect_type} — ${defect.defect_quantity} units (${defect.status})`,
      time: formatDate(defect.reported_at),
      date: new Date(defect.reported_at || 0).getTime()
    });
  });

  recentActivities.sort((a, b) => b.date - a.date);

  const statusClass = (status) => {
    const value = String(status || '').toLowerCase();

    if (value === 'completed' || value === 'passed') {
      return 'completed';
    }

    if (
      value === 'quality check' ||
      value === 'under inspection'
    ) {
      return 'review';
    }

    return 'production';
  };

  // Session loading screen
  if (authChecking) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#f4f7fb',
        color: '#243247',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: '24px',
            fontWeight: 700,
            marginBottom: '10px'
          }}>
            SolarPulse 360
          </div>

          <p>Checking your secure session...</p>
        </div>
      </div>
    );
  }

  // Login screen
  if (!authUser) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
        boxSizing: 'border-box',
        background: 'linear-gradient(135deg, #edf4ff 0%, #f7f9fc 55%, #eaf7f2 100%)',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '430px',
          background: '#ffffff',
          border: '1px solid #e5eaf1',
          borderRadius: '18px',
          padding: '36px',
          boxSizing: 'border-box',
          boxShadow: '0 18px 55px rgba(31, 52, 83, 0.10)'
        }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '14px',
            background: '#eaf2ff',
            color: '#2878ec',
            display: 'grid',
            placeItems: 'center',
            marginBottom: '20px'
          }}>
            <Sun size={28} />
          </div>

          <div style={{
            color: '#17263c',
            fontSize: '26px',
            fontWeight: 750,
            letterSpacing: '-0.5px'
          }}>
            SolarPulse <span style={{ color: '#2878ec' }}>360</span>
          </div>

          <p style={{
            color: '#718096',
            fontSize: '12px',
            letterSpacing: '1.2px',
            fontWeight: 700,
            marginTop: '7px'
          }}>
            MANUFACTURING INTELLIGENCE
          </p>

          <h2 style={{
            color: '#1e293b',
            fontSize: '22px',
            margin: '30px 0 8px'
          }}>
            Welcome back
          </h2>

          <p style={{
            color: '#64748b',
            fontSize: '14px',
            margin: '0 0 24px',
            lineHeight: 1.5
          }}>
            Sign in to access your manufacturing workspace.
          </p>

          <form onSubmit={handleLogin}>
            <label
              htmlFor="solar-login-email"
              style={{
                display: 'block',
                color: '#334155',
                fontSize: '13px',
                fontWeight: 650,
                marginBottom: '8px'
              }}
            >
              Email address
            </label>

            <input
              id="solar-login-email"
              type="email"
              value={loginEmail}
              onChange={event => setLoginEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="username"
              required
              style={{
                width: '100%',
                boxSizing: 'border-box',
                border: '1px solid #dbe2ea',
                borderRadius: '9px',
                padding: '13px 14px',
                fontSize: '14px',
                marginBottom: '18px',
                outlineColor: '#2878ec'
              }}
            />

            <label
              htmlFor="solar-login-password"
              style={{
                display: 'block',
                color: '#334155',
                fontSize: '13px',
                fontWeight: 650,
                marginBottom: '8px'
              }}
            >
              Password
            </label>

            <input
              id="solar-login-password"
              type="password"
              value={loginPassword}
              onChange={event => setLoginPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              style={{
                width: '100%',
                boxSizing: 'border-box',
                border: '1px solid #dbe2ea',
                borderRadius: '9px',
                padding: '13px 14px',
                fontSize: '14px',
                marginBottom: '18px',
                outlineColor: '#2878ec'
              }}
            />

            {loginError && (
              <div
                role="alert"
                style={{
                  color: '#b42318',
                  background: '#fff1f0',
                  border: '1px solid #ffd4d0',
                  borderRadius: '8px',
                  padding: '11px 12px',
                  fontSize: '13px',
                  marginBottom: '16px'
                }}
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              style={{
                width: '100%',
                border: 'none',
                borderRadius: '9px',
                padding: '14px',
                background: loginLoading ? '#8fb6ee' : '#2878ec',
                color: '#ffffff',
                fontSize: '15px',
                fontWeight: 700,
                cursor: loginLoading ? 'wait' : 'pointer'
              }}
            >
              {loginLoading ? 'Signing in...' : 'Sign in securely'}
            </button>
          </form>

          <p style={{
            color: '#94a3b8',
            fontSize: '12px',
            textAlign: 'center',
            margin: '22px 0 0'
          }}>
            Secure access to SolarPulse 360
          </p>
        </div>
      </div>
    );
  }

  // Main dashboard
  return (
    <div className="app">
      {menuOpen && (
        <div
          className="overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-symbol">
            <Sun size={25} />
          </div>

          <div>
            <h2>SolarPulse <span>360</span></h2>
            <p>MANUFACTURING INTELLIGENCE</p>
          </div>

          <button
            className="close-menu"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="workspace">
          <Factory size={20} />

          <div>
            <strong>Solar Manufacturing</strong>
            <small>Enterprise Workspace</small>
          </div>

          <ChevronDown size={16} />
        </div>

        <p className="nav-heading">MAIN MENU</p>

        <nav className="nav-list">
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-link ${active === item.name ? 'selected' : ''}`}
                onClick={() => {
                  setActive(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {item.name === 'Defect Management' && openDefectUnits > 0 && (
                  <small>{openDefectUnits}</small>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="online-dot" />

            <div>
              <strong>
                {apiErrors.length === 0
                  ? 'Database Connected'
                  : 'Some APIs Unavailable'}
              </strong>
              <small>Platform status</small>
            </div>
          </div>

          <button
            className="nav-link"
            onClick={() => setActive('Settings')}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="user-profile">
            <div className="avatar">
              {(authUser.full_name || 'U').slice(0, 2).toUpperCase()}
            </div>

            <div>
              <strong>{authUser.full_name}</strong>
              <small>{authUser.role}</small>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: 'inherit'
              }}
            >
              <MoreHorizontal size={20} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-title">
            <button
              className="menu-button"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </button>

            <div>
              <small>Workspace / {active}</small>
              <h1>
                {active === 'Overview' ? 'Dashboard Overview' : active}
              </h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={18} />

              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search batches..."
              />
            </div>

            <button className="notification">
              <Bell size={19} />
              <i />
            </button>

            <div className="header-user">
              <div className="avatar">
                {(authUser.full_name || 'U').slice(0, 2).toUpperCase()}
              </div>

              <div>
                <strong>{authUser.full_name}</strong>
                <small>{authUser.role}</small>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: 'inherit'
                }}
              >
                <ChevronDown size={15} />
              </button>
            </div>
          </div>
        </header>

        {active === 'Overview' ? (
          <div className="content">
            <section className="welcome">
              <div>
                <div className="live-tag">
                  <span className="online-dot" />
                  LIVE MANUFACTURING OVERVIEW
                </div>

                <h2>
                  Good evening, {authUser.full_name} <span>👋</span>
                </h2>

                <p>
                  Real-time manufacturing information from your SolarPulse 360 database.
                </p>
              </div>

              <div className="welcome-actions">
                <span className="outline-button">
                  <CalendarDays size={16} />
                  Live Database
                </span>

                <button
                  className="primary-button"
                  onClick={() => setActive('Production Batches')}
                >
                  <Plus size={17} />
                  View Batches
                </button>
              </div>
            </section>

            {loading && (
              <div className="panel" style={{ padding: '16px', marginBottom: '20px' }}>
                Loading live PostgreSQL data...
              </div>
            )}

            {apiErrors.length > 0 && (
              <div
                className="panel"
                style={{
                  padding: '16px',
                  marginBottom: '20px',
                  borderLeft: '4px solid #e59a35'
                }}
              >
                <strong>Some dashboard data could not be loaded.</strong>
                <p>
                  Check these APIs: {apiErrors.join(', ')}.
                  Other successfully loaded modules remain available.
                </p>
              </div>
            )}

            <section className="metrics">
              <Metric
                title="Total Production"
                value={numberFormat(totalProduction)}
                note={`${numberFormat(goodUnits)} good units`}
                icon={Factory}
                color="blue"
              />

              <Metric
                title="Active Production Lines"
                value={numberFormat(activeLines)}
                note={`${numberFormat(lines.length)} total lines`}
                icon={Activity}
                color="purple"
              />

              <Metric
                title="Quality Pass Rate"
                value={`${qualityRate}%`}
                note={`${numberFormat(passedInspectionUnits)} passed`}
                icon={CheckCircle2}
                color="green"
              />

              <Metric
                title="Open Defect Units"
                value={numberFormat(openDefectUnits)}
                note={`${openDefects.length} open reports`}
                icon={AlertTriangle}
                color="orange"
              />
            </section>

            <section className="chart-grid">
              <article className="panel">
                <div className="panel-title">
                  <div>
                    <h3>Production Performance</h3>
                    <p>Actual manufacturing output vs planned quantity</p>
                  </div>
                  <MoreHorizontal />
                </div>

                <div className="legend">
                  <span><i className="blue-dot" /> Actual Production</span>
                  <span><i className="grey-dot" /> Planned Production</span>
                </div>

                <div className="chart">
                  {productionData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={productionData}>
                        <defs>
                          <linearGradient
                            id="areaColor"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#2878ec" stopOpacity={0.25} />
                            <stop offset="100%" stopColor="#2878ec" stopOpacity={0} />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#edf0f5"
                        />

                        <XAxis
                          dataKey="batch"
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip />

                        <Area
                          dataKey="target"
                          name="Planned"
                          stroke="#aab5c5"
                          strokeDasharray="5 5"
                          fill="transparent"
                        />

                        <Area
                          dataKey="actual"
                          name="Actual"
                          stroke="#2878ec"
                          strokeWidth={3}
                          fill="url(#areaColor)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="empty">No production batch data available.</p>
                  )}
                </div>
              </article>

              <article className="panel quality-panel">
                <div className="panel-title">
                  <div>
                    <h3>Quality Distribution</h3>
                    <p>Recorded inspection results</p>
                  </div>
                  <MoreHorizontal />
                </div>

                <div className="donut-wrap">
                  {inspectedUnits > 0 ? (
                    <>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Passed', value: passedInspectionUnits },
                              { name: 'Rejected', value: rejectedInspectionUnits }
                            ]}
                            dataKey="value"
                            innerRadius={68}
                            outerRadius={91}
                            paddingAngle={3}
                          >
                            <Cell fill="#16b887" />
                            <Cell fill="#f2a64a" />
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="donut-center">
                        <strong>{qualityRate}%</strong>
                        <span>Pass Rate</span>
                      </div>
                    </>
                  ) : (
                    <p className="empty">No inspection data available.</p>
                  )}
                </div>

                <div className="quality-legend">
                  <div>
                    <span><i className="green-dot" /> Passed</span>
                    <strong>{numberFormat(passedInspectionUnits)}</strong>
                  </div>

                  <div>
                    <span><i className="orange-dot" /> Rejected</span>
                    <strong>{numberFormat(rejectedInspectionUnits)}</strong>
                  </div>
                </div>
              </article>
            </section>

            <section className="lower-grid">
              <article className="panel batch-panel">
                <div className="panel-title">
                  <div>
                    <h3>Recent Production Batches</h3>
                    <p>Live records from PostgreSQL</p>
                  </div>

                  <button
                    className="view-all"
                    onClick={() => setActive('Production Batches')}
                  >
                    View All <ArrowUpRight size={15} />
                  </button>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>BATCH ID</th>
                        <th>PRODUCT</th>
                        <th>QUANTITY</th>
                        <th>PROGRESS</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleBatches.map(batch => {
                        const product = productMap[batch.product_id];

                        const actual = Number(
                          actualProductionByBatch[batch.id] || 0
                        );

                        const progress = percentage(
                          actual,
                          batch.planned_quantity
                        );

                        return (
                          <tr key={batch.id}>
                            <td>
                              <strong className="batch-id">
                                {batch.batch_number}
                              </strong>
                            </td>

                            <td>
                              <strong>
                                {product?.product_name || `Product #${batch.product_id}`}
                              </strong>

                              <small className="subtext">
                                {product?.product_code || 'Product information'}
                              </small>
                            </td>

                            <td>
                              {numberFormat(actual)} / {numberFormat(batch.planned_quantity)}
                            </td>

                            <td>
                              <div className="progress">
                                <div>
                                  <span style={{ width: `${Math.min(progress, 100)}%` }} />
                                </div>
                                <small>{progress}%</small>
                              </div>
                            </td>

                            <td>
                              <span className={`status ${statusClass(batch.status)}`}>
                                {batch.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {visibleBatches.length === 0 && (
                    <p className="empty">No matching production batches found.</p>
                  )}
                </div>
              </article>

              <article className="panel activity-panel">
                <div className="panel-title">
                  <div>
                    <h3>Operational Summary</h3>
                    <p>Latest recorded manufacturing activity</p>
                  </div>
                  <MoreHorizontal />
                </div>

                <div className="activity-list">
                  {recentActivities.slice(0, 4).map(item => (
                    <ActivityItem
                      key={item.id}
                      icon={item.icon}
                      color={item.color}
                      title={item.title}
                      description={item.description}
                      time={item.time}
                    />
                  ))}

                  {recentActivities.length === 0 && (
                    <p className="empty">No operational activity recorded yet.</p>
                  )}
                </div>

                <button
                  className="activity-link"
                  onClick={() => setActive('Analytics')}
                >
                  View operational analytics <ArrowUpRight size={15} />
                </button>
              </article>
            </section>

            <section className="panel quality-performance">
              <div className="panel-title">
                <div>
                  <h3>Quality Inspection Records</h3>
                  <p>Actual passed and rejected units per inspection</p>
                </div>

                <span className="live-label">
                  <i /> DATABASE RECORDS
                </span>
              </div>

              <div className="bar-chart">
                {qualityData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={qualityData} barGap={5}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#edf0f5"
                      />

                      <XAxis dataKey="batch" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip />

                      <Bar
                        dataKey="passed"
                        name="Passed"
                        fill="#16b887"
                        radius={[4, 4, 0, 0]}
                      />

                      <Bar
                        dataKey="rejected"
                        name="Rejected"
                        fill="#f2a64a"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="empty">No quality inspection records available.</p>
                )}
              </div>
            </section>

            <section className="panel" style={{ padding: '20px', marginTop: '20px' }}>
              <div className="panel-title">
                <div>
                  <h3>Production Snapshot</h3>
                  <p>Summary of current database records</p>
                </div>
              </div>

              <div className="quality-legend">
                <div>
                  <span>Planned Production</span>
                  <strong>{numberFormat(totalPlanned)} units</strong>
                </div>

                <div>
                  <span>Actual Batch Production</span>
                  <strong>{numberFormat(totalActual)} units</strong>
                </div>

                <div>
                  <span>Batch Completion</span>
                  <strong>{batchProgress}%</strong>
                </div>

                <div>
                  <span>Rejected Production Units</span>
                  <strong>{numberFormat(rejectedUnits)}</strong>
                </div>

                <div>
                  <span>Good Production Units</span>
                  <strong>{numberFormat(goodUnits)}</strong>
                </div>
              </div>
            </section>

            <footer className="footer">
              <span>
                © 2026 SolarPulse 360. Manufacturing Intelligence Platform.
              </span>

              <span>
                <i className="online-dot" /> Live database dashboard
              </span>
            </footer>
          </div>
        ) : active === 'Production Lines' ? (
          <ProductionLines />
        ) : active === 'Products' ? (
          <Products />
        ) : active === 'Production Batches' ? (
          <ProductionBatches />
        ) : active === 'Quality Inspection' ? (
          <QualityInspection />
        ) : active === 'Defect Management' ? (
          <DefectManagement />
        ) : active === 'Inventory' ? (
          <Inventory />
        ) : active === 'Maintenance' ? (
          <Maintenance />
        ) : active === 'Analytics' ? (
          <Analytics />
        ) : (
          <div className="placeholder">
            <div><Gauge size={35} /></div>

            <h2>{active}</h2>

            <p>This workspace is ready for the next development stage.</p>

            <button
              className="primary-button"
              onClick={() => setActive('Overview')}
            >
              <LayoutDashboard size={17} />
              Return to Dashboard
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;