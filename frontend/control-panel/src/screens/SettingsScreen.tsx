export function SettingsScreen() {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Workspace &amp; User Settings</h1>
          <p>Manage workspace defaults, alert routing, and your operator profile.</p>
        </div>
        <button type="button" className="btn btn-primary">
          Save Changes
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Workspace Configuration</div>
            <div className="card-subtitle">General settings for the Apex Production Control Plane</div>
          </div>
          <span className="badge badge-neutral mono">ws-prod-01</span>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="ws-name">Workspace Name</label>
            <input id="ws-name" className="input" type="text" defaultValue="Apex Production" />
          </div>

          <div className="field">
            <label htmlFor="ws-region">Primary Control Region</label>
            <select id="ws-region" className="input" defaultValue="us-east-1">
              <option value="us-east-1">us-east-1 (N. Virginia)</option>
              <option value="eu-west-1">eu-west-1 (Ireland)</option>
              <option value="ap-south-1">ap-south-1 (Mumbai)</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="ws-retention">Metrics Retention Window</label>
            <select id="ws-retention" className="input" defaultValue="30d">
              <option value="7d">7 days</option>
              <option value="30d">30 days</option>
              <option value="90d">90 days</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="ws-webhook">Incident Alert Webhook</label>
            <input
              id="ws-webhook"
              className="input mono"
              type="text"
              defaultValue="https://hooks.slack.com/services/T00/B00/APEX"
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Operator Profile</div>
            <div className="card-subtitle">Your personal account and notification preferences</div>
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="user-name">Full Name</label>
            <input id="user-name" className="input" type="text" defaultValue="Alex Rivera" />
          </div>

          <div className="field">
            <label htmlFor="user-email">Email Address</label>
            <input id="user-email" className="input" type="email" defaultValue="alex.rivera@apex.dev" />
          </div>

          <div className="field">
            <label htmlFor="user-role">Role</label>
            <input id="user-role" className="input" type="text" defaultValue="Staff SRE / Admin" disabled />
          </div>

          <div className="field">
            <label htmlFor="user-tz">Display Timezone</label>
            <select id="user-tz" className="input" defaultValue="UTC">
              <option value="UTC">UTC (Coordinated Universal Time)</option>
              <option value="America/New_York">America/New_York (EST/EDT)</option>
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
            </select>
          </div>
        </div>
      </div>
    </>
  );
}
