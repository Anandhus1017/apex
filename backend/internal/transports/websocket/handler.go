package websocket

import (
	"net/http"

	ws "github.com/gorilla/websocket"
)

type Handler struct {
    upgrader ws.Upgrader
}

func NewHandler() *Handler {
    return &Handler{
        upgrader: ws.Upgrader{
            CheckOrigin: func(r *http.Request) bool {
                return r.Header.Get("Origin") == "http://localhost:3000"
            },
        },
    }
}

func (h *Handler) RegisterRoutes(mux *http.ServeMux) {
    mux.HandleFunc("GET /ws", h.Handle)
}

func (h *Handler) Handle(w http.ResponseWriter, r *http.Request) {
    conn, err := h.upgrader.Upgrade(w, r, nil)
    if err != nil {
        return
    }
    defer conn.Close()

    for {
        messageType, message, err := conn.ReadMessage()
        if err != nil {
            break
        }

        // Echo the received message.
        if err := conn.WriteMessage(messageType, message); err != nil {
            break
        }
    }
}
