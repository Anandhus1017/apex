import { NavLink } from 'react-router-dom';

const capabilities = [
  { label: 'Service dependency map', path: '/service-dependencies', marker: '↗' },
  { label: 'Root cause analysis', path: '/root-cause-analysis', marker: '⌕' },
  { label: 'Self-healing automation', path: '/self-healing', marker: '⟳' },
  { label: 'SLO & error budgets', path: '/slo-sla', marker: '◷' },
  { label: 'Change intelligence', path: '/deployments', marker: '⌁' },
  { label: 'Telemetry', path: '/telemetry', marker: '〰' },
  { label: 'Grafana', path: '/grafana', marker: '◩' },
];

export function TopCapabilityNav() {
  return <nav className="capability-nav" aria-label="APEX capabilities">
    <div className="capability-nav-inner">
      <span className="capability-nav-label">CAPABILITIES</span>
      {capabilities.map((item) => <NavLink key={item.path} to={item.path} aria-label={item.label} title={item.label} className={({ isActive }) => `capability-link ${isActive ? 'active' : ''}`}><span className="capability-marker" aria-hidden="true">{item.marker}</span><span>{item.label}</span></NavLink>)}
    </div>
  </nav>;
}
