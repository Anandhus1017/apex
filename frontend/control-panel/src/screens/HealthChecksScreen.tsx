import { useCallback, useEffect, useState } from 'react';

type HealthPayload = { status?: string; checks?: { database?: string } };
type CheckResult = { httpStatus: number; payload: HealthPayload };

const configuredBase = import.meta.env.VITE_URL || 'http://localhost:2007/';
const apiBase = `${/^[a-z][a-z\d+.-]*:\/\//i.test(configuredBase) ? '' : 'http://'}${configuredBase}`.replace(/\/$/, '');

function CheckCard({ title, endpoint, result, error, loading, onRefresh }: {
  title: string;
  endpoint: string;
  result?: CheckResult;
  error?: string;
  loading: boolean;
  onRefresh: () => void;
}) {
  const isHealthy = result?.httpStatus === 200;
  const label = loading ? 'Checking' : error ? 'Unavailable' : isHealthy ? 'Healthy' : 'Not ready';
  const tone = loading ? 'neutral' : error ? 'critical' : isHealthy ? 'healthy' : 'critical';

  return (
    <section className="card health-check-card">
      <div className="health-card-heading">
        <div>
          <div className="health-title-row">
            <h2>{title}</h2>
            <span className={`badge badge-${tone}`}><span className="status-dot" />{label}</span>
          </div>
          <code className="mono health-endpoint">GET {apiBase}{endpoint}</code>
        </div>
        <div className={`health-http-code ${tone}`}>{result ? `${result.httpStatus}` : '—'}</div>
      </div>
      {error ? <p className="health-error">{error}</p> : (
        <pre className="health-json mono">{result ? JSON.stringify(result.payload, null, 2) : loading ? 'Waiting for response…' : 'No response yet'}</pre>
      )}
      <button className="health-refresh" type="button" onClick={onRefresh} disabled={loading}>
        {loading ? 'Checking…' : 'Refresh'}
      </button>
    </section>
  );
}

export function HealthChecksScreen() {
  const [health, setHealth] = useState<CheckResult>();
  const [ready, setReady] = useState<CheckResult>();
  const [healthError, setHealthError] = useState<string>();
  const [readyError, setReadyError] = useState<string>();
  const [healthLoading, setHealthLoading] = useState(true);
  const [readyLoading, setReadyLoading] = useState(true);

  const check = useCallback(async (path: '/health' | '/ready') => {
    const setLoading = path === '/health' ? setHealthLoading : setReadyLoading;
    const setResult = path === '/health' ? setHealth : setReady;
    const setError = path === '/health' ? setHealthError : setReadyError;
    setLoading(true);
    setError(undefined);
    try {
      const response = await fetch(`${apiBase}${path}`);
      const payload = await response.json() as HealthPayload;
      setResult({ httpStatus: response.status, payload });
    } catch {
      setResult(undefined);
      setError('Could not reach the API. Check that the service is running and CORS is enabled.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void check('/health');
    void check('/ready');
  }, [check]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Health Checks</h1>
          <p>Live health and readiness responses from the Control Plane API.</p>
        </div>
        <span className="env-chip mono">API · {apiBase}</span>
      </div>
      <div className="health-check-grid">
        <CheckCard title="Liveness" endpoint="/health" result={health} error={healthError} loading={healthLoading} onRefresh={() => void check('/health')} />
        <CheckCard title="Readiness" endpoint="/ready" result={ready} error={readyError} loading={readyLoading} onRefresh={() => void check('/ready')} />
      </div>
    </>
  );
}
