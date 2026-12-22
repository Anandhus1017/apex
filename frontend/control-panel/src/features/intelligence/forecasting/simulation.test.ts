import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SIMULATION_CONFIG, simulate, type Point } from './simulation.ts';

const hourMs = 3600_000;
const t0 = Date.UTC(2026, 11, 17, 12, 0, 0);

const risingBaseline: Point[] = [
  { t: t0 - 5 * hourMs, value: 42 },
  { t: t0 - 4 * hourMs, value: 46 },
  { t: t0 - 3 * hourMs, value: 50 },
  { t: t0 - 2 * hourMs, value: 54 },
  { t: t0 - 1 * hourMs, value: 58 },
  { t: t0, value: 62 },
];

const flatLowBaseline: Point[] = [
  { t: t0 - 4 * hourMs, value: 25 },
  { t: t0 - 3 * hourMs, value: 26 },
  { t: t0 - 2 * hourMs, value: 25 },
  { t: t0 - 1 * hourMs, value: 26 },
  { t: t0, value: 25 },
];

describe('simulate()', () => {
  it('1x traffic with baseline replicas matches the baseline projection', () => {
    const res = simulate(risingBaseline, {
      trafficMultiplier: 1,
      replicas: SIMULATION_CONFIG.baselineReplicas,
    });

    assert.equal(res.series.length, res.baselineSeries.length);
    for (let i = 0; i < res.series.length; i++) {
      assert.equal(res.series[i].value, res.baselineSeries[i].value);
    }
  });

  it('more replicas delays exhaustion compared to baseline replicas', () => {
    const baseRes = simulate(risingBaseline, { trafficMultiplier: 1.5, replicas: 2 });
    const scaledRes = simulate(risingBaseline, { trafficMultiplier: 1.5, replicas: 4 });

    assert.notEqual(baseRes.timeToExhaustion, null);
    if (scaledRes.timeToExhaustion !== null && baseRes.timeToExhaustion !== null) {
      assert.ok(scaledRes.timeToExhaustion > baseRes.timeToExhaustion);
    } else {
      assert.equal(scaledRes.timeToExhaustion, null);
    }
  });

  it('3x traffic accelerates exhaustion compared to 1x traffic', () => {
    const normalRes = simulate(risingBaseline, { trafficMultiplier: 1, replicas: 2 });
    const surgeRes = simulate(risingBaseline, { trafficMultiplier: 3, replicas: 2 });

    assert.notEqual(normalRes.timeToExhaustion, null);
    assert.notEqual(surgeRes.timeToExhaustion, null);
    assert.ok((surgeRes.timeToExhaustion as number) < (normalRes.timeToExhaustion as number));
    assert.equal(surgeRes.status, 'critical');
  });

  it('returns null timeToExhaustion and safe status when load never saturates', () => {
    const res = simulate(flatLowBaseline, { trafficMultiplier: 1, replicas: 2 });
    assert.equal(res.timeToExhaustion, null);
    assert.equal(res.status, 'safe');
  });

  it('detects anomaly regions when observed values spike above rolling band', () => {
    const spikyBaseline: Point[] = [
      { t: t0 - 5 * hourMs, value: 30 },
      { t: t0 - 4 * hourMs, value: 31 },
      { t: t0 - 3 * hourMs, value: 30 },
      { t: t0 - 2 * hourMs, value: 32 },
      { t: t0 - 1 * hourMs, value: 78 },
      { t: t0, value: 82 },
    ];
    const res = simulate(spikyBaseline, { trafficMultiplier: 1, replicas: 2 });
    assert.ok(res.anomalies.length >= 1);
    assert.ok(res.anomalies[0].reason.includes('Above baseline by'));
  });
});

