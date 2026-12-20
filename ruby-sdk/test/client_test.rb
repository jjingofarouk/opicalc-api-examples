require 'minitest/autorun'
require_relative '../lib/opicalc'

class FakeClient < OpiCalc::Client
  attr_reader :sent
  attr_accessor :response

  private

  def perform(uri, request)
    @sent = [uri, request]
    @response
  end
end

class ClientTest < Minitest::Test
  def setup
    @client = FakeClient.new(api_key: 'test-key')
    @client.response = Net::HTTPOK.new('1.1', '200', 'OK')
    @client.response.instance_variable_set(:@read, true)
    @client.response.instance_variable_set(:@body, '{"data":[]}')
  end

  def test_search_encodes_query_and_uses_authorization_header
    assert_equal({ 'data' => [] }, @client.search_drugs('amoxicillin'))
    uri, req = @client.sent
    assert_equal 'www.opicalc.com', uri.host
    assert_equal 'amoxicillin', URI.decode_www_form(uri.query).to_h['q']
    assert_equal 'Bearer test-key', req['Authorization']
    refute_includes uri.to_s, 'test-key'
  end

  def test_compute_posts_json
    @client.compute('egfr-ckd-epi-2021', { age_years: 58 })
    _, req = @client.sent
    assert_equal 'POST', req.method
    assert_equal 58, JSON.parse(req.body)['inputs']['age_years']
  end

  def test_rejects_invalid_slug_and_duplicate_batch
    assert_raises(ArgumentError) { @client.drug('../usage') }
    assert_raises(ArgumentError) { @client.screen_interactions(['A', 'a']) }
    assert_raises(ArgumentError) { OpiCalc::Client.new(api_key: "bad\nkey") }
  end

  def test_api_error_preserves_status_and_request_id
    response = Net::HTTPTooManyRequests.new('1.1', '429', 'Too Many Requests')
    response['x-request-id'] = 'req-test'
    response['retry-after'] = '10'
    response.instance_variable_set(:@read, true)
    response.instance_variable_set(:@body, '{"error":{"code":"rate_limited","message":"Wait"}}')
    @client.response = response
    error = assert_raises(OpiCalc::APIError) { @client.usage }
    assert_equal 429, error.status
    assert_equal 'req-test', error.request_id
    assert_equal '10', error.retry_after
  end
end
