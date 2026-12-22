import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../../shared/navigation/Sidebar';
import { navigationSections } from '../../shared/navigation/navigationConfig';
import { AssistantDrawer } from '../../features/intelligence/components/AssistantDrawer';
import { ProfileMenu } from '../../shared/account/ProfileMenu';

const SIDEBAR_STORAGE_KEY = 'apex.sidebar.collapsed';
type TimeRangeOption = '15m' | '1h' | '24h' | '7d';
type TimezoneOption = 'utc' | 'local';

function getBreadcrumb(pathname: string): { section: string; page: string } {
  if (pathname.startsWith('/incidents/')) {
    const id = pathname.replace('/incidents/', '');
    return { section: 'Workspace', page: `Incidents / ${id}` };
  }
  for (const section of navigationSections) {
    const match = section.items.find((item) => item.path === pathname);
    if (match) return { section: section.label, page: match.label };
  }
  return { section: 'Workspace', page: 'Overview' };
}

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [environment, setEnvironment] = useState<'prod' | 'staging'>('prod');
  const [timeRange, setTimeRange] = useState<TimeRangeOption>('1h');
  const [timezone, setTimezone] = useState<TimezoneOption>('utc');
  const location = useLocation();
  const previousPath = useRef(location.pathname);
  const breadcrumb = useMemo(() => getBreadcrumb(location.pathname), [location.pathname]);
  const isMac = useMemo(() => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform), []);

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors in restricted browsing modes
      }
      return next;
    });
  };

  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    const closeMenu = window.setTimeout(() => setMenuOpen(false), 0);
    return () => window.clearTimeout(closeMenu);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setAssistantOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
      <Sidebar
        open={menuOpen}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        onNavigate={() => setMenuOpen(false)}
      />
      <AssistantDrawer open={assistantOpen} onClose={() => setAssistantOpen(false)} />
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-leading">
            <button
              type="button"
              className="icon-button menu-trigger"
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              aria-controls="primary-navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span />
              <span />
              <span />
            </button>

            <label className="topbar-workspace" aria-label="Workspace environment">
              <span className="workspace-dot" aria-hidden="true">A</span>
              <select
                className="topbar-select"
                aria-label="Workspace and environment"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as 'prod' | 'staging')}
              >
                <option value="prod">Apex Production · prod</option>
                <option value="staging">Apex Staging · staging</option>
              </select>
            </label>

            <span className="topbar-divider" aria-hidden="true">/</span>

            <nav className="topbar-breadcrumb" aria-label="Breadcrumb">
              <Link to="/overview" className="breadcrumb-section">{breadcrumb.section}</Link>
              <span className="topbar-divider" aria-hidden="true">/</span>
              <span className="breadcrumb-current" aria-current="page">{breadcrumb.page}</span>
            </nav>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="topbar-search-trigger"
              aria-label="Open global search"
              title={`Search (${isMac ? '⌘K' : 'Ctrl+K'})`}
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span className="search-trigger-label">Search…</span>
              <kbd className="kbd-hint">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>

            <select
              className="topbar-control-select mono"
              aria-label="Time range"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as TimeRangeOption)}
            >
              <option value="15m">15m</option>
              <option value="1h">1h</option>
              <option value="24h">24h</option>
              <option value="7d">7d</option>
            </select>

            <button
              type="button"
              className="topbar-tz-toggle mono"
              aria-label={`Timezone: ${timezone.toUpperCase()}. Click to toggle`}
              title="Toggle UTC / Local timezone"
              onClick={() => setTimezone((tz) => (tz === 'utc' ? 'local' : 'utc'))}
            >
              {timezone.toUpperCase()}
            </button>

            <span className="live-indicator" title="Systems operational">
              <i aria-hidden="true" />
              <span className="live-indicator-label">Systems operational</span>
            </span>

            <button type="button" className="assistant-topbar-trigger" onClick={() => setAssistantOpen(true)}>
              <span aria-hidden="true">✳</span>
              <span className="assistant-trigger-label">AI Chat</span>
            </button>

            <ProfileMenu />
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>APEX keeps watch while you build.</span>
          <span>Telemetry updated moments ago <i aria-hidden="true" /></span>
        </footer>
      </div>
    </div>
  );
}
