import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../../shared/navigation/Sidebar';
import { TopCapabilityNav } from '../../shared/navigation/TopCapabilityNav';
import { AssistantDrawer } from '../../features/intelligence/components/AssistantDrawer';
import { ProfileMenu } from '../../shared/account/ProfileMenu';

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const location = useLocation();
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    const closeMenu = window.setTimeout(() => setMenuOpen(false), 0);
    return () => window.clearTimeout(closeMenu);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') { setMenuOpen(false); setAssistantOpen(false); } };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return <div className="app-shell">
    <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
    <AssistantDrawer open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    <div className="main-area">
      <header className="topbar">
        <div className="topbar-leading">
          <button type="button" className="icon-button menu-trigger" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-controls="primary-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span/><span/><span/></button>
          <span className="topbar-brand"><strong>APEX</strong></span>
        </div>
        <TopCapabilityNav />
        <div className="topbar-actions"><span className="live-indicator"><i/>Systems operational</span><button type="button" className="assistant-topbar-trigger" onClick={() => setAssistantOpen(true)}><span aria-hidden="true">✳</span>AI Chat</button><ProfileMenu/></div>
      </header>
      <main className="page-content"><Outlet/></main>
      <footer className="app-footer"><span>APEX keeps watch while you build.</span><span>Telemetry updated moments ago <i/></span></footer>
    </div>
  </div>;
}
