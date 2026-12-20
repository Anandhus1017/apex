package bootstrap

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"time"

	"github.com/Anandhus1017/apex/backend/telemetry-service/internal/config"
	incidentspresentation "github.com/Anandhus1017/apex/backend/telemetry-service/internal/modules/incidents/presentation"
	"github.com/jackc/pgx/v5/pgxpool"
)

// App wires together the application's modules and manages the HTTP server lifecycle.
type App struct {
	cfg    *config.Config
	log    *slog.Logger
	db     *pgxpool.Pool
	server *http.Server
}

// New builds the composition root, registers module routes, and configures the HTTP server.
func New(cfg *config.Config, log *slog.Logger, db *pgxpool.Pool) *App {
	mux := http.NewServeMux()

	// Incidents module
	incidentsHandler := incidentspresentation.NewHandler(db)
	incidentsHandler.RegisterRoutes(mux)

	server := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           corsMiddleware(cfg.AllowedOrigins, mux),
		ReadHeaderTimeout: 5 * time.Second,
	}

	return &App{
		cfg:    cfg,
		log:    log,
		db:     db,
		server: server,
	}
}

// Run starts the HTTP server and blocks until ctx is canceled, then shuts down gracefully.
func (a *App) Run(ctx context.Context) error {
	errCh := make(chan error, 1)

	go func() {
		a.log.Info("HTTP server listening", "addr", a.server.Addr)
		if err := a.server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- fmt.Errorf("http server: %w", err)
		}
		close(errCh)
	}()

	select {
	case err := <-errCh:
		return err
	case <-ctx.Done():
		a.log.Info("shutting down HTTP server")
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		if err := a.server.Shutdown(shutdownCtx); err != nil {
			return fmt.Errorf("server shutdown: %w", err)
		}
		return nil
	}
}
