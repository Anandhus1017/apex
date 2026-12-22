interface OverviewScreenProps {
  onOpenIncidents: () => void;
  onOpenIncidentDetails: () => void;
}

export function OverviewScreen({ onOpenIncidents, onOpenIncidentDetails }: OverviewScreenProps) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Infrastructure Overview</h1>
          <p>Operational health, resource utilization, and active incidents across the APEX platform.</p>
        </div>
        <span className="badge badge-high">
          <span className="status-dot" />
          Degraded · 2 Active Incidents
        </span>
      </div>

      {/* Summary Metrics */}
      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">
            <span>Monitored Services</span>
          </div>
          <div className="kpi-value mono">12</div>
          <div className="kpi-meta">Core control plane, intelligence &amp; telemetry</div>
        </div>

        <div className="card">
          <div className="kpi-label">
            <span>Healthy Services</span>
          </div>
          <div className="kpi-value mono text-success">
            8
          </div>
          <div className="kpi-meta">2 degraded · 2 critical</div>
        </div>

        <div className="card">
          <div className="kpi-label">
            <span>Active Incidents</span>
          </div>
          <div className="kpi-value mono text-danger">
            2
          </div>
          <div className="kpi-meta">1 Critical · 1 High severity</div>
        </div>

        <div className="card">
          <div className="kpi-label">
            <span>Monitored Resources</span>
          </div>
          <div className="kpi-value mono">4 Nodes</div>
          <div className="kpi-meta">EC2 · Docker · 99.94% 30d uptime</div>
        </div>
      </div>

      {/* Resource Monitoring + Recent Activity */}
      <div className="grid-3-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Resource Utilization</div>
              <div className="card-subtitle">Host &amp; container telemetry from Prometheus</div>
            </div>
            <span className="badge badge-neutral mono">16 vCPU / 64 GB RAM</span>
          </div>

          <div className="meter-group">
            <div className="meter-row">
              <div className="meter-label-row">
                <span>CPU Utilization</span>
                <span className="mono text-primary font-semibold">
                  68.4%
                </span>
              </div>
              <div className="meter-track">
                <div className="meter-fill meter-fill-info" style={{ width: '68.4%' }} />
              </div>
            </div>

            <div className="meter-row">
              <div className="meter-label-row">
                <span>Memory Utilization</span>
                <span className="mono text-primary font-semibold">
                  74.2% (47.5 GB / 64 GB)
                </span>
              </div>
              <div className="meter-track">
                <div className="meter-fill meter-fill-warning" style={{ width: '74.2%' }} />
              </div>
            </div>

            <div className="meter-row">
              <div className="meter-label-row">
                <span>Disk Usage (/var/lib/postgresql &amp; volumes)</span>
                <span className="mono text-success font-semibold">
                  52.0%
                </span>
              </div>
              <div className="meter-track">
                <div className="meter-fill meter-fill-success" style={{ width: '52%' }} />
              </div>
            </div>

            <div className="meter-row">
              <div className="meter-label-row">
                <span>Network Traffic (Ingress / Egress)</span>
                <span className="mono text-primary font-semibold">
                  142 MB/s · 0.02% drop
                </span>
              </div>
              <div className="meter-track">
                <div className="meter-fill meter-fill-network" style={{ width: '38%' }} />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Incident Activity</div>
              <div className="card-subtitle">Alerts, investigations, and recovery events</div>
            </div>
            <button type="button" className="btn" onClick={onOpenIncidents}>
              View all
            </button>
          </div>

          <div className="timeline">
            <div className="timeline-item">
              <div className="timeline-time mono">14:12 UTC · INC-2409</div>
              <div className="timeline-text">
                <strong>Critical:</strong> <span className="mono">python-intelligence</span> high p95 latency (1,420ms)
              </div>
              <div className="timeline-actions">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={onOpenIncidentDetails}
                >
                  Inspect incident
                </button>
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-time mono">13:48 UTC · INC-2408</div>
              <div className="timeline-text">
                <strong>High:</strong> <span className="mono">postgresql</span> connection pool saturation (92%)
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-time mono">11:20 UTC · INC-2407</div>
              <div className="timeline-text">
                <strong>Recovered:</strong> <span className="mono">nginx-ingress</span> worker connections stabilized
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Core APEX Service Health */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Core APEX Service Health</div>
            <div className="card-subtitle">Self-monitored application components</div>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Component</th>
                <th>Role</th>
                <th>Status</th>
                <th>CPU</th>
                <th>Memory</th>
                <th>Latency</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="cell-title">Go Control Plane</td>
                <td>Incident lifecycle, ingestion &amp; remediation orchestration</td>
                <td>
                  <span className="badge badge-healthy">
                    <span className="status-dot" />
                    Healthy
                  </span>
                </td>
                <td className="mono">24%</td>
                <td className="mono">420 MB</td>
                <td className="mono">14 ms</td>
              </tr>
              <tr>
                <td className="cell-title">Python Intelligence Service</td>
                <td>Anomaly detection &amp; AI root-cause investigation</td>
                <td>
                  <span className="badge badge-critical">
                    <span className="status-dot" />
                    Critical
                  </span>
                </td>
                <td className="mono text-danger">91%</td>
                <td className="mono">3.8 GB</td>
                <td className="mono text-danger">1,420 ms</td>
              </tr>
              <tr>
                <td className="cell-title">PostgreSQL</td>
                <td>Operational state, incidents &amp; remediation history</td>
                <td>
                  <span className="badge badge-high">
                    <span className="status-dot" />
                    Degraded
                  </span>
                </td>
                <td className="mono text-high">78%</td>
                <td className="mono">6.4 GB</td>
                <td className="mono">94 ms</td>
              </tr>
              <tr>
                <td className="cell-title">Nginx</td>
                <td>Reverse proxy &amp; TLS termination</td>
                <td>
                  <span className="badge badge-healthy">
                    <span className="status-dot" />
                    Healthy
                  </span>
                </td>
                <td className="mono">12%</td>
                <td className="mono">180 MB</td>
                <td className="mono">4 ms</td>
              </tr>
              <tr>
                <td className="cell-title">Background Workers</td>
                <td>Async telemetry sync &amp; verification jobs</td>
                <td>
                  <span className="badge badge-healthy">
                    <span className="status-dot" />
                    Healthy
                  </span>
                </td>
                <td className="mono">31%</td>
                <td className="mono">640 MB</td>
                <td className="mono">28 ms</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
