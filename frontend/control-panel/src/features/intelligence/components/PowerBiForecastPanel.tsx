import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CapacitySimulator } from './CapacitySimulator';

type ForecastService = 'all' | 'python-intelligence' | 'postgresql' | 'go-control-plane' | 'nginx-ingress';
type ForecastMetric = 'cpu' | 'memory' | 'latency' | 'db_pool';
type ForecastHorizon = '6h' | '24h' | '7d';

type ForecastPoint = {
  label: string;
  observed: number | null;
  forecast: number;
  lower: number;
  upper: number;
};

const metricMeta: Record<ForecastMetric, { label: string; unit: string; threshold: number; maxScale: number }> = {
  cpu: { label: 'CPU Utilization', unit: '%', threshold: 85, maxScale: 100 },
  memory: { label: 'Memory Utilization', unit: '%', threshold: 85, maxScale: 100 },
  latency: { label: 'P95 Latency', unit: 'ms', threshold: 500, maxScale: 1600 },
  db_pool: { label: 'DB Connection Pool', unit: '%', threshold: 85, maxScale: 100 },
};

const serviceBaselines: Record<ForecastService, Record<ForecastMetric, number>> = {
  all: { cpu: 64, memory: 71, latency: 320, db_pool: 68 },
  'python-intelligence': { cpu: 82, memory: 79, latency: 1180, db_pool: 54 },
  postgresql: { cpu: 72, memory: 76, latency: 92, db_pool: 86 },
  'go-control-plane': { cpu: 26, memory: 34, latency: 18, db_pool: 28 },
  'nginx-ingress': { cpu: 14, memory: 22, latency: 6, db_pool: 10 },
};

const horizonLabels: Record<ForecastHorizon, string[]> = {
  '6h': ['-2h', '-1h', 'Now', '+1h', '+2h', '+3h', '+4h', '+6h'],
  '24h': ['-6h', '-3h', 'Now', '+4h', '+8h', '+12h', '+18h', '+24h'],
  '7d': ['-2d', '-1d', 'Now', '+1d', '+2d', '+4d', '+5d', '+7d'],
};

export function PowerBiForecastPanel() {
  const [service, setService] = useState<ForecastService>('all');
  const [metric, setMetric] = useState<ForecastMetric>('cpu');
  const [horizon, setHorizon] = useState<ForecastHorizon>('24h');
  const [streaming, setStreaming] = useState(true);
  const [streamTick, setStreamTick] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showEmbed, setShowEmbed] = useState(false);

  const powerBiUrl = (import.meta.env.VITE_POWERBI_FORECAST_URL || import.meta.env.VITE_POWERBI_REPORT_URL) as string | undefined;

  useEffect(() => {
    if (!streaming) return;
    const id = window.setInterval(() => setStreamTick((t) => (t + 1) % 6), 5000);
    return () => window.clearInterval(id);
  }, [streaming]);

  const meta = metricMeta[metric];
  const base = serviceBaselines[service][metric];

  const series: ForecastPoint[] = useMemo(() => {
    const labels = horizonLabels[horizon];
    const jitter = [0, 3, -2, 4, -1, 2][streamTick];
    const horizonSlope = horizon === '6h' ? 0.06 : horizon === '24h' ? 0.14 : 0.22;

    return labels.map((label, idx) => {
      const isObserved = idx <= 2;
      const stepFactor = idx - 2;
      const wave = Math.sin(idx * 0.9 + streamTick * 0.5) * (meta.maxScale * 0.03);
      const raw = isObserved
        ? base + (idx - 2) * (base * 0.03) + jitter * (metric === 'latency' ? 12 : 1) + wave
        : base + stepFactor * (base * horizonSlope * 0.35) + wave;
      const clamped = Math.max(2, Math.min(meta.maxScale, Math.round(raw)));
      const bandWidth = Math.max(4, Math.round(meta.maxScale * (0.04 + Math.max(stepFactor, 0) * 0.018)));
      return {
        label,
        observed: isObserved ? clamped : null,
        forecast: clamped,
        lower: Math.max(0, clamped - bandWidth),
        upper: Math.min(meta.maxScale, clamped + bandWidth),
      };
    });
  }, [base, horizon, meta.maxScale, metric, streamTick]);

  const currentVal = series[2].observed ?? series[2].forecast;
  const peakPoint = series.reduce((best, pt) => (pt.forecast > best.forecast ? pt : best), series[0]);
  const isBreachRisk = peakPoint.forecast >= meta.threshold;

  // SVG chart coordinates (viewBox 0 0 760 220)
  const w = 760;
  const h = 200;
  const padTop = 14;
  const padBottom = 18;
  const plotH = h - padTop - padBottom;
  const toY = (v: number) => padTop + plotH - (v / meta.maxScale) * plotH;
  const toX = (i: number) => (i / Math.max(series.length - 1, 1)) * w;

  const observedPts = series.filter((p) => p.observed !== null);
  const observedPath = observedPts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)} ${toY(p.observed ?? p.forecast).toFixed(1)}`)
    .join(' ');
  const forecastPath = series
    .slice(2)
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i + 2).toFixed(1)} ${toY(p.forecast).toFixed(1)}`)
    .join(' ');

  const upperBand = series.slice(2).map((p, i) => `${toX(i + 2).toFixed(1)},${toY(p.upper).toFixed(1)}`).join(' ');
  const lowerBand = [...series.slice(2)].reverse().map((p, i, arr) => `${toX(arr.length - 1 - i + 2).toFixed(1)},${toY(p.lower).toFixed(1)}`).join(' ');
  const bandPoints = `${upperBand} ${lowerBand}`;
  const thresholdY = toY(meta.threshold);
  const activePoint = hoveredIdx !== null ? series[hoveredIdx] : peakPoint;

  return (
    <>
      <CapacitySimulator />

      {/* KPI Summary */}
      <div className="ai-summary-grid">
        <article className="card ai-stat">
          <span>Current Stream ({meta.label})</span>
          <strong className="mono">{currentVal}{meta.unit}</strong>
          <small>Power BI Push Stream · {streaming ? 'Live (5s)' : 'Paused'}</small>
        </article>
        <article className="card ai-stat">
          <span>Projected Peak ({horizon})</span>
          <strong className={`mono ${isBreachRisk ? 'text-danger' : 'text-success'}`}>
            {peakPoint.forecast}{meta.unit}
          </strong>
          <small>Expected at {peakPoint.label} · CI {peakPoint.lower}–{peakPoint.upper}{meta.unit}</small>
        </article>
        <article className="card ai-stat">
          <span>Capacity Outlook</span>
          <strong className={isBreachRisk ? 'text-warning' : 'text-success'}>
            {isBreachRisk ? 'Threshold Risk' : 'Within Limits'}
          </strong>
          <small>SLA threshold: {meta.threshold}{meta.unit}</small>
        </article>
      </div>

      {/* Interactive Power BI Controls */}
      <section className="card filter-card">
        <div className="filter-bar">
          <span className="badge badge-neutral mono">POWER BI STREAM</span>
          <select
            className="input"
            aria-label="Select service to forecast"
            value={service}
            onChange={(e) => setService(e.target.value as ForecastService)}
          >
            <option value="all">Service: All Services</option>
            <option value="python-intelligence">python-intelligence</option>
            <option value="postgresql">postgresql</option>
            <option value="go-control-plane">go-control-plane</option>
            <option value="nginx-ingress">nginx-ingress</option>
          </select>

          <select
            className="input"
            aria-label="Select telemetry metric"
            value={metric}
            onChange={(e) => setMetric(e.target.value as ForecastMetric)}
          >
            <option value="cpu">Metric: CPU Utilization</option>
            <option value="memory">Metric: Memory Utilization</option>
            <option value="latency">Metric: P95 Latency (ms)</option>
            <option value="db_pool">Metric: DB Connection Pool</option>
          </select>

          <div className="inline-actions" role="group" aria-label="Forecast horizon">
            {(['6h', '24h', '7d'] as const).map((hOpt) => (
              <button
                key={hOpt}
                type="button"
                className={`btn btn-sm ${horizon === hOpt ? 'btn-primary' : ''}`}
                onClick={() => setHorizon(hOpt)}
              >
                {hOpt}
              </button>
            ))}
          </div>

          <div className="inline-actions">
            <button
              type="button"
              className="btn btn-sm"
              aria-pressed={streaming}
              onClick={() => setStreaming((s) => !s)}
            >
              {streaming ? 'Streaming: Live' : 'Streaming: Paused'}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setStreamTick((t) => (t + 1) % 6)}
            >
              Push Sample
            </button>
            <Link className="btn btn-sm" to="/powerbi">
              Power BI Workspace →
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Power BI Forecast Visual */}
      <section className="card ai-content-card">
        <div className="card-header">
          <div>
            <div className="card-title">
              Power BI Streaming Forecast · {meta.label}
            </div>
            <div className="card-subtitle">
              Live observed stream + Power BI exponential smoothing forecast ({horizon} horizon)
            </div>
          </div>
          <div className="inline-actions">
            <span className="badge badge-info mono">
              {activePoint.label}: {activePoint.forecast}{meta.unit} (CI {activePoint.lower}–{activePoint.upper})
            </span>
            {powerBiUrl && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowEmbed((prev) => !prev)}
              >
                {showEmbed ? 'Show Interactive Chart' : 'Show Power BI Embed'}
              </button>
            )}
          </div>
        </div>

        {showEmbed && powerBiUrl ? (
          <div className="powerbi-embed-wrap">
            <iframe title="Power BI Forecasting Report" src={powerBiUrl} className="powerbi-iframe" allowFullScreen />
          </div>
        ) : (
          <>
            <div className="pbi-forecast-plot">
              <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="pbi-forecast-svg" role="img" aria-label={`Power BI forecast chart for ${meta.label}`}>
                <line x1="0" y1={thresholdY} x2={w} y2={thresholdY} className="pbi-sla-line" strokeDasharray="5 4" />
                <line x1={toX(2)} y1={padTop} x2={toX(2)} y2={h - padBottom} className="pbi-now-line" strokeDasharray="3 3" />
                <polygon points={bandPoints} className="pbi-forecast-band" />
                <path d={observedPath} fill="none" className="pbi-observed-line" />
                <path d={forecastPath} fill="none" className="pbi-forecast-line" strokeDasharray="6 4" />
                {series.map((pt, idx) => (
                  <circle
                    key={pt.label}
                    cx={toX(idx)}
                    cy={toY(pt.forecast)}
                    r={hoveredIdx === idx ? 5.5 : 3.5}
                    className={idx <= 2 ? 'pbi-observed-dot' : 'pbi-forecast-dot'}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                ))}
              </svg>
            </div>
            <div className="pbi-forecast-x mono">
              {series.map((pt) => (
                <span key={pt.label}>{pt.label}</span>
              ))}
            </div>
            <div className="pbi-legend mono">
              <span><i className="pbi-dot pbi-dot-observed" /> Observed Stream</span>
              <span><i className="pbi-dot pbi-dot-forecast" /> Power BI Forecast</span>
              <span><i className="pbi-dot pbi-seg-warning" /> SLA Threshold ({meta.threshold}{meta.unit})</span>
            </div>
          </>
        )}
      </section>
    </>
  );
}

