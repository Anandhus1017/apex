package main

import (
	"context"
	"os"
	"os/signal"
	"syscall"

	"github.com/Anandhus1017/apex/backend/telemetry-service/internal/bootstrap"
	"github.com/Anandhus1017/apex/backend/telemetry-service/internal/config"
	"github.com/Anandhus1017/apex/backend/telemetry-service/internal/database"
	"github.com/Anandhus1017/apex/backend/telemetry-service/internal/logger"
)

func main() {
	
    if err := run(); err != nil {
        // fallback logger if run() failed before logger existed
        logger.New("development").Error("fatal", "err", err)
        os.Exit(1)
    }
}

func run() error {
    cfg, err := config.Load()
    if err != nil {
        return err
    }

    log := logger.New(cfg.Env) // or however your logger.New is defined

    ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
    defer stop()

    db, err := database.NewPostgre(ctx, cfg.DatabaseURL)
    if err != nil {
        return err
    }
    defer db.Close()

    log.Info("PostgreSQL connected successfully")

    app := bootstrap.New(cfg, log, db)
    return app.Run(ctx)
}