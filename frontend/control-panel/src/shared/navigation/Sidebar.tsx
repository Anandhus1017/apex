import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import apexLogo from '../../assets/APEX-Logo.png';
import { navigationSections, type NavigationItem } from './navigationConfig';

const iconShapes: Record<string, ReactNode> = {
  overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/></>,
  observability: <><path d="M3 12h4l2.3-6 4.1 12 2.3-6H21"/><path d="M3 21h18"/></>,
  incidents: <><path d="M12 3.5 21 20H3l9-16.5Z"/><path d="M12 9v5m0 3h.01"/></>,
  health: <><path d="M4 12h4l2-5 4 10 2-5h4"/><path d="M3 4h18v16H3z"/></>,
  anomaly: <><path d="M3 12h4l2.4-6 4.2 12 2.4-6H21"/></>,
  predictions: <><path d="m4 17 5-5 3 3 7-8"/><path d="M14 7h5v5"/></>,
  forecast: <><path d="M4 18V6m0 12h16"/><path d="m6 15 4-4 3 2 6-7"/></>,
  rca: <><circle cx="11" cy="11" r="7"/><path d="m16 16 4.5 4.5M11 8v6m-3-3h6"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.5-1H6.3v-2.6h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.2H15v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.5 1Z"/></>,
  assistant: <><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="4"/></>,
  workflow: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/><path d="M10 7h4a2 2 0 0 1 2 2v5"/></>,
  runbook: <><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v17H7.5A2.5 2.5 0 0 0 5 21.5v-17Z"/><path d="M5 17a2.5 2.5 0 0 1 2.5-2.5H20M9 6h7"/></>,
  policy: <><path d="M12 3 20 6v5c0 5-3.4 8-8 10-4.6-2-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  services: <><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></>,
  dependencies: <><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.5 11 7-4m-7 6 7 4"/></>,
  infrastructure: <><rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h.01M8 17.5h.01M12 6.5h5M12 17.5h5"/></>,
  deployments: <><path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 16v4h14v-4"/></>,
  slo: <><path d="M4 19V5m0 14h16"/><path d="M7 15l3-4 3 2 5-7"/><path d="M16 6h2v2"/></>,
  alerts: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
  reports: <><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7m-7 4h7"/></>,
  audit: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  team: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/></>,
  integrations: <><path d="M8 7V4m8 3V4M8 20v-3m8 3v-3M4 8h3m10 0h3M4 16h3m10 0h3"/><rect x="7" y="7" width="10" height="10" rx="2"/></>,
};

function NavigationIcon({ name }: { name: string }) {
  return <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconShapes[name] ?? iconShapes.overview}</svg>;
}

function NavigationEntry({ item, onNavigate }: { item: NavigationItem; onNavigate: () => void }) {
  const content = <><NavigationIcon name={item.icon}/><span className="nav-item-left">{item.label}</span>{item.badge && <span className={`nav-count ${item.badge === '2' ? 'nav-badge' : ''}`}>{item.badge}</span>}</>;
  return <NavLink to={item.path} onClick={onNavigate} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>{content}</NavLink>;
}

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  return <>
    {open && <button className="drawer-scrim" aria-label="Close navigation" onClick={onNavigate} />}
    <aside id="primary-navigation" className={`sidebar ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="drawer-top"><NavLink className="brand" to="/overview" onClick={onNavigate}><img src={apexLogo} alt="" className="brand-logo"/><span className="brand-text"><span className="brand-name">APEX</span><span className="brand-sub">Reliability platform</span></span></NavLink><button type="button" className="icon-button drawer-close" aria-label="Close navigation" onClick={onNavigate}>×</button></div>
      <NavLink to="/overview" className="workspace-switcher" onClick={onNavigate}><span className="workspace-mark">A</span><span className="workspace-copy"><small>WORKSPACE</small><strong>Apex Production</strong></span><span className="workspace-caret">⌄</span></NavLink>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigationSections.map((section) => <section className="nav-section" key={section.label}>
          <button type="button" className="nav-section-heading" aria-expanded={!collapsed[section.label]} onClick={() => setCollapsed((current) => ({ ...current, [section.label]: !current[section.label] }))}><span>{section.label}</span><span className={`section-chevron ${!collapsed[section.label] ? 'expanded' : ''}`}>⌄</span></button>
          {!collapsed[section.label] && <div className="nav-section-links">{section.items.map((item: NavigationItem) => <NavigationEntry key={item.path} item={item} onNavigate={onNavigate}/>)}</div>}
        </section>)}
      </nav>
      <div className="sidebar-footer"><div className="cluster-pill"><span><span className="cluster-dot"/>All systems operational</span><span className="mono">prod</span></div><p><span>Control plane</span><span className="mono">v2.14</span></p></div>
    </aside>
  </>;
}
