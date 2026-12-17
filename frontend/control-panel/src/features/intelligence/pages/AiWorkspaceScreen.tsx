type AiPage = 'anomaly' | 'predictions' | 'forecast' | 'ai-settings';

const pageCopy: Record<AiPage, { title: string; description: string }> = {
  anomaly: { title: 'Anomaly detection', description: 'Spot unusual behavior across your services before it becomes an incident.' },
  predictions: { title: 'Predictions', description: 'See emerging reliability risks and the signals shaping each prediction.' },
  forecast: { title: 'Forecast', description: 'Explore where resource demand is heading across your production environment.' },
  'ai-settings': { title: 'AI settings', description: 'Configure how APEX investigates signals and presents its recommendations.' },
};

export function AiWorkspaceScreen({ page }: { page: AiPage }) {
  const content = pageCopy[page];
  return (
    <>
      <div className="page-header ai-page-header">
        <div><div className="ai-context"><span>APEX INTELLIGENCE</span><i />{page === 'ai-settings' ? 'Configuration' : 'Live analysis'}</div><h1>{content.title}</h1><p>{content.description}</p></div>
        {page !== 'ai-settings' && <span className="badge badge-info"><span className="status-dot" />Model active</span>}
      </div>

      {page === 'anomaly' && <>
        <div className="ai-summary-grid">
          <article className="card ai-stat"><span>Signals monitored</span><strong>148</strong><small>Across 12 services</small></article>
          <article className="card ai-stat"><span>Anomalies today</span><strong className="signal-amber">3</strong><small>1 requires attention</small></article>
          <article className="card ai-stat"><span>Last analysis</span><strong className="ai-stat-time">Just now</strong><small>Detection running continuously</small></article>
        </div>
        <section className="card ai-content-card"><div className="card-header"><div><div className="card-title">Recent anomalies</div><div className="card-subtitle">Signals that differ from their learned baseline</div></div><button className="btn" type="button">View incidents</button></div>
          <div className="ai-event-list">
            <div className="ai-event"><span className="event-mark event-critical">!</span><div><strong>Latency pattern shifted</strong><p>Python Intelligence Service · p95 response time is 4.2× its 7 day baseline</p></div><span className="event-time">4 min ago</span></div>
            <div className="ai-event"><span className="event-mark event-warning">↗</span><div><strong>Connection usage trending unusually high</strong><p>PostgreSQL · connection pool usage has stayed above its expected range</p></div><span className="event-time">16 min ago</span></div>
            <div className="ai-event"><span className="event-mark event-info">⌁</span><div><strong>Ingestion volume changed</strong><p>Loki · log ingestion is below its typical weekday pattern</p></div><span className="event-time">38 min ago</span></div>
          </div>
        </section>
      </>}

      {page === 'predictions' && <>
        <div className="ai-feature-panel"><div><span className="ai-panel-label">HIGHEST RISK</span><h2>Database connection pressure</h2><p>Current growth could exhaust the available pool within the next 2 hours.</p></div><div className="risk-score"><strong>High</strong><span>Confidence 86%</span></div></div>
        <section className="card ai-content-card"><div className="card-header"><div><div className="card-title">Upcoming risks</div><div className="card-subtitle">Predictions are hypotheses based on recent telemetry</div></div></div>
          <div className="ai-event-list"><div className="ai-event"><span className="event-mark event-warning">↗</span><div><strong>PostgreSQL connection pool may saturate</strong><p>Based on a sustained rise in active connections and query duration.</p></div><span className="event-window">~2 hours</span></div><div className="ai-event"><span className="event-mark event-info">↗</span><div><strong>Intelligence service memory may exceed target</strong><p>Memory growth has accelerated during investigation bursts.</p></div><span className="event-window">~6 hours</span></div></div>
        </section>
      </>}

      {page === 'forecast' && <>
        <div className="ai-summary-grid"><article className="card ai-stat"><span>Forecast window</span><strong>24 hours</strong><small>Hourly resource estimates</small></article><article className="card ai-stat"><span>Projected CPU peak</span><strong>78%</strong><small>Expected around 16:00 UTC</small></article><article className="card ai-stat"><span>Capacity outlook</span><strong className="signal-green">Within limits</strong><small>Current allocation is sufficient</small></article></div>
        <section className="card ai-content-card"><div className="card-header"><div><div className="card-title">Resource forecast</div><div className="card-subtitle">Projected utilization · next 24 hours</div></div><span className="badge badge-neutral">All services</span></div>
          <div className="forecast-plot"><div className="forecast-y"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><svg viewBox="0 0 800 240" preserveAspectRatio="none" role="img" aria-label="CPU forecast trend rises gradually, peaks near 78 percent, then eases"><defs><linearGradient id="forecastFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#42d6c7" stopOpacity=".22"/><stop offset="1" stopColor="#42d6c7" stopOpacity="0"/></linearGradient></defs><path className="forecast-area" d="M0 170 C60 160 80 155 130 157 S210 143 260 146 S340 124 390 130 S470 108 520 116 S590 91 650 100 S735 75 800 84 L800 240 L0 240Z"/><path className="forecast-line" d="M0 170 C60 160 80 155 130 157 S210 143 260 146 S340 124 390 130 S470 108 520 116 S590 91 650 100 S735 75 800 84"/><path className="forecast-range" d="M0 155 C60 145 80 140 130 142 S210 128 260 131 S340 109 390 115 S470 93 520 101 S590 76 650 85 S735 60 800 69 M0 185 C60 175 80 170 130 172 S210 158 260 161 S340 139 390 145 S470 123 520 131 S590 106 650 115 S735 90 800 99"/></svg></div><div className="forecast-x"><span>Now</span><span>6h</span><span>12h</span><span>18h</span><span>24h</span></div><div className="forecast-legend"><span><i />CPU utilization</span><span><i />Expected range</span></div>
        </section>
      </>}

      {page === 'ai-settings' && <>
        <section className="card ai-content-card settings-ai-card"><div className="card-header"><div><div className="card-title">Investigation behavior</div><div className="card-subtitle">Set the evidence and confidence thresholds used by APEX Intelligence.</div></div></div>
          <div className="form-grid"><div className="field"><label htmlFor="ai-model">Analysis model</label><select id="ai-model" className="input" defaultValue="apex"><option value="apex">APEX Intelligence · Recommended</option><option value="statistical">Statistical detection</option></select><small>Model selection applies to new investigations.</small></div><div className="field"><label htmlFor="ai-confidence">Minimum confidence</label><select id="ai-confidence" className="input" defaultValue="medium"><option value="low">Low · 50%</option><option value="medium">Balanced · 70%</option><option value="high">High · 90%</option></select><small>Recommendations below this threshold are marked as uncertain.</small></div><div className="field"><label htmlFor="ai-lookback">Evidence lookback</label><select id="ai-lookback" className="input" defaultValue="1h"><option value="30m">30 minutes</option><option value="1h">1 hour</option><option value="6h">6 hours</option><option value="24h">24 hours</option></select><small>Time range used when gathering incident evidence.</small></div><div className="field"><label>Automatic investigation</label><label className="ai-toggle-row"><input type="checkbox" defaultChecked /><span>Investigate new critical incidents automatically</span></label><small>AI recommendations never execute remediation actions.</small></div></div>
          <div className="ai-settings-actions"><span>Changes are saved for this workspace.</span><button type="button" className="btn btn-primary">Save settings</button></div>
        </section>
        <section className="card ai-note"><span className="ai-note-icon">i</span><p><strong>Human approval stays in control.</strong> APEX Intelligence provides evidence-backed guidance. It cannot authorize or run infrastructure changes.</p></section>
      </>}
    </>
  );
}
