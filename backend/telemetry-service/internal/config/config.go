package config

import (
	"errors"
	"fmt"
	"os"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	DatabaseURL    string
	Port           string
	Env            string
	AllowedOrigins []string
}

func Load() (*Config, error) {
    if err := godotenv.Load(); err != nil && !errors.Is(err, os.ErrNotExist) {
        return nil, fmt.Errorf("load .env: %w", err)
    }

    dbURL, err := getEnv("DATABASE_URL")
    if err != nil {
        return nil, err
    }

	return &Config{
		DatabaseURL:    dbURL,
		Port:           getEnvOr("PORT", "8080"),
		Env:            getEnvOr("ENV", "development"),
		AllowedOrigins: parseCSVEnv("CORS_ALLOWED_ORIGINS", []string{
			"http://localhost:5173",
			"https://3q14tvx9-5173.inc1.devtunnels.ms",
		}),
	}, nil
}

func getEnv(key string) (string, error) {
    if value := os.Getenv(key); value != "" {
        return value, nil
    }
    return "", fmt.Errorf("missing required env var %q", key)
}

func getEnvOr(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func parseCSVEnv(key string, fallback []string) []string {
	raw := os.Getenv(key)
	if raw == "" {
		return fallback
	}

	var items []string
	for _, part := range strings.Split(raw, ",") {
		if trimmed := strings.TrimSpace(part); trimmed != "" {
			items = append(items, trimmed)
		}
	}
	if len(items) == 0 {
		return fallback
	}
	return items
}