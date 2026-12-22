import { Link } from 'react-router-dom';
import { AssistantChat } from '../intelligence/components/AssistantChat';

type FeatureKey = 'observability' | 'telemetry' | 'grafana' | 'root-cause-analysis' | 'self-healing' | 'runbooks' | 'reliability-policies' | 'maintenance-windows' | 'service-dependencies' | 'infrastructure' | 'deployments' | 'slo-sla' | 'alert-management' | 'incident-reports' | 'audit-logs' | 'team-access' | 'integrations';
type FeatureDefinition = { title: string; category: string; description: string; highlights: string[]; values: [string, string, string]; metricLabels: [string, string, string] };

const definitions: Record<FeatureKey, FeatureDefinition> = {
  observability: { title:'Observability',category:'WORKSPACE',description:'Explore the metrics, logs, and traces behind every service signal.',highlights:['Metrics from Prometheus','Logs from Loki','Traces from Tempo'],values:['Metrics','Logs','Traces'],metricLabels:['Signal sources','Connected','Last received'] },
  telemetry: { title:'Telemetry',category:'WORKSPACE',description:'Inspect the signals APEX receives from monitored services and infrastructure.',highlights:['Prometheus metrics are being collected','Loki log streams are connected','Tempo traces are available for investigation'],values:['Metrics','Logs','Traces'],metricLabels:['Signal types','Collection status','Available evidence'] },
  grafana: { title:'Grafana',category:'OBSERVABILITY',description:'Open Grafana dashboards alongside APEX incident and service workflows.',highlights:['Prometheus dashboards','Service health dashboards','Incident and alert dashboards'],values:['Grafana','Prometheus','Connected'],metricLabels:['Visualization','Metrics source','Integration'] },
  'root-cause-analysis': { title:'Root cause analysis',category:'APEX INTELLIGENCE',description:'Connect telemetry evidence into a clear, reviewable incident investigation.',highlights:['API latency increased 4 minutes before the alert','Database pool usage rose alongside query duration','No matching deployment found in the incident window'],values:['INC-2409','86%','3'],metricLabels:['Investigation','Confidence','Evidence sources'] },
  'self-healing': { title:'Self-healing workflows',category:'RELIABILITY ENGINEERING',description:'Build controlled recovery workflows with approvals, verification, and rollback.',highlights:['Restart a degraded worker after approval','Verify service health with fresh telemetry','Roll back when recovery checks fail'],values:['4','2','100%'],metricLabels:['Enabled workflows','Approval required','Actions audited'] },
  runbooks: { title:'Runbooks',category:'RELIABILITY ENGINEERING',description:'Keep operational procedures close to the signals and incidents that need them.',highlights:['Database connection saturation','High API latency','Worker queue backlog'],values:['18','3','Today'],metricLabels:['Published runbooks','Linked to alerts','Recently updated'] },
  'reliability-policies': { title:'Reliability policies',category:'RELIABILITY ENGINEERING',description:'Define the guardrails that keep operational actions safe and predictable.',highlights:['Sensitive actions require approval','Only registered targets can be changed','Every execution writes an audit event'],values:['7','3','Enforced'],metricLabels:['Active policies','Approval gates','Policy status'] },
  'maintenance-windows': { title:'Maintenance windows',category:'RELIABILITY ENGINEERING',description:'Schedule planned work and quiet expected alerts during approved windows.',highlights:['PostgreSQL maintenance · Sunday 02:00 UTC','Prometheus upgrade · Thursday 20:00 UTC','No active maintenance window right now'],values:['2','0','UTC'],metricLabels:['Upcoming windows','Active now','Workspace timezone'] },
  'service-dependencies': { title:'Service dependency map',category:'INFRASTRUCTURE',description:'Understand service relationships and trace upstream or downstream impact.',highlights:['Python Intelligence depends on PostgreSQL','API traffic enters through Nginx','Telemetry flows through Prometheus, Loki, and Tempo'],values:['12','3','2'],metricLabels:['Services mapped','Dependency layers','Services degraded'] },
  infrastructure: { title:'Infrastructure',category:'INFRASTRUCTURE',description:'Review the hosts and runtime resources supporting the APEX control plane.',highlights:['Production cluster · us-east-1','4 monitored nodes','Resource telemetry last received moments ago'],values:['4','16','68%'],metricLabels:['Nodes','vCPU allocated','Current CPU'] },
  deployments: { title:'Deployments & change intelligence',category:'INFRASTRUCTURE',description:'Correlate releases and configuration changes with service behavior.',highlights:['Python Intelligence v2.14.3 · 14:02 UTC','Latency regression began 3 minutes after deployment','No changes detected for PostgreSQL'],values:['6','1','3 min'],metricLabels:['Changes today','Potential regressions','Time to correlate'] },
  'slo-sla': { title:'SLO & SLA management',category:'OPERATIONS',description:'Track service objectives and error budgets before reliability slips.',highlights:['API availability target · 99.95%','Intelligence latency target · p95 below 500 ms','Burn rate elevated for the Intelligence Service'],values:['99.95%','72%','18 days'],metricLabels:['Availability objective','Error budget remaining','Current window'] },
  'alert-management': { title:'Alert management',category:'OPERATIONS',description:'Tune alert rules, routing, and grouping to keep attention on real incidents.',highlights:['Critical alerts route to on-call','Repeated signals are grouped by service','2 active alerts need investigation'],values:['24','6','2'],metricLabels:['Rules enabled','Routing policies','Firing alerts'] },
  'incident-reports': { title:'Incident reports',category:'OPERATIONS',description:'Review incident history, impact, and recovery performance across services.',highlights:['INC-2409 · Intelligence latency · Investigating','INC-2408 · Database pool pressure · Acknowledged','INC-2407 · Nginx connections · Resolved'],values:['9','2','42 min'],metricLabels:['Incidents this week','Open now','Median resolution'] },
  'audit-logs': { title:'Audit logs',category:'OPERATIONS',description:'Trace changes, approvals, and remediation actions across the control plane.',highlights:['Policy updated by Alex Rivera','INC-2407 recovery verification completed','Alert routing rule changed'],values:['126','0','Live'],metricLabels:['Events today','Unreviewed changes','Audit stream'] },
  'team-access': { title:'Team & access',category:'ADMINISTRATION',description:'Manage operator roles and access to the APEX workspace.',highlights:['Alex Rivera · Workspace admin','Maya Chen · SRE','Jordan Lee · Read only'],values:['8','3','2'],metricLabels:['Workspace members','Role types','Pending invitations'] },
  integrations: { title:'Integrations',category:'ADMINISTRATION',description:'Connect telemetry sources and operational tools to the APEX control plane.',highlights:['Prometheus · Connected','Alertmanager · Connected','Slack · Not configured'],values:['5','2','1'],metricLabels:['Available integrations','Connected','Needs attention'] },
};

function DependencyMap() {
  return <div className="dependency-map" role="img" aria-label="Service dependency diagram from Nginx through the API to intelligence and PostgreSQL"><svg viewBox="0 0 760 250" preserveAspectRatio="xMidYMid meet"><defs><marker id="dep-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 6 3 0 6" fill="none" stroke="var(--color-border-strong)" strokeWidth="1.2"/></marker></defs><path className="dependency-edge" d="M160 126H275M435 126H550M355 148V190H550" markerEnd="url(#dep-arrow)"/><g className="dependency-node"><rect x="30" y="96" width="130" height="60" rx="10"/><circle cx="50" cy="116" r="4"/><text x="64" y="120">Nginx</text><text className="node-sub" x="50" y="140">Edge proxy</text></g><g className="dependency-node node-healthy"><rect x="275" y="96" width="160" height="60" rx="10"/><circle cx="296" cy="116" r="4"/><text x="310" y="120">Control Plane</text><text className="node-sub" x="296" y="140">Operational API</text></g><g className="dependency-node node-warning"><rect x="550" y="56" width="170" height="60" rx="10"/><circle cx="571" cy="76" r="4"/><text x="585" y="80">Intelligence</text><text className="node-sub" x="571" y="100">Degraded · p95 1.4s</text></g><g className="dependency-node"><rect x="550" y="166" width="170" height="60" rx="10"/><circle cx="571" cy="186" r="4"/><text x="585" y="190">PostgreSQL</text><text className="node-sub" x="571" y="210">Primary database</text></g></svg><div className="dependency-legend"><span><i className="dep-healthy"/>Healthy</span><span><i className="dep-warning"/>Degraded</span><span>Arrow indicates request or data flow</span></div></div>;
}

function RcaTimeline() {
  return <ol className="rca-timeline"><li><time>14:08 UTC</time><div><strong>Latency baseline shifts</strong><p>Intelligence service p95 climbs from 420 ms to 1,420 ms.</p></div></li><li><time>14:10 UTC</time><div><strong>Database pool pressure rises</strong><p>Active connections reach 92% while query duration increases.</p></div></li><li><time>14:12 UTC</time><div><strong>Alert correlated to INC-2409</strong><p>APEX links service latency and database saturation signals.</p></div></li></ol>;
}

function FeatureSpecial({ feature }: { feature: FeatureKey | 'ai-assistant' }) {
  if (feature === 'observability') {
    return (
      <section className="card module-card">
        <div className="card-header">
          <div>
            <div className="card-title">Power BI Live Monitoring</div>
            <div className="card-subtitle">Streaming telemetry, PostgreSQL DirectQuery, and executive SLA scorecards</div>
          </div>
          <div className="inline-actions">
            <span className="badge badge-healthy"><span className="status-dot" />Gateway Online</span>
            <Link className="btn btn-primary btn-sm" to="/powerbi">Open Power BI →</Link>
          </div>
        </div>
        <div className="powerbi-cap-grid">
          <article className="powerbi-cap-card">
            <div className="powerbi-cap-head"><span className="badge badge-neutral mono">Streaming</span><span className="badge badge-healthy"><span className="status-dot" />Active</span></div>
            <strong className="powerbi-cap-title">Live Telemetry Stream</strong>
            <p className="powerbi-cap-desc">14.2k events/min pushed from Prometheus to Power BI real-time tiles.</p>
          </article>
          <article className="powerbi-cap-card">
            <div className="powerbi-cap-head"><span className="badge badge-neutral mono">DirectQuery</span><span className="badge badge-healthy"><span className="status-dot" />84 ms</span></div>
            <strong className="powerbi-cap-title">Operational Incidents Model</strong>
            <p className="powerbi-cap-desc">Live read-only queries against incident state and SLA compliance tables.</p>
          </article>
          <article className="powerbi-cap-card">
            <div className="powerbi-cap-head"><span className="badge badge-neutral mono">Alerts</span><span className="badge badge-warning"><span className="status-dot" />1 Firing</span></div>
            <strong className="powerbi-cap-title">Threshold Notifications</strong>
            <p className="powerbi-cap-desc">Triggered on python-intelligence p95 latency exceeding 500 ms SLA.</p>
          </article>
        </div>
      </section>
    );
  }
  if (feature === 'grafana') {
    const grafanaUrl = import.meta.env.VITE_GRAFANA_URL || 'http://localhost:3000';
    return <section className="card module-card grafana-launch-card"><div className="grafana-mark">◩</div><div className="grafana-launch-copy"><div className="card-title">Grafana dashboards</div><p>Explore live metrics, service health, and alert dashboards in your Grafana workspace.</p><div className="grafana-link-status"><span className="status-dot"/>Configured endpoint <code>{grafanaUrl}</code></div></div><a className="btn btn-primary" href={grafanaUrl} target="_blank" rel="noreferrer">Open Grafana <span aria-hidden="true">↗</span></a></section>;
  }
  if (feature === 'service-dependencies') return <section className="card module-card"><div className="card-header"><div><div className="card-title">Production service topology</div><div className="card-subtitle">Select a service to inspect its upstream and downstream dependencies.</div></div><span className="badge badge-high">2 degraded</span></div><DependencyMap/></section>;
  if (feature === 'root-cause-analysis') return <div className="module-columns"><section className="card module-card"><div className="card-header"><div><div className="card-title">Investigation timeline</div><div className="card-subtitle">Signals correlated around INC-2409</div></div></div><RcaTimeline/></section><section className="card module-card"><div className="card-title">Evidence supporting this hypothesis</div><div className="card-subtitle">Probable cause · database connection pressure</div><div className="evidence-list"><p><span>METRIC</span>Connection pool at 92% of configured maximum</p><p><span>TRACE</span>Slow database spans precede API latency rise</p><p><span>LOG</span>Retry volume elevated on intelligence workers</p></div><div className="ai-caution">AI findings are hypotheses. Review the evidence before taking action.</div></section></div>;
  if (feature === 'self-healing') return <section className="card module-card"><div className="card-header"><div><div className="card-title">Recovery workflows</div><div className="card-subtitle">Allowlisted actions with approval and recovery checks</div></div></div><div className="workflow-list"><div><span className="workflow-status ready">Ready</span><strong>Restart unhealthy worker</strong><small>Approval required · Verify queue recovery · Roll back on failure</small><span className="mono">Last run 2 days ago</span></div><div><span className="workflow-status ready">Ready</span><strong>Recycle database connections</strong><small>Approval required · Check pool pressure after 5 minutes</small><span className="mono">Never run</span></div><div><span className="workflow-status draft">Draft</span><strong>Scale intelligence workers</strong><small>Requires reliability policy review</small><span className="mono">Edited today</span></div></div></section>;
  if (feature === 'slo-sla') return <section className="card module-card"><div className="card-header"><div><div className="card-title">Service objectives</div><div className="card-subtitle">Rolling 30 day measurement window</div></div></div><div className="objective-list"><div><div><strong>Control Plane availability</strong><span>99.95% target <b>99.98%</b></span></div><div className="objective-track"><i style={{width:'76%'}}/></div><small>76% of error budget remaining</small></div><div><div><strong>Intelligence latency</strong><span>p95 &lt; 500 ms <b className="signal-amber">At risk</b></span></div><div className="objective-track objective-risk"><i style={{width:'28%'}}/></div><small>28% of error budget remaining · burn rate elevated</small></div><div><div><strong>Incident acknowledgement</strong><span>Under 5 min <b>4m 12s</b></span></div><div className="objective-track"><i style={{width:'84%'}}/></div><small>84% of target window remaining</small></div></div></section>;
  if (feature === 'deployments') return <section className="card module-card"><div className="card-header"><div><div className="card-title">Recent changes</div><div className="card-subtitle">Deployments correlated with service signals</div></div></div><div className="change-list"><div><time>14:02</time><i className="change-dot risk"/><section><strong>Python Intelligence v2.14.3</strong><p>Latency regression detected 3 minutes after rollout.</p></section><span className="badge badge-high">Review</span></div><div><time>12:44</time><i className="change-dot"/><section><strong>Control Plane v2.14.2</strong><p>No unusual service behavior detected after deployment.</p></section><span className="badge badge-healthy">Stable</span></div><div><time>09:18</time><i className="change-dot"/><section><strong>Nginx configuration update</strong><p>Connection limits adjusted · no related incidents.</p></section><span className="badge badge-healthy">Stable</span></div></div></section>;
  if (feature === 'ai-assistant') return <AssistantChat/>;
  return null;
}

export function FeaturePage({ feature }: { feature: FeatureKey | 'ai-assistant' }) {
  const item = definitions[feature as FeatureKey];
  if (feature === 'ai-assistant') return <><PageHeading title="APEX AI Chatbot" category="APEX INTELLIGENCE" description="Ask questions about infrastructure, incidents, and the evidence behind predictions."/><FeatureSpecial feature={feature}/></>;
  return <>
    <PageHeading title={item.title} category={item.category} description={item.description}/>
    <div className="module-stat-grid">{item.values.map((value,index)=><article className="card module-stat" key={item.metricLabels[index]}><span>{item.metricLabels[index]}</span><strong>{value}</strong><small>{index === 0 ? 'Across the production workspace' : index === 1 ? 'Updated moments ago' : 'APEX control plane'}</small></article>)}</div>
    <FeatureSpecial feature={feature}/>
    {feature !== 'service-dependencies' && feature !== 'root-cause-analysis' && feature !== 'self-healing' && feature !== 'slo-sla' && feature !== 'deployments' && <section className="card module-card"><div className="card-header"><div><div className="card-title">Current workspace activity</div><div className="card-subtitle">Latest signals and configuration for {item.title.toLowerCase()}</div></div></div><div className="module-activity">{item.highlights.map((line,index)=><div key={line}><span className={`activity-marker marker-${index}`}/><span>{line}</span><time>{index === 0 ? 'Just now' : `${(index+1)*8} min ago`}</time></div>)}</div></section>}
  </>;
}

function PageHeading({ title, category, description }: { title: string; category: string; description: string }) {
  return <div className="page-header module-page-header"><div><div className="module-category">{category}</div><h1>{title}</h1><p>{description}</p></div></div>;
}

export type { FeatureKey };
