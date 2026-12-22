interface IncidentsScreenProps {
  onOpenIncidentDetails: () => void;
}

export function IncidentsScreen({ onOpenIncidentDetails }: IncidentsScreenProps) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Incidents</h1>
          <p>Central operational incident list detected by Prometheus alerts and APEX anomaly monitors.</p>
        </div>
        <span className="badge badge-critical">
          <span className="status-dot" />
          2 Active Incidents
        </span>
      </div>

      <div className="card filter-card">
        <div className="filter-bar">
          <input
            className="input filter-search"
            type="text"
            placeholder="Search incidents by ID, title, or component..."
          />
          <select className="input" defaultValue="all">
            <option value="all">Severity: All</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="warning">Warning</option>
          </select>
          <select className="input" defaultValue="all">
            <option value="all">Status: All</option>
            <option value="investigating">Investigating</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
          <select className="input" defaultValue="24h">
            <option value="1h">Last 1 hour</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Severity</th>
                <th>Incident Title</th>
                <th>Affected Component</th>
                <th>Status</th>
                <th>Investigation</th>
                <th>First Detected</th>
                <th>Last Updated</th>
              </tr>
            </thead>
            <tbody>
              <tr className="row-clickable" onClick={onOpenIncidentDetails}>
                <td className="mono text-info font-semibold">
                  INC-2409
                </td>
                <td>
                  <span className="badge badge-critical">Critical</span>
                </td>
                <td>
                  <div className="cell-title">
                    Python Intelligence Service p95 latency spike &amp; 5xx errors
                  </div>
                </td>
                <td className="mono">python-intelligence</td>
                <td>
                  <span className="badge badge-info">
                    <span className="status-dot" />
                    Investigating
                  </span>
                </td>
                <td className="mono text-info">Completed (87%)</td>
                <td className="mono">14:12 UTC</td>
                <td className="mono">14:19 UTC</td>
              </tr>

              <tr className="row-clickable" onClick={onOpenIncidentDetails}>
                <td className="mono text-info font-semibold">
                  INC-2408
                </td>
                <td>
                  <span className="badge badge-high">High</span>
                </td>
                <td>
                  <div className="cell-title">
                    PostgreSQL connection pool saturation above 90%
                  </div>
                </td>
                <td className="mono">postgresql</td>
                <td>
                  <span className="badge badge-warning">
                    <span className="status-dot" />
                    Acknowledged
                  </span>
                </td>
                <td className="mono text-secondary">In Progress</td>
                <td className="mono">13:48 UTC</td>
                <td className="mono">14:05 UTC</td>
              </tr>

              <tr className="row-clickable" onClick={onOpenIncidentDetails}>
                <td className="mono text-secondary">INC-2407</td>
                <td>
                  <span className="badge badge-warning">Warning</span>
                </td>
                <td>
                  <div className="cell-title-muted">
                    Nginx worker connection limit approached
                  </div>
                </td>
                <td className="mono">nginx-ingress</td>
                <td>
                  <span className="badge badge-healthy">
                    <span className="status-dot" />
                    Resolved
                  </span>
                </td>
                <td className="mono text-success">Verified</td>
                <td className="mono">11:20 UTC</td>
                <td className="mono">11:42 UTC</td>
              </tr>

              <tr className="row-clickable" onClick={onOpenIncidentDetails}>
                <td className="mono text-secondary">INC-2406</td>
                <td>
                  <span className="badge badge-neutral">Low</span>
                </td>
                <td>
                  <div className="cell-title-muted">
                    Loki ingestion buffer utilization elevated
                  </div>
                </td>
                <td className="mono">loki</td>
                <td>
                  <span className="badge badge-healthy">
                    <span className="status-dot" />
                    Resolved
                  </span>
                </td>
                <td className="mono text-success">Verified</td>
                <td className="mono">Yesterday</td>
                <td className="mono">Yesterday</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
