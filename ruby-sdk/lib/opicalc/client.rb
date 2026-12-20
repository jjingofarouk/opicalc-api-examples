require 'json'
require 'net/http'
require 'uri'
require 'openssl'

module OpiCalc
  VERSION = '1.0.0'

  class APIError < StandardError
    attr_reader :status, :code, :request_id, :retry_after

    def initialize(status, payload, headers)
      error = payload.is_a?(Hash) ? (payload['error'] || {}) : {}
      error = {} unless error.is_a?(Hash)
      @status = status
      @code = error['code']
      @request_id = headers['x-request-id'] || error['request_id']
      @retry_after = headers['retry-after']
      super("OpiCalc HTTP #{status}: #{error['message'] || 'Request failed'}")
    end
  end

  # Server-side client. The API key is never included in URLs.
  class Client
    BASE = 'https://www.opicalc.com/api/v1'.freeze
    SLUG = /\A[a-z0-9][a-z0-9-]{0,119}\z/

    def initialize(api_key:)
      @key = api_key.to_s.strip
      raise ArgumentError, 'API key is required' if @key.empty? || @key.match?(/[\r\n]/)
    end

    def search_drugs(query, limit: 10)
      raise ArgumentError, 'Search requires two characters' if query.to_s.strip.length < 2
      request(:get, '/drugs/search', query: { q: query, limit: limit })
    end

    def drug(slug, fields: nil)
      raise ArgumentError, 'Invalid drug slug' unless SLUG.match?(slug.to_s)
      request(:get, "/drugs/#{slug}", query: fields ? { fields: Array(fields).join(',') } : {})
    end

    def interaction(drug1, drug2)
      raise ArgumentError, 'Two drug names are required' if [drug1, drug2].any? { |v| v.to_s.strip.empty? }
      request(:get, '/drugs/interactions', query: { drug1: drug1, drug2: drug2 })
    end

    def screen_interactions(drugs)
      raise ArgumentError, 'Provide 2 to 20 unique drug names' unless drugs.is_a?(Array) &&
        (2..20).cover?(drugs.length) && drugs.all? { |v| v.is_a?(String) && !v.strip.empty? } &&
        drugs.map { |v| v.strip.downcase }.uniq.length == drugs.length
      request(:post, '/drugs/interactions/batch', body: { drugs: drugs })
    end

    def compute(calculator, inputs)
      raise ArgumentError, 'Invalid calculator or inputs' unless SLUG.match?(calculator.to_s) && inputs.is_a?(Hash)
      request(:post, '/calculators/compute', body: { calculator: calculator, inputs: inputs })
    end

    def guidelines(query: nil, country: nil, limit: 20)
      request(:get, '/guidelines', query: { q: query, country: country, limit: limit }.compact)
    end

    def usage
      request(:get, '/usage')
    end

    private

    def request(method, path, query: {}, body: nil)
      uri = URI(BASE + path)
      uri.query = URI.encode_www_form(query) unless query.empty?
      klass = method == :post ? Net::HTTP::Post : Net::HTTP::Get
      req = klass.new(uri)
      req['Authorization'] = "Bearer #{@key}"
      req['Accept'] = 'application/json'
      if body
        req['Content-Type'] = 'application/json'
        req.body = JSON.generate(body)
      end
      response = perform(uri, req)
      payload = JSON.parse(response.body.to_s) rescue {}
      raise APIError.new(response.code.to_i, payload, response) unless response.is_a?(Net::HTTPSuccess)
      raise IOError, 'Invalid JSON response' if payload.empty? && response.body.to_s.strip != '{}'
      payload
    end

    def perform(uri, req)
      Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 15, read_timeout: 15) do |http|
        http.request(req)
      end
    end
  end
end
