package presentation

import "context"

// Pinger checks whether a backing dependency (such as the database) is reachable.
type Pinger interface {
	Ping(ctx context.Context) error
}

// Handler handles HTTP requests for the incidents module.
type Handler struct {
	db Pinger
}

// NewHandler creates a new incidents presentation Handler.
func NewHandler(db Pinger) *Handler {
	return &Handler{db: db}
}