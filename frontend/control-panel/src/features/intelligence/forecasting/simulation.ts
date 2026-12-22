export type Point = {
  t: number;
  value: number;
};

export type SimulationParams = {
  trafficMultiplier: number;
  replicas: number;
};

export type SimulationStatus = 'safe' | 'warning' | 'critical';

export type BandPoint = {
  t: number;
  mean: number;
  lower: number;
  upper: number;
};

export type AnomalyRegion = {
  startT: number;
  endT: number;
  peakT: number;
  maxDeviationPct: number;
  reason: string;
};

export type SimulationConfig = {
  baselineReplicas: number;
  saturationThresholdPct: number;
  recommendedTargetPct: number;
  horizonHours: number;
  stepMinutes: number;
  trendWindowPoints: number;
  criticalHours: number;
  warningHours: number;
  anomalySigmaMultiplier: number;
  anomalyWindowPoints: number;
};

export const SIMULATION_CONFIG: SimulationConfig = {
  // Default production worker pool size for the baseline series
  baselineReplicas: 2,
  // Utilization percentage at which the pool is considered saturated
  saturationThresholdPct: 100,
  // Target ceiling used for replica sizing recommendations
  recommendedTargetPct: 80,
  // Forward projection window in hours
  horizonHours: 24,
  // Time resolution of each projected point
  stepMinutes: 60,
  // Trailing baseline samples used for linear trend regression
  trendWindowPoints: 6,
  // Exhaustion within this window marks status as critical
  criticalHours: 2,
  // Exhaustion within this window marks status as warning
  warningHours: 24,
  // Standard deviation multiplier for rolling anomaly detection
  anomalySigmaMultiplier: 2,
  // Rolling window size for baseline mean and standard deviation
  anomalyWindowPoints: 5,
};

export type SimulationResult = {
  series: Point[];
  baselineSeries: Point[];
  timeToExhaustion: number | null;
  peak: number;
  peakAt: number;
  status: SimulationStatus;
  band: BandPoint[];
  anomalies: AnomalyRegion[];
};

function clampPct(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function linearSlopePerMs(points: Point[]): number {
  if (points.length < 2) return 0;
  const n = points.length;
  const t0 = points[0].t;
  let sumX = 0;
  let sumY = 0;
  let sumXX = 0;
  let sumXY = 0;

  for (let i = 0; i < n; i++) {
    const x = points[i].t - t0;
    const y = points[i].value;
    sumX += x;
    sumY += y;
    sumXX += x * x;
    sumXY += x * y;
  }

  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return 0;
  return (n * sumXY - sumX * sumY) / denom;
}

export function detectAnomalies(baseline: Point[], config: SimulationConfig = SIMULATION_CONFIG): {
  band: BandPoint[];
  anomalies: AnomalyRegion[];
} {
  const band: BandPoint[] = [];
  const anomalies: AnomalyRegion[] = [];
  const win = Math.max(2, config.anomalyWindowPoints);

  let activeAnomaly: AnomalyRegion | null = null;

  for (let i = 0; i < baseline.length; i++) {
    const startIdx = Math.max(0, i - win);
    const slice = i === 0 ? [baseline[0]] : baseline.slice(startIdx, i);
    const mean = slice.reduce((acc, p) => acc + p.value, 0) / slice.length;
    const variance = slice.reduce((acc, p) => acc + (p.value - mean) ** 2, 0) / slice.length;
    const sigma = Math.sqrt(variance);
    const margin = Math.max(4, config.anomalySigmaMultiplier * sigma);
    const lower = clampPct(mean - margin);
    const upper = clampPct(mean + margin);
    const curr = baseline[i];

    band.push({ t: curr.t, mean, lower, upper });

    const isAbove = curr.value > upper && i >= 2;
    const isBelow = curr.value < lower && i >= 2;

    if (isAbove || isBelow) {
      const deviation = Math.round(Math.abs(curr.value - mean));
      const reason = `${isAbove ? 'Above' : 'Below'} baseline by ${deviation}%`;
      if (!activeAnomaly) {
        activeAnomaly = {
          startT: i > 0 ? baseline[i - 1].t : curr.t,
          endT: curr.t,
          peakT: curr.t,
          maxDeviationPct: deviation,
          reason,
        };
      } else {
        activeAnomaly.endT = curr.t;
        if (deviation > activeAnomaly.maxDeviationPct) {
          activeAnomaly.maxDeviationPct = deviation;
          activeAnomaly.peakT = curr.t;
          activeAnomaly.reason = reason;
        }
      }
    } else if (activeAnomaly) {
      anomalies.push(activeAnomaly);
      activeAnomaly = null;
    }
  }

  if (activeAnomaly) {
    anomalies.push(activeAnomaly);
  }

  return { band, anomalies };
}

export function simulate(
  baseline: Point[],
  params: SimulationParams,
  config: SimulationConfig = SIMULATION_CONFIG,
): SimulationResult {
  if (baseline.length === 0) {
    return {
      series: [],
      baselineSeries: [],
      timeToExhaustion: null,
      peak: 0,
      peakAt: 0,
      status: 'safe',
      band: [],
      anomalies: [],
    };
  }

  const safeReplicas = Math.max(1, params.replicas);
  const safeTraffic = Math.max(0.1, params.trafficMultiplier);
  const scaleFactor = safeTraffic * (config.baselineReplicas / safeReplicas);

  const windowPts = baseline.slice(-Math.max(2, config.trendWindowPoints));
  const slopePerMs = linearSlopePerMs(windowPts);
  const lastPoint = baseline[baseline.length - 1];
  const stepMs = config.stepMinutes * 60_000;
  const totalSteps = Math.max(1, Math.round((config.horizonHours * 60) / config.stepMinutes));

  const series: Point[] = [];
  const baselineSeries: Point[] = [];

  let timeToExhaustion: number | null = null;
  let prevRawSim = lastPoint.value * scaleFactor;
  let peak = clampPct(prevRawSim);
  let peakAt = lastPoint.t;

  if (prevRawSim >= config.saturationThresholdPct) {
    timeToExhaustion = 0;
  }

  series.push({ t: lastPoint.t, value: clampPct(prevRawSim) });
  baselineSeries.push({ t: lastPoint.t, value: clampPct(lastPoint.value) });

  for (let step = 1; step <= totalSteps; step++) {
    const dt = step * stepMs;
    const t = lastPoint.t + dt;
    const rawBaseline = lastPoint.value + slopePerMs * dt;
    const rawSim = rawBaseline * scaleFactor;

    const clampedSim = clampPct(rawSim);
    const clampedBase = clampPct(rawBaseline);

    series.push({ t, value: clampedSim });
    baselineSeries.push({ t, value: clampedBase });

    if (clampedSim > peak) {
      peak = clampedSim;
      peakAt = t;
    }

    if (timeToExhaustion === null && rawSim >= config.saturationThresholdPct) {
      const delta = rawSim - prevRawSim;
      const frac = delta > 0 ? (config.saturationThresholdPct - prevRawSim) / delta : 0;
      const prevDt = (step - 1) * stepMs;
      timeToExhaustion = Math.max(0, Math.round(prevDt + Math.max(0, Math.min(1, frac)) * stepMs));
    }

    prevRawSim = rawSim;
  }

  let status: SimulationStatus = 'safe';
  if (timeToExhaustion !== null) {
    if (timeToExhaustion < config.criticalHours * 3600_000) {
      status = 'critical';
    } else if (timeToExhaustion < config.warningHours * 3600_000) {
      status = 'warning';
    }
  }

  const { band, anomalies } = detectAnomalies(baseline, config);

  return {
    series,
    baselineSeries,
    timeToExhaustion,
    peak: Math.round(peak),
    peakAt,
    status,
    band,
    anomalies,
  };
}

export function computeRecommendedReplicas(
  baseline: Point[],
  trafficMultiplier: number,
  maxReplicas = 12,
  config: SimulationConfig = SIMULATION_CONFIG,
): number | null {
  for (let replicas = 1; replicas <= maxReplicas; replicas++) {
    const res = simulate(baseline, { trafficMultiplier, replicas }, config);
    if (res.peak < config.recommendedTargetPct && res.timeToExhaustion === null) {
      return replicas;
    }
  }
  return null;
}
