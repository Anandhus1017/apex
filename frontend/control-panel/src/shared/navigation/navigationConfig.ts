export type NavigationItem = {
  label: string;
  path: string;
  icon: string;
  badge?: string;
};

export type NavigationSection = {
  label: string;
  items: NavigationItem[];
};

export const navigationSections: NavigationSection[] = [
  { label: 'Workspace', items: [
    { label: 'Overview', path: '/overview', icon: 'overview' },
    { label: 'Observability', path: '/observability', icon: 'observability' },
    { label: 'Power BI', path: '/powerbi', icon: 'powerbi' },
    { label: 'Incidents', path: '/incidents', icon: 'incidents', badge: '2' },
    { label: 'Service health', path: '/service-health', icon: 'health' },
  ] },
  { label: 'Intelligence', items: [
    { label: 'Anomaly detection', path: '/anomaly-detection', icon: 'anomaly' },
    { label: 'Predictions', path: '/predictions', icon: 'predictions' },
    { label: 'Forecasting', path: '/forecasting', icon: 'forecast' },
    { label: 'AI settings', path: '/ai-settings', icon: 'settings' },
  ] },
  { label: 'Reliability engineering', items: [
    { label: 'Runbooks', path: '/runbooks', icon: 'runbook' },
    { label: 'Reliability policies', path: '/reliability-policies', icon: 'policy' },
    { label: 'Maintenance windows', path: '/maintenance-windows', icon: 'calendar' },
  ] },
  { label: 'Infrastructure', items: [
    { label: 'Services', path: '/services', icon: 'services', badge: '12' },
    { label: 'Infrastructure', path: '/infrastructure', icon: 'infrastructure' },
  ] },
  { label: 'Operations', items: [
    { label: 'Alert management', path: '/alert-management', icon: 'alerts' },
    { label: 'Incident reports', path: '/incident-reports', icon: 'reports' },
    { label: 'Audit logs', path: '/audit-logs', icon: 'audit' },
  ] },
  { label: 'Capabilities', items: [
    { label: 'Service dependency map', path: '/service-dependencies', icon: 'dependencies' },
    { label: 'Root cause analysis', path: '/root-cause-analysis', icon: 'rca' },
    { label: 'Self-healing automation', path: '/self-healing', icon: 'workflow' },
    { label: 'SLO & error budgets', path: '/slo-sla', icon: 'slo' },
    { label: 'Change intelligence', path: '/deployments', icon: 'deployments' },
    { label: 'Telemetry', path: '/telemetry', icon: 'observability' },
    { label: 'Grafana', path: '/grafana', icon: 'grafana' },
  ] },
  { label: 'Administration', items: [
    { label: 'Team & access', path: '/team-access', icon: 'team' },
    { label: 'Integrations', path: '/integrations', icon: 'integrations' },
    { label: 'Platform settings', path: '/platform-settings', icon: 'settings' },
  ] },
];

export const allNavigationItems = navigationSections.flatMap((section) => section.items);
