import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from './app/layouts/AppLayout';
import type { FeatureKey } from './features/platform-pages/FeaturePage';

const OverviewScreen = lazy(() => import('./features/overview/pages/OverviewScreen').then((module) => ({ default: module.OverviewScreen })));
const ServicesScreen = lazy(() => import('./features/services/pages/ServicesScreen').then((module) => ({ default: module.ServicesScreen })));
const IncidentsScreen = lazy(() => import('./features/incidents/pages/IncidentsScreen').then((module) => ({ default: module.IncidentsScreen })));
const IncidentDetailsScreen = lazy(() => import('./features/incidents/pages/IncidentDetailsScreen').then((module) => ({ default: module.IncidentDetailsScreen })));
const SettingsScreen = lazy(() => import('./features/settings/pages/SettingsScreen').then((module) => ({ default: module.SettingsScreen })));
const HealthChecksScreen = lazy(() => import('./features/health/pages/HealthChecksScreen').then((module) => ({ default: module.HealthChecksScreen })));
const AiWorkspaceScreen = lazy(() => import('./features/intelligence/pages/AiWorkspaceScreen').then((module) => ({ default: module.AiWorkspaceScreen })));
const PowerBiScreen = lazy(() => import('./features/observability/pages/PowerBiScreen').then((module) => ({ default: module.PowerBiScreen })));
const FeaturePage = lazy(() => import('./features/platform-pages/FeaturePage').then((module) => ({ default: module.FeaturePage })));

function OverviewPage() {
  const navigate = useNavigate();
  return <OverviewScreen onOpenIncidents={() => navigate('/incidents')} onOpenIncidentDetails={() => navigate('/incidents/INC-2409')}/>;
}

function IncidentsPage() {
  const navigate = useNavigate();
  return <IncidentsScreen onOpenIncidentDetails={() => navigate('/incidents/INC-2409')}/>;
}

function IncidentDetailPage() {
  const navigate = useNavigate();
  const { incidentId } = useParams();
  return <IncidentDetailsScreen onBack={() => navigate('/incidents')} incidentId={incidentId}/>;
}

function FeatureRoute({ feature }: { feature: FeatureKey | 'ai-assistant' }) {
  return <FeaturePage feature={feature}/>;
}

function NotFoundPage() {
  return <div className="page-header"><div><div className="module-category">404 · PAGE NOT FOUND</div><h1>This page isn’t here</h1><p>Use the navigation to return to an APEX workspace page.</p><a className="btn btn-primary" href="/overview">Go to overview</a></div></div>;
}

export function App() {
  return <BrowserRouter><Suspense fallback={<div className="route-loading" role="status">Loading workspace…</div>}><Routes>
    <Route element={<AppLayout/>}>
      <Route index element={<Navigate to="/overview" replace/>}/>
      <Route path="overview" element={<OverviewPage/>}/>
      <Route path="observability" element={<FeatureRoute feature="observability"/>}/>
      <Route path="powerbi" element={<PowerBiScreen/>}/>
      <Route path="telemetry" element={<FeatureRoute feature="telemetry"/>}/>
      <Route path="grafana" element={<FeatureRoute feature="grafana"/>}/>
      <Route path="incidents" element={<IncidentsPage/>}/>
      <Route path="incidents/:incidentId" element={<IncidentDetailPage/>}/>
      <Route path="service-health" element={<HealthChecksScreen/>}/>
      <Route path="anomaly-detection" element={<AiWorkspaceScreen page="anomaly"/>}/>
      <Route path="predictions" element={<AiWorkspaceScreen page="predictions"/>}/>
      <Route path="forecasting" element={<AiWorkspaceScreen page="forecast"/>}/>
      <Route path="root-cause-analysis" element={<FeatureRoute feature="root-cause-analysis"/>}/>
      <Route path="ai-settings" element={<AiWorkspaceScreen page="ai-settings"/>}/>
      <Route path="ai-assistant" element={<FeatureRoute feature="ai-assistant"/>}/>
      <Route path="self-healing" element={<FeatureRoute feature="self-healing"/>}/>
      <Route path="runbooks" element={<FeatureRoute feature="runbooks"/>}/>
      <Route path="reliability-policies" element={<FeatureRoute feature="reliability-policies"/>}/>
      <Route path="maintenance-windows" element={<FeatureRoute feature="maintenance-windows"/>}/>
      <Route path="services" element={<ServicesScreen/>}/>
      <Route path="service-dependencies" element={<FeatureRoute feature="service-dependencies"/>}/>
      <Route path="infrastructure" element={<FeatureRoute feature="infrastructure"/>}/>
      <Route path="deployments" element={<FeatureRoute feature="deployments"/>}/>
      <Route path="slo-sla" element={<FeatureRoute feature="slo-sla"/>}/>
      <Route path="alert-management" element={<FeatureRoute feature="alert-management"/>}/>
      <Route path="incident-reports" element={<FeatureRoute feature="incident-reports"/>}/>
      <Route path="audit-logs" element={<FeatureRoute feature="audit-logs"/>}/>
      <Route path="team-access" element={<FeatureRoute feature="team-access"/>}/>
      <Route path="integrations" element={<FeatureRoute feature="integrations"/>}/>
      <Route path="platform-settings" element={<SettingsScreen/>}/>
      <Route path="*" element={<NotFoundPage/>}/>
    </Route>
  </Routes></Suspense></BrowserRouter>;
}

export default App;
