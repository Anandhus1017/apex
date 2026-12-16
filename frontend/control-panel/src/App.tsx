import { useState } from 'react';
import apexLogo from './assets/APEX-Logo.png';
import { OverviewScreen } from './screens/OverviewScreen';
import { ServicesScreen } from './screens/ServicesScreen';
import { IncidentsScreen } from './screens/IncidentsScreen';
import { IncidentDetailsScreen } from './screens/IncidentDetailsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { HealthChecksScreen } from './screens/HealthChecksScreen';

type Screen = 'overview' | 'services' | 'incidents' | 'incident-details' | 'settings' | 'health-checks';

export function App() {
  const [screen, setScreen] = useState<Screen>('overview');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <img src={apexLogo} alt="APEX Logo" className="brand-logo" />
            <div className="brand-text">
              <span className="brand-name">Apex</span>
              <span className="brand-sub">Control Panel</span>
            </div>
          </div>

          <div className="nav-section-label">Monitoring</div>
          <nav className="nav-list">
            <button
              type="button"
              className={`nav-item ${screen === 'overview' ? 'active' : ''}`}
              onClick={() => setScreen('overview')}
            >
              <span className="nav-item-left">Overview</span>
            </button>

            <button
              type="button"
              className={`nav-item ${screen === 'services' ? 'active' : ''}`}
              onClick={() => setScreen('services')}
            >
              <span className="nav-item-left">Services</span>
              <span className="mono" style={{ fontSize: '11.5px', color: '#64748b' }}>
                12
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${screen === 'incidents' || screen === 'incident-details' ? 'active' : ''}`}
              onClick={() => setScreen('incidents')}
            >
              <span className="nav-item-left">Incidents</span>
              <span className="nav-badge mono">2</span>
            </button>

            <button
              type="button"
              className={`nav-item ${screen === 'settings' ? 'active' : ''}`}
              onClick={() => setScreen('settings')}
            >
              <span className="nav-item-left">Settings</span>
            </button>

            <button
              type="button"
              className={`nav-item ${screen === 'health-checks' ? 'active' : ''}`}
              onClick={() => setScreen('health-checks')}
            >
              <span className="nav-item-left">Health Checks</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="cluster-pill">
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1' }}>
              <span className="cluster-dot" />
              prod-us-east-1
            </span>
            <span className="mono" style={{ color: '#64748b', fontSize: '11px' }}>
              v2.14
            </span>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <span>Apex Production</span>
            <span>/</span>
            <strong>
              {screen === 'overview' && 'Overview'}
              {screen === 'services' && 'Services'}
              {screen === 'incidents' && 'Incidents'}
              {screen === 'incident-details' && 'Incident Details · INC-2409'}
              {screen === 'settings' && 'Settings'}
              {screen === 'health-checks' && 'Health Checks'}
            </strong>
          </div>

          <div className="topbar-actions">
            <span className="env-chip mono">Last updated: 14:16 UTC</span>
            <span className="badge badge-neutral">Alex Rivera</span>
          </div>
        </header>

        <main className="page-content">
          {screen === 'overview' && (
            <OverviewScreen
              onOpenIncidents={() => setScreen('incidents')}
              onOpenIncidentDetails={() => setScreen('incident-details')}
            />
          )}
          {screen === 'services' && <ServicesScreen />}
          {screen === 'incidents' && (
            <IncidentsScreen onOpenIncidentDetails={() => setScreen('incident-details')} />
          )}
          {screen === 'incident-details' && (
            <IncidentDetailsScreen onBack={() => setScreen('incidents')} />
          )}
          {screen === 'settings' && <SettingsScreen />}
          {screen === 'health-checks' && <HealthChecksScreen />}
        </main>
      </div>
    </div>
  );
}

export default App;
