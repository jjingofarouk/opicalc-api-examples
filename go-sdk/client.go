// Package opicalc provides a Go client for the OpiCalc Clinical & Drug API.
package opicalc

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"
)

const baseURL = "https://www.opicalc.com/api/v1"

// Client sends authenticated requests to the OpiCalc API.
type Client struct {
	key  string
	base string
	http *http.Client
}

// New creates a client with a bounded request timeout. Keep the key on the server.
func New(key string) (*Client, error) {
	key = strings.TrimSpace(key)
	if key == "" {
		return nil, fmt.Errorf("opicalc: API key is required")
	}
	return &Client{key: key, base: baseURL, http: &http.Client{
		Timeout:       15 * time.Second,
		CheckRedirect: func(_ *http.Request, _ []*http.Request) error { return http.ErrUseLastResponse },
	}}, nil
}

// APIError carries the HTTP status and request ID for support and retry decisions.
type APIError struct {
	Status     int
	Code       string
	Message    string
	RequestID  string
	RetryAfter string
}

func (e *APIError) Error() string {
	return fmt.Sprintf("opicalc: HTTP %d (%s): %s", e.Status, e.Code, e.Message)
}

func (c *Client) request(ctx context.Context, method, path string, query url.Values, body any, out any) error {
	var input io.Reader
	if body != nil {
		data, err := json.Marshal(body)
		if err != nil {
			return err
		}
		input = bytes.NewReader(data)
	}
	endpoint := c.base + path
	if len(query) > 0 {
		endpoint += "?" + query.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, method, endpoint, input)
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+c.key)
	req.Header.Set("Accept", "application/json")
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	res, err := c.http.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	const maxBytes = 8 << 20
	data, err := io.ReadAll(io.LimitReader(res.Body, maxBytes+1))
	if err != nil {
		return err
	}
	if len(data) > maxBytes {
		return fmt.Errorf("opicalc: response exceeds size limit")
	}
	if res.StatusCode < 200 || res.StatusCode >= 300 {
		var payload struct {
			Error struct {
				Code    string `json:"code"`
				Message string `json:"message"`
			} `json:"error"`
		}
		_ = json.Unmarshal(data, &payload)
		return &APIError{Status: res.StatusCode, Code: payload.Error.Code, Message: payload.Error.Message,
			RequestID: res.Header.Get("X-Request-Id"), RetryAfter: res.Header.Get("Retry-After")}
	}
	if err := json.Unmarshal(data, out); err != nil {
		return fmt.Errorf("opicalc: decode response: %w", err)
	}
	return nil
}

// SearchDrugs searches the reference catalog.
func (c *Client) SearchDrugs(ctx context.Context, query string) (map[string]any, error) {
	if len(strings.TrimSpace(query)) < 2 {
		return nil, fmt.Errorf("opicalc: search needs two characters")
	}
	var out map[string]any
	err := c.request(ctx, http.MethodGet, "/drugs/search", url.Values{"q": {query}}, nil, &out)
	return out, err
}

var slugPattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]*$`)

// Drug retrieves a structured reference. Access depends on the API plan.
func (c *Client) Drug(ctx context.Context, slug string) (map[string]any, error) {
	if len(slug) > 120 || !slugPattern.MatchString(slug) {
		return nil, fmt.Errorf("opicalc: invalid drug slug")
	}
	var out map[string]any
	err := c.request(ctx, http.MethodGet, "/drugs/"+slug, nil, nil, &out)
	return out, err
}

// Interaction looks up a drug pair. No match does not establish clinical safety.
func (c *Client) Interaction(ctx context.Context, drug1, drug2 string) (map[string]any, error) {
	if strings.TrimSpace(drug1) == "" || strings.TrimSpace(drug2) == "" {
		return nil, fmt.Errorf("opicalc: two drug names are required")
	}
	var out map[string]any
	err := c.request(ctx, http.MethodGet, "/drugs/interactions", url.Values{"drug1": {drug1}, "drug2": {drug2}}, nil, &out)
	return out, err
}

// Compute runs a supported calculator using the named input fields in its schema.
func (c *Client) Compute(ctx context.Context, calculator string, inputs map[string]any) (map[string]any, error) {
	if !slugPattern.MatchString(calculator) || inputs == nil {
		return nil, fmt.Errorf("opicalc: calculator and inputs are required")
	}
	var out map[string]any
	err := c.request(ctx, http.MethodPost, "/calculators/compute", nil, map[string]any{"calculator": calculator, "inputs": inputs}, &out)
	return out, err
}

// Guidelines searches clinical guidelines. Access depends on the API plan.
func (c *Client) Guidelines(ctx context.Context, query, country string) (map[string]any, error) {
	params := url.Values{"q": {query}}
	if country != "" {
		params.Set("country", country)
	}
	var out map[string]any
	err := c.request(ctx, http.MethodGet, "/guidelines", params, nil, &out)
	return out, err
}
