package bootstrap

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestCORSMiddleware_TunnelOrigin(t *testing.T) {
	tunnelOrigin := "https://3q14tvx9-5173.inc1.devtunnels.ms"
	handler := corsMiddleware(
		[]string{"http://localhost:5173", tunnelOrigin},
		http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.WriteHeader(http.StatusOK)
		}),
	)

	t.Run("preflight OPTIONS returns 204 and Allow-Origin", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodOptions, "/ready", nil)
		req.Header.Set("Origin", tunnelOrigin)
		req.Header.Set("Access-Control-Request-Method", http.MethodGet)
		rec := httptest.NewRecorder()

		handler.ServeHTTP(rec, req)

		if rec.Code != http.StatusNoContent {
			t.Fatalf("expected status %d, got %d", http.StatusNoContent, rec.Code)
		}
		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != tunnelOrigin {
			t.Fatalf("expected Access-Control-Allow-Origin %q, got %q", tunnelOrigin, got)
		}
	})

	t.Run("GET returns 200 and Allow-Origin", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/health", nil)
		req.Header.Set("Origin", tunnelOrigin)
		rec := httptest.NewRecorder()

		handler.ServeHTTP(rec, req)

		if rec.Code != http.StatusOK {
			t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
		}
		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != tunnelOrigin {
			t.Fatalf("expected Access-Control-Allow-Origin %q, got %q", tunnelOrigin, got)
		}
	})
}
