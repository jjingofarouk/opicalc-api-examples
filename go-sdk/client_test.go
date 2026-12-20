package opicalc

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestClientRequests(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer test-key" {
			t.Error("missing authentication")
		}
		w.Header().Set("Content-Type", "application/json")
		switch r.URL.Path {
		case "/drugs/search":
			if r.URL.Query().Get("q") != "amoxicillin" {
				t.Error("incorrect query")
			}
		case "/calculators/compute":
			if r.Method != "POST" {
				t.Error("incorrect method")
			}
			var body map[string]any
			if json.NewDecoder(r.Body).Decode(&body) != nil || body["calculator"] != "egfr-ckd-epi-2021" {
				t.Error("incorrect body")
			}
		default:
			t.Errorf("unexpected path %s", r.URL.Path)
		}
		_, _ = w.Write([]byte(`{"data":[]}`))
	}))
	defer server.Close()
	c, err := New("test-key")
	if err != nil {
		t.Fatal(err)
	}
	c.base = server.URL
	if _, err = c.SearchDrugs(context.Background(), "amoxicillin"); err != nil {
		t.Fatal(err)
	}
	if _, err = c.Compute(context.Background(), "egfr-ckd-epi-2021", map[string]any{"age_years": 58}); err != nil {
		t.Fatal(err)
	}
}

func TestErrorsAndValidation(t *testing.T) {
	if _, err := New(""); err == nil {
		t.Fatal("expected key validation")
	}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("X-Request-Id", "test-id")
		w.Header().Set("Retry-After", "30")
		w.WriteHeader(429)
		_, _ = w.Write([]byte(`{"error":{"code":"rate_limited","message":"Try later"}}`))
	}))
	defer server.Close()
	c, _ := New("test-key")
	c.base = server.URL
	_, err := c.Drug(context.Background(), "amoxicillin")
	var apiErr *APIError
	if !errors.As(err, &apiErr) || apiErr.Status != 429 || apiErr.RequestID != "test-id" || apiErr.RetryAfter != "30" {
		t.Fatal("unexpected error", err)
	}
	if _, err = c.Drug(context.Background(), "../bad"); err == nil {
		t.Fatal("expected slug validation")
	}
}
