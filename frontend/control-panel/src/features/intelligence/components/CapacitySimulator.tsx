import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SIMULATION_CONFIG,
  computeRecommendedReplicas,
  simulate,
  type Point,
  type SimulationStatus,
} from '../forecasting/simulation';

const HOUR_MS = 3600_000;
const BASE_NOW = Date.UTC(2026, 11, 17, 14, 15, 0);

// Sample trailing 8-hour PostgreSQL/worker pool utilization (%) with a realistic spike
const BASELINE_POINTS: Point[] = [
  { t: BASE_NOW - 7 * HOUR_MS, value: 42 },
  { t: BASE_NOW - 6 * HOUR_MS, value: 44 },
  { t: BASE_NOW - 5 * HOUR_MS, value: 43 },
  { t: BASE_NOW - 4 * HOUR_MS, value: 45 },
  { t: BASE_NOW - 3 * HOUR_MS, value: 64 },
  { t: BASE_NOW - 2 * HOUR_MS, value: 68 },
  { t: BASE_NOW - 1 * HOUR_MS, value: 63 },
  { t: BASE_NOW, value: 66 },
];

const timeFmt = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function formatDuration(ms: number): string {
  const totalMins = Math.max(1, Math.round(ms / 60_000));
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

function StatusIcon({ status }: { status: SimulationStatus }) {
  if (status === 'critical') return <span aria-hidden="true">⚠</span>;
  if (status === 'warning') return <span aria-hidden="true">◐</span>;
  return <span aria-hidden="true">✓</span>;
}

export function CapacitySimulator() {
  const [traffic, setTraffic] = useState(1.0);
  const [replicas, setReplicas] = useState<number>(SIMULATION_CONFIG.baselineReplicas);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredAnomalyIdx, setHoveredAnomalyIdx] = useState<number | null>(null);

  const rafRef = useRef<number | null>(null);
  const pendingTraffic = useRef<number | null>(null);
  const pendingReplicas = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const scheduleUpdate = (nextTraffic?: number, nextReplicas?: number) => {
    if (nextTraffic !== undefined) pendingTraffic.current = nextTraffic;
    if (nextReplicas !== undefined) pendingReplicas.current = nextReplicas;
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      if (pendingTraffic.current !== null) {
        setTraffic(pendingTraffic.current);
        pendingTraffic.current = null;
      }
      if (pendingReplicas.current !== null) {
        setReplicas(pendingReplicas.current);
        pendingReplicas.current = null;
      }
    });
  };

  const baselineResult = useMemo(
    () => simulate(BASELINE_POINTS, { trafficMultiplier: 1, replicas: SIMULATION_CONFIG.baselineReplicas }),
    [],
  );

  const simResult = useMemo(
    () => simulate(BASELINE_POINTS, { trafficMultiplier: traffic, replicas }),
    [traffic, replicas],
  );

  const recommendedReplicas = useMemo(
    () => computeRecommendedReplicas(BASELINE_POINTS, traffic),
    [traffic],
  );

  // Combine observed + projected points onto a unified time axis
  const allTimes = useMemo(() => {
    const obsTimes = BASELINE_POINTS.slice(0, -1).map((p) => p.t);
    const projTimes = simResult.series.map((p) => p.t);
    return [...obsTimes, ...projTimes];
  }, [simResult.series]);

  const minT = allTimes[0];
  const maxT = allTimes[allTimes.length - 1];
  const tSpan = Math.max(1, maxT - minT);

  const w = 720;
  const h = 230;
  const padTop = 18;
  const padBottom = 24;
  const plotH = h - padTop - padBottom;
  const toX = (t: number) => ((t - minT) / tSpan) * w;
  const toY = (v: number) => padTop + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

  const obsPath = BASELINE_POINTS.map(
    (p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.t).toFixed(1)} ${toY(p.value).toFixed(1)}`,
  ).join(' ');

  const baseProjPath = simResult.baselineSeries
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.t).toFixed(1)} ${toY(p.value).toFixed(1)}`)
    .join(' ');

  const simProjPath = simResult.series
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.t).toFixed(1)} ${toY(p.value).toFixed(1)}`)
    .join(' ');

  const nowX = toX(BASE_NOW);
  const satY = toY(SIMULATION_CONFIG.saturationThresholdPct);
  const targetY = toY(SIMULATION_CONFIG.recommendedTargetPct);
  const exhaustionT = simResult.timeToExhaustion !== null ? BASE_NOW + simResult.timeToExhaustion : null;
  const exhaustionX = exhaustionT !== null ? toX(exhaustionT) : null;

  // Verdict headline & delta copy
  const headline =
    simResult.timeToExhaustion === null
      ? 'Safe for 24h+'
      : simResult.timeToExhaustion === 0
        ? 'Pool saturated now'
        : `Pool saturates in ${formatDuration(simResult.timeToExhaustion)}`;

  const deltaText = useMemo(() => {
    const baseT = baselineResult.timeToExhaustion;
    const simT = simResult.timeToExhaustion;
    if (traffic === 1 && replicas === SIMULATION_CONFIG.baselineReplicas) {
      return 'Matches current production settings';
    }
    if (baseT === null && simT === null) return 'Both configurations stay safe for 24h+';
    if (baseT !== null && simT === null) return 'Eliminates 24h saturation risk vs. current';
    if (baseT === null && simT !== null) return `Saturates within ${formatDuration(simT)} vs. safe current`;
    if (baseT !== null && simT !== null) {
      const diff = simT - baseT;
      if (Math.abs(diff) < 60_000) return 'Same exhaustion time as current';
      return diff > 0
        ? `+${formatDuration(diff)} gained vs. current`
        : `${formatDuration(Math.abs(diff))} earlier vs. current`;
    }
    return '';
  }, [baselineResult.timeToExhaustion, simResult.timeToExhaustion, traffic, replicas]);

  const recommendationText = useMemo(() => {
    if (recommendedReplicas === null) {
      return `Even 12 replicas exceed ${SIMULATION_CONFIG.recommendedTargetPct}% at ${traffic.toFixed(1)}x traffic — reduce load or shed traffic.`;
    }
    const needed = recommendedReplicas - replicas;
    if (needed <= 0) {
      return `Current ${replicas} replicas keep peak under ${SIMULATION_CONFIG.recommendedTargetPct}% at ${traffic.toFixed(1)}x traffic.`;
    }
    return `Add ${needed} replica${needed > 1 ? 's' : ''} (${recommendedReplicas} total) to stay under ${SIMULATION_CONFIG.recommendedTargetPct}% at ${traffic.toFixed(1)}x traffic.`;
  }, [recommendedReplicas, replicas, traffic]);

  const handleReset = () => {
    setTraffic(1.0);
    setReplicas(SIMULATION_CONFIG.baselineReplicas);
  };

  const hoveredProj = hoveredIdx !== null ? simResult.series[hoveredIdx] : null;
  const hoveredBase = hoveredIdx !== null ? simResult.baselineSeries[hoveredIdx] : null;
  const activeAnomaly = hoveredAnomalyIdx !== null ? simResult.anomalies[hoveredAnomalyIdx] : null;

  return (
    <section className="card sim-shell" aria-label="What-If Capacity Simulator">
      <div className="card-header">
        <div>
          <div className="card-title">What-If Capacity Simulator</div>
          <div className="card-subtitle">
            Simulate traffic surges and worker scaling before saturation hits
          </div>
        </div>
        <div className="inline-actions">
          <span className="badge badge-neutral mono">DEMO DATA</span>
          <span
            className="sim-estimate-note"
            title="Linear trend over trailing 6 hours scaled by (trafficMultiplier × baselineReplicas / replicas). Assumes uniform worker load distribution."
          >
            <span aria-hidden="true">ⓘ</span> Estimate · simplified linear model
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="sim-controls">
        <div className="sim-slider-group">
          <div className="sim-slider-head">
            <label htmlFor="sim-traffic">Traffic Load</label>
            <span className="mono text-primary font-semibold">{traffic.toFixed(1)}x</span>
          </div>
          <input
            id="sim-traffic"
            type="range"
            min="1"
            max="3"
            step="0.1"
            value={traffic}
            aria-valuetext={`${traffic.toFixed(1)} times traffic`}
            className="sim-range"
            onChange={(e) => scheduleUpdate(parseFloat(e.target.value), undefined)}
          />
          <div className="sim-range-ticks mono">
            <span>1.0x</span>
            <span>2.0x</span>
            <span>3.0x</span>
          </div>
        </div>

        <div className="sim-slider-group">
          <div className="sim-slider-head">
            <label htmlFor="sim-replicas">Worker Replicas</label>
            <span className="mono text-primary font-semibold">{replicas} replicas</span>
          </div>
          <input
            id="sim-replicas"
            type="range"
            min="2"
            max="6"
            step="1"
            value={replicas}
            aria-valuetext={`${replicas} worker replicas`}
            className="sim-range"
            onChange={(e) => scheduleUpdate(undefined, parseInt(e.target.value, 10))}
          />
          <div className="sim-range-ticks mono">
            <span>2</span>
            <span>4</span>
            <span>6</span>
          </div>
        </div>

        <div className="sim-presets" role="group" aria-label="Simulation presets">
          <button
            type="button"
            className={`btn btn-sm ${traffic === 1 && replicas === 2 ? 'btn-primary' : ''}`}
            onClick={handleReset}
          >
            Current
          </button>
          <button
            type="button"
            className={`btn btn-sm ${traffic === 3 && replicas === 2 ? 'btn-primary' : ''}`}
            onClick={() => {
              setTraffic(3.0);
              setReplicas(2);
            }}
          >
            Black Friday (3x)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${replicas === 4 && traffic === 1 ? 'btn-primary' : ''}`}
            onClick={() => {
              setReplicas((r) => Math.min(6, r + 2));
            }}
          >
            Scale out (+2 replicas)
          </button>
          <button type="button" className="btn btn-sm" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>

      {/* Main Layout: Chart + Verdict Panel */}
      <div className="sim-grid">
        <div className="sim-chart-box">
          <div className="sim-chart-meta">
            <span className="cell-subtitle mono">
              {activeAnomaly
                ? `Anomaly: ${activeAnomaly.reason}`
                : hoveredProj && hoveredBase
                  ? `${timeFmt.format(hoveredProj.t)} · Baseline ${Math.round(hoveredBase.value)}% · Simulated ${Math.round(hoveredProj.value)}%`
                  : 'Hover chart points or anomaly bands to inspect'}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${w} ${h}`}
            preserveAspectRatio="none"
            className="sim-svg"
            role="img"
            aria-label="What-If Capacity Simulator projection chart"
          >
            {/* Anomaly shaded regions on observed baseline */}
            {simResult.anomalies.map((anom, idx) => {
              const x1 = toX(anom.startT);
              const x2 = toX(anom.endT);
              return (
                <rect
                  key={`${anom.startT}-${idx}`}
                  x={x1}
                  y={padTop}
                  width={Math.max(8, x2 - x1)}
                  height={plotH}
                  className="sim-anomaly-band"
                  onMouseEnter={() => setHoveredAnomalyIdx(idx)}
                  onMouseLeave={() => setHoveredAnomalyIdx(null)}
                >
                  <title>{anom.reason}</title>
                </rect>
              );
            })}

            {/* 80% target & 100% saturation threshold lines */}
            <line x1="0" y1={targetY} x2={w} y2={targetY} className="sim-target-line" strokeDasharray="4 4" />
            <line x1="0" y1={satY} x2={w} y2={satY} className="sim-sat-line" strokeDasharray="4 4" />

            {/* Now divider */}
            <line x1={nowX} y1={padTop} x2={nowX} y2={h - padBottom} className="pbi-now-line" strokeDasharray="3 3" />
            <text x={nowX + 4} y={padTop + 10} className="sim-axis-label mono">Now</text>

            {/* Exhaustion marker */}
            {exhaustionX !== null && simResult.timeToExhaustion !== null && (
              <>
                <line
                  x1={exhaustionX}
                  y1={padTop}
                  x2={exhaustionX}
                  y2={h - padBottom}
                  className="sim-exhaust-line"
                />
                <text
                  x={Math.min(w - 110, exhaustionX + 5)}
                  y={padTop + 24}
                  className="sim-exhaust-label mono"
                >
                  {simResult.timeToExhaustion === 0 ? 'Saturated' : `Saturates ${formatDuration(simResult.timeToExhaustion)}`}
                </text>
              </>
            )}

            {/* Observed + Baseline Projection + Simulated Projection */}
            <path d={obsPath} fill="none" className="sim-obs-line" />
            <path d={baseProjPath} fill="none" className="sim-base-line" strokeDasharray="5 4" />
            <path d={simProjPath} fill="none" className={`sim-proj-line sim-proj-${simResult.status}`} />

            {/* Interactive hover dots */}
            {simResult.series.map((pt, idx) => (
              <circle
                key={pt.t}
                cx={toX(pt.t)}
                cy={toY(pt.value)}
                r={hoveredIdx === idx ? 5 : 2.8}
                className="sim-proj-dot"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            ))}
          </svg>

          <div className="pbi-legend mono">
            <span><i className="pbi-dot sim-dot-base" /> Baseline (1.0x, 2 rep)</span>
            <span><i className={`pbi-dot sim-dot-${simResult.status}`} /> Simulated ({traffic.toFixed(1)}x, {replicas} rep)</span>
            <span><i className="pbi-dot pbi-seg-critical" /> Anomaly (&gt; 2σ)</span>
            <span><i className="pbi-dot pbi-seg-warning" /> 80% / 100% Thresholds</span>
          </div>
        </div>

        {/* Verdict Panel */}
        <aside className={`sim-verdict sim-verdict-${simResult.status}`} aria-live="polite">
          <div className="sim-verdict-badge">
            <StatusIcon status={simResult.status} />
            <span className="mono">{simResult.status.toUpperCase()}</span>
          </div>

          <div className="sim-verdict-headline mono">{headline}</div>

          <div className="sim-verdict-metrics mono">
            <div>
              <span>Peak utilization</span>
              <strong>{simResult.peak}%</strong>
            </div>
            <div>
              <span>vs. Current</span>
              <strong>{deltaText}</strong>
            </div>
          </div>

          <div className="sim-verdict-rec">
            <strong>Recommendation</strong>
            <p>{recommendationText}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

