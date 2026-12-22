import { useEffect, useMemo, useState } from 'react';

type PowerBiTab = 'overview' | 'models' | 'capabilities' | 'embed';
type PowerBiMode = 'Streaming' | 'DirectQuery' | 'Import' | 'Governance' | 'AI/ML';
type ServiceFilter = 'all' | 'python-intelligence' | 'postgresql' | 'go-control-plane' | 'nginx-ingress' | 'loki';

type ServiceTelemetryPoint = {
  service: Exclude<ServiceFilter, 'all'>;
  env: 'prod' | 'staging';
  p95LatencyMs: number;
  errorRatePct: number;
  criticalCount: number;
  highCount: number;
  warningCount: number;
  sloRemainingPct: number;
  requestsPerSec: number;
};

const apexDataset: ServiceTelemetryPoint[] = [
  { service: 'python-intelligence', env: 'prod', p95LatencyMs: 1420, errorRatePct: 4.8, criticalCount: 3, highCount: 2, warningCount: 1, sloRemainingPct: 28, requestsPerSec: 68 },
  { service: 'postgresql', env: 'prod', p95LatencyMs: 94, errorRatePct: 0.12, criticalCount: 0, highCount: 2, warningCount: 2, sloRemainingPct: 64, requestsPerSec: 1240 },
  { service: 'go-control-plane', env: 'prod', p95LatencyMs: 14, errorRatePct: 0.01, criticalCount: 0, highCount: 0, warningCount: 1, sloRemainingPct: 96, requestsPerSec: 412 },
  { service: 'nginx-ingress', env: 'prod', p95LatencyMs: 4, errorRatePct: 0.0, criticalCount: 0, highCount: 0, warningCount: 1, sloRemainingPct: 99, requestsPerSec: 1890 },
  { service: 'loki', env: 'staging', p95LatencyMs: 62, errorRatePct: 0.04, criticalCount: 0, highCount: 0, warningCount: 2, sloRemainingPct: 82, requestsPerSec: 210 },
];

const latencyTimeline = [
  { time: '13:30', ms: 210 },
  { time: '13:40', ms: 245 },
  { time: '13:50', ms: 310 },
  { time: '14:00', ms: 480 },
  { time: '14:05', ms: 790 },
  { time: '14:10', ms: 1180 },
  { time: '14:15', ms: 1420 },
  { time: '14:20', ms: 1310 },
];

type PowerBiCapability = {
  id: string;
  name: string;
  mode: PowerBiMode;
  status: 'Active' | 'Healthy' | 'Warning';
  latency: string;
  purpose: string;
  description: string;
};

type DaxMeasure = {
  name: string;
  table: string;
  currentValue: string;
  status: 'Healthy' | 'Warning';
  explanation: string;
  dax: string;
};

const capabilities: PowerBiCapability[] = [
  {
    id: 'live-streaming',
    name: 'Live Telemetry Push Streaming',
    mode: 'Streaming',
    status: 'Active',
    latency: '1.2s push',
    purpose: 'Real-time dashboards without manual refresh',
    description: 'Pushes Prometheus CPU, memory, p95 latency, and 5xx error rates into Power BI real-time tiles.',
  },
  {
    id: 'direct-query',
    name: 'PostgreSQL DirectQuery Bridge',
    mode: 'DirectQuery',
    status: 'Healthy',
    latency: '84 ms',
    purpose: 'Zero-lag operational incident reporting',
    description: 'Queries Go Control Plane incident lifecycle, service health, and remediation audit tables live.',
  },
  {
    id: 'ai-rca-analytics',
    name: 'AI Investigation & Confidence Analytics',
    mode: 'AI/ML',
    status: 'Active',
    latency: '5m sync',
    purpose: 'Tracks Python Intelligence Service accuracy',
    description: 'Correlates RCA confidence scores, false-positive rates, and remediation approval outcomes.',
  },
  {
    id: 'sla-scorecards',
    name: 'Executive SLA & Error Budget Scorecards',
    mode: 'Import',
    status: 'Healthy',
    latency: '15m refresh',
    purpose: 'Leadership & reliability review',
    description: 'Aggregates 30-day availability, MTTR, and error-budget burn across all production services.',
  },
  {
    id: 'anomaly-alerts',
    name: 'Threshold & Anomaly Alert Triggers',
    mode: 'Streaming',
    status: 'Warning',
    latency: 'p95 > 500ms',
    purpose: 'Proactive SLA breach notifications',
    description: 'Fires Power BI data-driven alerts when python-intelligence latency or DB pool usage crosses SLA.',
  },
  {
    id: 'rls-governance',
    name: 'Row-Level Security (RLS) & Audit',
    mode: 'Governance',
    status: 'Healthy',
    latency: 'Enforced',
    purpose: 'Enterprise multi-team access control',
    description: 'Scopes workspace and environment telemetry by operator role, team, and production boundary.',
  },
];

const daxMeasures: DaxMeasure[] = [
  {
    name: 'Incident MTTR (mins)',
    table: 'Incidents',
    currentValue: '38.4m',
    status: 'Healthy',
    explanation: 'Average minutes from alert detection to verified recovery across resolved incidents.',
    dax: 'Incident MTTR = AVERAGEX(FILTER(Incidents, Incidents[status] = "Resolved"), DATEDIFF(Incidents[detected_at], Incidents[resolved_at], MINUTE))',
  },
  {
    name: 'SLO Availability %',
    table: 'ServiceTelemetry',
    currentValue: '99.94%',
    status: 'Healthy',
    explanation: 'Percentage of non-5xx requests across production services in the selected time window.',
    dax: 'SLO Availability % = DIVIDE(SUM(ServiceTelemetry[good_requests]), SUM(ServiceTelemetry[total_requests]), 1)',
  },
  {
    name: 'Error Budget Burn Rate',
    table: 'ServiceObjectives',
    currentValue: '2.4x',
    status: 'Warning',
    explanation: 'Rate at which python-intelligence is consuming its 30-day latency error budget (> 2.0x triggers alert).',
    dax: 'Burn Rate = DIVIDE([Current Error Rate], 1 - [SLO Target], 0)',
  },
  {
    name: 'AI Investigation Accuracy',
    table: 'Investigations',
    currentValue: '87.2%',
    status: 'Healthy',
    explanation: 'Share of AI root-cause hypotheses confirmed by operators during incident resolution.',
    dax: 'AI Accuracy = DIVIDE(COUNTROWS(FILTER(Investigations, Investigations[operator_confirmed] = TRUE())), COUNTROWS(Investigations), 0)',
  },
];

const liveDatasets = [
  { name: 'APEX_Live_Telemetry_Stream', workspace: 'APEX Production', mode: 'Push / Streaming', rowsPerMin: '14,200', status: 'Healthy', lastSync: 'Just now' },
  { name: 'APEX_Incidents_Operational', workspace: 'APEX Production', mode: 'DirectQuery', rowsPerMin: 'On-demand', status: 'Healthy', lastSync: '4s ago' },
  { name: 'APEX_AI_RCA_Metrics', workspace: 'APEX Intelligence', mode: 'Incremental Import', rowsPerMin: '1,840', status: 'Healthy', lastSync: '3m ago' },
  { name: 'APEX_SLO_Monthly_Rollup', workspace: 'APEX Executive', mode: 'Scheduled Import', rowsPerMin: 'Batch', status: 'Warning', lastSync: '14m ago' },
];

export function PowerBiScreen() {
  const configuredUrl = import.meta.env.VITE_POWERBI_REPORT_URL as string | undefined;
  const [activeTab, setActiveTab] = useState<PowerBiTab>('overview');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>('all');
  const [selectedMode, setSelectedMode] = useState<'all' | PowerBiMode>('all');
  const [copiedMeasure, setCopiedMeasure] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % 4), 15000);
    return () => window.clearInterval(id);
  }, [autoRefresh]);

  const filteredData = useMemo(
    () => (serviceFilter === 'all' ? apexDataset : apexDataset.filter((d) => d.service === serviceFilter)),
    [serviceFilter],
  );

  const totals = useMemo(() => {
    const critical = filteredData.reduce((s, d) => s + d.criticalCount, 0);
    const high = filteredData.reduce((s, d) => s + d.highCount, 0);
    const warning = filteredData.reduce((s, d) => s + d.warningCount, 0);
    const allAlerts = Math.max(critical + high + warning, 1);
    const avgLatency = Math.round(filteredData.reduce((s, d) => s + d.p95LatencyMs, 0) / Math.max(filteredData.length, 1));
    const totalRps = filteredData.reduce((s, d) => s + d.requestsPerSec, 0);
    return { critical, high, warning, allAlerts, avgLatency, totalRps };
  }, [filteredData]);

  const adjustedTimeline = useMemo(
    () =>
      latencyTimeline.map((pt, i) => ({
        ...pt,
        ms: i === latencyTimeline.length - 1 ? pt.ms + (tick - 1) * 35 : pt.ms,
      })),
    [tick],
  );

  const visibleCapabilities = selectedMode === 'all' ? capabilities : capabilities.filter((c) => c.mode === selectedMode);

  const handleCopyDax = (name: string, dax: string) => {
    void navigator.clipboard?.writeText(dax);
    setCopiedMeasure(name);
    window.setTimeout(() => setCopiedMeasure((curr) => (curr === name ? null : curr)), 1800);
  };

  // Donut geometry
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const critLen = (totals.critical / totals.allAlerts) * circumference;
  const highLen = (totals.high / totals.allAlerts) * circumference;
  const warnLen = (totals.warning / totals.allAlerts) * circumference;

  // Area chart geometry
  const maxChartMs = 1600;
  const areaCoords = adjustedTimeline
    .map((pt, idx) => {
      const x = (idx / Math.max(adjustedTimeline.length - 1, 1)) * 440;
      const y = 136 - (pt.ms / maxChartMs) * 120;
      return { ...pt, x, y };
    });
  const linePath = areaCoords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L440 136 L0 136 Z`;
  const slaY = 136 - (500 / maxChartMs) * 120;

  return (
    <>
      <div className="page-header">
        <div>
          <div className="module-category">OBSERVABILITY · POWER BI</div>
          <h1>Power BI Live Monitoring</h1>
          <p>Interactive Power BI visuals, semantic models, and live telemetry datasets for APEX.</p>
        </div>
        <div className="inline-actions">
          <span className="badge badge-neutral mono">DEMO DATASET</span>
          <span className="badge badge-healthy">
            <span className="status-dot" />
            Gateway Online · Live
          </span>
          <button
            type="button"
            className="btn"
            aria-pressed={autoRefresh}
            onClick={() => setAutoRefresh((prev) => !prev)}
          >
            Auto-refresh: {autoRefresh ? 'On (15s)' : 'Paused'}
          </button>
          {configuredUrl && (
            <a className="btn btn-primary" href={configuredUrl} target="_blank" rel="noreferrer">
              Open in Power BI ↗
            </a>
          )}
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="pbi-tabs" role="tablist" aria-label="Power BI monitoring sections">
        {([
          { id: 'overview', label: 'Live Visuals & Dashboard' },
          { id: 'models', label: 'Semantic Models & DAX' },
          { id: 'capabilities', label: 'Capabilities & Datasets' },
          { id: 'embed', label: 'Report Embed & Setup' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`pbi-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div role="tabpanel" className="pbi-panel">
          {/* Power BI Slicer Bar */}
          <section className="card filter-card">
            <div className="filter-bar">
              <span className="cell-subtitle mono">POWER BI SLICER · SERVICE</span>
              <div className="inline-actions" role="group" aria-label="Slice Power BI visuals by service">
                {(['all', 'python-intelligence', 'postgresql', 'go-control-plane', 'nginx-ingress', 'loki'] as const).map((svc) => (
                  <button
                    key={svc}
                    type="button"
                    className={`btn btn-sm ${serviceFilter === svc ? 'btn-primary' : ''}`}
                    onClick={() => setServiceFilter(svc)}
                  >
                    {svc === 'all' ? 'All Services' : svc}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* KPI Strip */}
          <div className="kpi-grid">
            <div className="card">
              <div className="kpi-label"><span>Filtered Throughput</span></div>
              <div className="kpi-value mono">{totals.totalRps.toLocaleString()} req/s</div>
              <div className="kpi-meta">Across {filteredData.length} monitored service(s)</div>
            </div>
            <div className="card">
              <div className="kpi-label"><span>Mean P95 Latency</span></div>
              <div className={`kpi-value mono ${totals.avgLatency > 500 ? 'text-danger' : 'text-success'}`}>
                {totals.avgLatency} ms
              </div>
              <div className="kpi-meta">SLA threshold: &lt; 500 ms</div>
            </div>
            <div className="card">
              <div className="kpi-label"><span>Active Alerts</span></div>
              <div className="kpi-value mono text-warning">{totals.critical + totals.high + totals.warning}</div>
              <div className="kpi-meta">{totals.critical} Critical · {totals.high} High · {totals.warning} Warning</div>
            </div>
            <div className="card">
              <div className="kpi-label"><span>Gateway Status</span></div>
              <div className="kpi-value mono text-success">Online</div>
              <div className="kpi-meta">DirectQuery (84 ms) + Push Stream</div>
            </div>
          </div>

          {/* 4-Visual Power BI Canvas */}
          <div className="grid-2">
            {/* Visual 1: Clustered Column Chart */}
            <section className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Alerts by Service &amp; Severity</div>
                  <div className="card-subtitle">Stacked operational alert volume (click bar to slice)</div>
                </div>
                <span className="badge badge-neutral mono">Column Visual</span>
              </div>
              <div className="pbi-bar-chart" role="img" aria-label="Alerts by service bar chart">
                {apexDataset.map((row) => {
                  const total = row.criticalCount + row.highCount + row.warningCount;
                  const isDimmed = serviceFilter !== 'all' && serviceFilter !== row.service;
                  return (
                    <button
                      key={row.service}
                      type="button"
                      className={`pbi-bar-row ${isDimmed ? 'is-dimmed' : ''}`}
                      onClick={() => setServiceFilter((curr) => (curr === row.service ? 'all' : row.service))}
                    >
                      <span className="pbi-bar-label mono">{row.service}</span>
                      <span className="pbi-bar-track">
                        {row.criticalCount > 0 && (
                          <span className="pbi-seg pbi-seg-critical" style={{ width: `${(row.criticalCount / 6) * 100}%` }} />
                        )}
                        {row.highCount > 0 && (
                          <span className="pbi-seg pbi-seg-high" style={{ width: `${(row.highCount / 6) * 100}%` }} />
                        )}
                        {row.warningCount > 0 && (
                          <span className="pbi-seg pbi-seg-warning" style={{ width: `${(row.warningCount / 6) * 100}%` }} />
                        )}
                      </span>
                      <span className="pbi-bar-val mono">{total}</span>
                    </button>
                  );
                })}
              </div>
              <div className="pbi-legend mono">
                <span><i className="pbi-dot pbi-seg-critical" /> Critical ({totals.critical})</span>
                <span><i className="pbi-dot pbi-seg-high" /> High ({totals.high})</span>
                <span><i className="pbi-dot pbi-seg-warning" /> Warning ({totals.warning})</span>
              </div>
            </section>

            {/* Visual 2: Donut Chart */}
            <section className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Severity Distribution</div>
                  <div className="card-subtitle">Share of active signals in current slicer</div>
                </div>
                <span className="badge badge-neutral mono">Donut Visual</span>
              </div>
              <div className="pbi-donut-wrap">
                <svg className="pbi-donut-svg" viewBox="0 0 110 110" role="img" aria-label="Severity distribution donut chart">
                  <circle cx="55" cy="55" r={radius} fill="none" className="pbi-donut-track" strokeWidth="14" />
                  <circle
                    cx="55"
                    cy="55"
                    r={radius}
                    fill="none"
                    className="pbi-donut-critical"
                    strokeWidth="14"
                    strokeDasharray={`${critLen} ${circumference}`}
                    strokeDashoffset="0"
                    transform="rotate(-90 55 55)"
                  />
                  <circle
                    cx="55"
                    cy="55"
                    r={radius}
                    fill="none"
                    className="pbi-donut-high"
                    strokeWidth="14"
                    strokeDasharray={`${highLen} ${circumference}`}
                    strokeDashoffset={-critLen}
                    transform="rotate(-90 55 55)"
                  />
                  <circle
                    cx="55"
                    cy="55"
                    r={radius}
                    fill="none"
                    className="pbi-donut-warning"
                    strokeWidth="14"
                    strokeDasharray={`${warnLen} ${circumference}`}
                    strokeDashoffset={-(critLen + highLen)}
                    transform="rotate(-90 55 55)"
                  />
                  <text x="55" y="53" textAnchor="middle" className="pbi-donut-total mono">
                    {totals.critical + totals.high + totals.warning}
                  </text>
                  <text x="55" y="67" textAnchor="middle" className="pbi-donut-sub">
                    signals
                  </text>
                </svg>

                <div className="pbi-donut-stats">
                  <div className="pbi-stat-row">
                    <span><i className="pbi-dot pbi-seg-critical" /> Critical</span>
                    <strong className="mono">{Math.round((totals.critical / totals.allAlerts) * 100)}%</strong>
                  </div>
                  <div className="pbi-stat-row">
                    <span><i className="pbi-dot pbi-seg-high" /> High</span>
                    <strong className="mono">{Math.round((totals.high / totals.allAlerts) * 100)}%</strong>
                  </div>
                  <div className="pbi-stat-row">
                    <span><i className="pbi-dot pbi-seg-warning" /> Warning</span>
                    <strong className="mono">{Math.round((totals.warning / totals.allAlerts) * 100)}%</strong>
                  </div>
                </div>
              </div>
            </section>

            {/* Visual 3: Area Chart with SLA Reference Line */}
            <section className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">P95 Latency vs SLA Threshold</div>
                  <div className="card-subtitle">Push streaming telemetry · hover points to inspect</div>
                </div>
                <span className="badge badge-critical mono">
                  {hoveredPoint !== null ? `${adjustedTimeline[hoveredPoint].time} · ${adjustedTimeline[hoveredPoint].ms} ms` : `${adjustedTimeline[adjustedTimeline.length - 1].ms} ms`}
                </span>
              </div>
              <svg className="pbi-area-svg" viewBox="0 0 440 150" preserveAspectRatio="none" role="img" aria-label="P95 latency area chart">
                <line x1="0" y1={slaY} x2="440" y2={slaY} className="pbi-sla-line" strokeDasharray="4 4" />
                <path d={areaPath} className="pbi-area-fill" />
                <path d={linePath} className="pbi-area-line" fill="none" />
                {areaCoords.map((pt, idx) => (
                  <circle
                    key={pt.time}
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredPoint === idx ? 5 : 3}
                    className="pbi-area-dot"
                    onMouseEnter={() => setHoveredPoint(idx)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                ))}
              </svg>
              <div className="pbi-tile-footer mono">
                <span>13:30</span>
                <span>SLA: 500 ms (dashed)</span>
                <span>14:20</span>
              </div>
            </section>

            {/* Visual 4: SLO Error Budget Remaining */}
            <section className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">30-Day Error Budget Remaining</div>
                  <div className="card-subtitle">Service reliability health scorecards</div>
                </div>
                <span className="badge badge-neutral mono">Gauge Bars</span>
              </div>
              <div className="meter-group">
                {filteredData.map((row) => {
                  const toneClass = row.sloRemainingPct < 40
                    ? 'meter-fill-danger'
                    : row.sloRemainingPct < 75
                      ? 'meter-fill-warning'
                      : 'meter-fill-success';
                  return (
                    <div key={row.service} className="meter-row">
                      <div className="meter-label-row">
                        <span className="mono">{row.service}</span>
                        <span className="mono text-primary font-semibold">{row.sloRemainingPct}%</span>
                      </div>
                      <div className="meter-track">
                        <div className={`meter-fill ${toneClass}`} style={{ width: `${row.sloRemainingPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* End-to-End APEX -> Power BI Dataflow */}
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">How APEX Feeds Power BI</div>
                <div className="card-subtitle">End-to-end observability pipeline from raw signals to executive reporting</div>
              </div>
              <span className="badge badge-info">Architecture Flow</span>
            </div>
            <div className="pbi-pipeline">
              <div className="pbi-stage">
                <span className="badge badge-neutral mono">1 · Collect</span>
                <strong>Prometheus, Loki &amp; Tempo</strong>
                <p>Scrapes service CPU, memory, p95 latency, logs, and traces every 15s.</p>
              </div>
              <span className="pbi-arrow" aria-hidden="true">→</span>
              <div className="pbi-stage">
                <span className="badge badge-neutral mono">2 · Correlate</span>
                <strong>Go Control Plane &amp; PostgreSQL</strong>
                <p>Stores incidents, service health, AI investigations, and audit records.</p>
              </div>
              <span className="pbi-arrow" aria-hidden="true">→</span>
              <div className="pbi-stage">
                <span className="badge badge-info mono">3 · Stream / Query</span>
                <strong>Power BI Push API &amp; DirectQuery</strong>
                <p>Streams live telemetry tiles (1.2s) and queries incidents on-demand.</p>
              </div>
              <span className="pbi-arrow" aria-hidden="true">→</span>
              <div className="pbi-stage">
                <span className="badge badge-healthy mono">4 · Decide</span>
                <strong>SLA Scorecards &amp; Alerts</strong>
                <p>Delivers MTTR trends, error-budget burn, and threshold alerts.</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'models' && (
        <div role="tabpanel" className="pbi-panel">
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">APEX Semantic Model &amp; DAX Measures</div>
                <div className="card-subtitle">Core KPI definitions shared across Power BI operational and executive reports</div>
              </div>
              <span className="badge badge-neutral mono">4 Core Measures</span>
            </div>
            <div className="pbi-dax-grid">
              {daxMeasures.map((m) => (
                <article key={m.name} className="powerbi-cap-card">
                  <div className="powerbi-cap-head">
                    <span className="badge badge-neutral mono">{m.table}</span>
                    <span className={`badge ${m.status === 'Warning' ? 'badge-warning' : 'badge-healthy'} mono`}>
                      {m.currentValue}
                    </span>
                  </div>
                  <strong className="powerbi-cap-title">{m.name}</strong>
                  <p className="powerbi-cap-desc">{m.explanation}</p>
                  <pre className="pbi-dax-code mono">{m.dax}</pre>
                  <div className="inline-actions">
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleCopyDax(m.name, m.dax)}
                    >
                      {copiedMeasure === m.name ? 'Copied DAX' : 'Copy DAX'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'capabilities' && (
        <div role="tabpanel" className="pbi-panel">
          <section className="card module-card">
            <div className="card-header">
              <div>
                <div className="card-title">Power BI Capabilities</div>
                <div className="card-subtitle">Live status across streaming, DirectQuery, AI analytics, and governance</div>
              </div>
              <div className="inline-actions" role="group" aria-label="Filter Power BI capabilities">
                {(['all', 'Streaming', 'DirectQuery', 'AI/ML', 'Import', 'Governance'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`btn btn-sm ${selectedMode === mode ? 'btn-primary' : ''}`}
                    onClick={() => setSelectedMode(mode)}
                  >
                    {mode === 'all' ? 'All' : mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="powerbi-cap-grid">
              {visibleCapabilities.map((cap) => (
                <article key={cap.id} className="powerbi-cap-card">
                  <div className="powerbi-cap-head">
                    <span className="badge badge-neutral mono">{cap.mode}</span>
                    <span className={`badge ${cap.status === 'Warning' ? 'badge-warning' : 'badge-healthy'}`}>
                      <span className="status-dot" />
                      {cap.status}
                    </span>
                  </div>
                  <strong className="powerbi-cap-title">{cap.name}</strong>
                  <div className="cell-subtitle">{cap.purpose}</div>
                  <p className="powerbi-cap-desc">{cap.description}</p>
                  <div className="powerbi-cap-meta mono">Sync: {cap.latency}</div>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Connected Datasets &amp; Sync Health</div>
                <div className="card-subtitle">Workspace semantic models backing APEX Power BI reports</div>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Dataset</th>
                    <th>Mode</th>
                    <th>Throughput</th>
                    <th>Status</th>
                    <th>Last Sync</th>
                  </tr>
                </thead>
                <tbody>
                  {liveDatasets.map((ds) => (
                    <tr key={ds.name}>
                      <td>
                        <div className="cell-title mono">{ds.name}</div>
                        <div className="cell-subtitle">{ds.workspace}</div>
                      </td>
                      <td className="mono">{ds.mode}</td>
                      <td className="mono">{ds.rowsPerMin}</td>
                      <td>
                        <span className={`badge ${ds.status === 'Warning' ? 'badge-warning' : 'badge-healthy'}`}>
                          <span className="status-dot" />
                          {ds.status}
                        </span>
                      </td>
                      <td className="mono">{ds.lastSync}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'embed' && (
        <div role="tabpanel" className="pbi-panel">
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Live Power BI Report Embed</div>
                <div className="card-subtitle">Render your interactive Power BI workspace report directly inside APEX</div>
              </div>
              <span className="badge badge-info">Embed Ready</span>
            </div>
            {configuredUrl ? (
              <div className="powerbi-embed-wrap">
                <iframe
                  title="Power BI Live Monitoring Report"
                  src={configuredUrl}
                  className="powerbi-iframe"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="powerbi-embed-placeholder">
                <div className="cell-title">Connect your Power BI Report URL</div>
                <p className="prose-muted">
                  Add <code className="mono">VITE_POWERBI_REPORT_URL</code> to <code className="mono">frontend/control-panel/.env.local</code> and restart Vite to embed your live Power BI dashboard here.
                </p>
                <div className="evidence-log mono">
                  VITE_POWERBI_REPORT_URL=https://app.powerbi.com/reportEmbed?reportId=YOUR_REPORT_ID
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
