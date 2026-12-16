# APEX Frontend

The APEX frontend contains the web client for the Autonomous Enterprise Intelligence & Reliability Platform. The current application is the Control Panel, an operational dashboard for reviewing service health, incidents, and platform settings.

## Control Panel

The React application lives in [`control-panel/`](control-panel/). It uses React, TypeScript, and Vite.

### Run locally

```bash
cd control-panel
npm install
npm run dev
```

Vite prints the local URL when the development server starts.

### Available commands

Run these from `control-panel/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Application structure

- `control-panel/src/App.tsx` — application shell and screen navigation
- `control-panel/src/screens/` — Overview, Incidents, Incident Details, Services, and Settings screens
- `control-panel/src/index.css` — global styles
- `control-panel/public/` — public static assets
- `control-panel/docs/agent-context.md` — product and engineering context for APEX

The frontend currently runs as a standalone Vite app. API integration and backend connectivity can be documented here as they are added.
