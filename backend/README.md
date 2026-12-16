# Backend

Core Go backend service for APEX.

## Tech Stack

- **Language:** Go (`go.mod` — Go 1.27.5)
- **Database:** PostgreSQL via [`pgx/v5`](https://github.com/jackc/pgx) (`pgxpool`)
- **Logging:** Standard library `log/slog` (JSON in `production`, text otherwise)
- **Config:** Environment variables loaded via [`godotenv`](https://github.com/joho/godotenv)
- **Hot Reload:** [`air`](https://github.com/air-verse/air) (configured in `.air.toml`)

## Directory Structure

- `cmd/api/` — Application entrypoint (`main.go`): composition root and `SIGINT`/`SIGTERM` graceful shutdown
- `internal/config/` — Environment loading and validation (`Config`)
- `internal/logger/` — Structured `slog` logger setup
- `internal/database/` — PostgreSQL connection pool setup (`postgres.go`) and SQL migrations (`migrations/`)
- `internal/bootstrap/` — Application dependency wiring and server lifecycle
- `internal/modules/` — Domain-driven feature modules:
  - `incidents/` — Incident management
  - `alerts/` — Alerting
- `docs/` — Architecture and developer documentation

## Architecture

The service follows a **modular monolith** layout with a minimal composition root:

1. `cmd/api/main.go` loads configuration, initializes the logger and database pool, and listens for OS shutdown signals.
2. Shared infrastructure (`config`, `logger`, `database`, `bootstrap`) lives under `internal/` and is injected explicitly into feature modules—no global state.
3. Feature code is isolated by domain under `internal/modules/<module>/`.

## Environment Variables

| Variable       | Required | Default       | Description                          |
| -------------- | -------- | ------------- | ------------------------------------ |
| `DATABASE_URL` | Yes      | —             | PostgreSQL connection string         |
| `PORT`         | No       | `8080`        | HTTP server port                     |
| `ENV`          | No       | `development` | Environment (`development` / `production`) |

## Running Locally

```bash
# Run directly
go run ./cmd/api

# Or with live reload via Air
air
```


