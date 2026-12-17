export function ServicesScreen() {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Monitored Services</h1>
          <p>Logical application components monitored by APEX across production and staging.</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="badge badge-healthy">8 Healthy</span>
          <span className="badge badge-high">2 Degraded</span>
          <span className="badge badge-critical">2 Critical</span>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Environment</th>
                <th>Health</th>
                <th>CPU / Mem</th>
                <th>Req Rate</th>
                <th>Error Rate</th>
                <th>P95 Latency</th>
                <th>Last Observed</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div style={{ color: '#f1f5f9', fontWeight: 600 }}>Go Control Plane</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Operational API &amp; remediation engine</div>
                </td>
                <td className="mono">prod</td>
                <td>
                  <span className="badge badge-healthy">
                    <span className="status-dot" />
                    Healthy
                  </span>
                </td>
                <td className="mono">24% / 420 MB</td>
                <td className="mono">412 req/s</td>
                <td className="mono">0.01%</td>
                <td className="mono">14 ms</td>
                <td className="mono">Just now</td>
              </tr>

              <tr>
                <td>
                  <div style={{ color: '#f1f5f9', fontWeight: 600 }}>Python Intelligence Service</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Anomaly detection &amp; RCA pipeline</div>
                </td>
                <td className="mono">prod</td>
                <td>
                  <span className="badge badge-critical">
                    <span className="status-dot" />
                    Critical
                  </span>
                </td>
                <td className="mono" style={{ color: '#ef4444' }}>91% / 3.8 GB</td>
                <td className="mono">68 req/s</td>
                <td className="mono" style={{ color: '#ef4444' }}>4.80%</td>
                <td className="mono" style={{ color: '#ef4444' }}>1,420 ms</td>
                <td className="mono">12s ago</td>
              </tr>

              <tr>
                <td>
                  <div style={{ color: '#f1f5f9', fontWeight: 600 }}>PostgreSQL</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Primary operational database</div>
                </td>
                <td className="mono">prod</td>
                <td>
                  <span className="badge badge-high">
                    <span className="status-dot" />
                    Degraded
                  </span>
                </td>
                <td className="mono" style={{ color: '#f97316' }}>78% / 6.4 GB</td>
                <td className="mono">1,240 q/s</td>
                <td className="mono">0.12%</td>
                <td className="mono">94 ms</td>
                <td className="mono">5s ago</td>
              </tr>

              <tr>
                <td>
                  <div style={{ color: '#f1f5f9', fontWeight: 600 }}>Nginx</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Edge reverse proxy &amp; TLS</div>
                </td>
                <td className="mono">prod</td>
                <td>
                  <span className="badge badge-healthy">
                    <span className="status-dot" />
                    Healthy
                  </span>
                </td>
                <td className="mono">12% / 180 MB</td>
                <td className="mono">1,890 req/s</td>
                <td className="mono">0.00%</td>
                <td className="mono">4 ms</td>
                <td className="mono">Just now</td>
              </tr>

              <tr>
                <td>
                  <div style={{ color: '#f1f5f9', fontWeight: 600 }}>Background Workers</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Async telemetry &amp; verification</div>
                </td>
                <td className="mono">prod</td>
                <td>
                  <span className="badge badge-healthy">
                    <span className="status-dot" />
                    Healthy
                  </span>
                </td>
                <td className="mono">31% / 640 MB</td>
                <td className="mono">95 jobs/m</td>
                <td className="mono">0.00%</td>
                <td className="mono">28 ms</td>
                <td className="mono">18s ago</td>
              </tr>

              <tr>
                <td>
                  <div style={{ color: '#f1f5f9', fontWeight: 600 }}>Prometheus</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Time-series metrics &amp; alerting</div>
                </td>
                <td className="mono">prod</td>
                <td>
                  <span className="badge badge-healthy">
                    <span className="status-dot" />
                    Healthy
                  </span>
                </td>
                <td className="mono">36% / 2.1 GB</td>
                <td className="mono">14.2k samples/s</td>
                <td className="mono">0.00%</td>
                <td className="mono">19 ms</td>
                <td className="mono">Just now</td>
              </tr>

              <tr>
                <td>
                  <div style={{ color: '#f1f5f9', fontWeight: 600 }}>Loki</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Centralized log aggregation</div>
                </td>
                <td className="mono">prod</td>
                <td>
                  <span className="badge badge-warning">
                    <span className="status-dot" />
                    Warning
                  </span>
                </td>
                <td className="mono">69% / 1.9 GB</td>
                <td className="mono">3.4 MB/s</td>
                <td className="mono">0.04%</td>
                <td className="mono">62 ms</td>
                <td className="mono">9s ago</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
