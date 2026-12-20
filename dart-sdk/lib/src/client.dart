import 'dart:convert';

import 'package:http/http.dart' as http;

/// An error returned by the OpiCalc API.
class OpiCalcException implements Exception {
  final int status;
  final String code;
  final String message;
  final String? requestId;
  final String? docsUrl;
  final String? retryAfter;

  const OpiCalcException(this.status, this.code, this.message,
      {this.requestId, this.docsUrl, this.retryAfter});

  @override
  String toString() => 'OpiCalcException($status, $code): $message';
}

/// An asynchronous client for the OpiCalc API.
///
/// Supply a client to share connection management with your application.
/// The caller owns any supplied client.
class OpiCalc {
  static final Uri _base = Uri.parse('https://www.opicalc.com/api/v1/');
  final String _apiKey;
  final http.Client _client;
  final bool _ownsClient;
  final Duration timeout;

  OpiCalc(String apiKey,
      {http.Client? client, this.timeout = const Duration(seconds: 30)})
      : _apiKey = apiKey,
        _client = client ?? http.Client(),
        _ownsClient = client == null {
    if (apiKey.trim().isEmpty) {
      throw ArgumentError('An OpiCalc API key is required.');
    }
  }

  Future<Map<String, dynamic>> _request(String path,
      {Map<String, String>? query,
      Map<String, dynamic>? body,
      bool authenticated = true}) async {
    final uri = _base.resolve(path).replace(queryParameters: query);
    final request = http.Request(body == null ? 'GET' : 'POST', uri)
      ..followRedirects = false
      ..headers['Accept'] = 'application/json';
    if (authenticated) request.headers['Authorization'] = 'Bearer $_apiKey';
    if (body != null) {
      request.headers['Content-Type'] = 'application/json';
      request.body = jsonEncode(body);
    }
    final streamed = await _client.send(request).timeout(timeout);
    final response = await http.Response.fromStream(streamed).timeout(timeout);
    dynamic parsed;
    try {
      parsed = jsonDecode(response.body);
    } on FormatException {
      parsed = null;
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      final error = parsed is Map ? parsed['error'] : null;
      final details = error is Map ? error : const {};
      throw OpiCalcException(
          response.statusCode,
          details['code']?.toString() ?? 'http_error',
          details['message']?.toString() ?? 'OpiCalc returned an HTTP error.',
          requestId: details['request_id']?.toString() ??
              response.headers['x-request-id'],
          docsUrl: details['docs_url']?.toString(),
          retryAfter: response.headers['retry-after']);
    }
    if (parsed is! Map<String, dynamic>) {
      throw OpiCalcException(
          response.statusCode, 'invalid_response', 'Expected a JSON object.');
    }
    return parsed;
  }

  Future<Map<String, dynamic>> health() =>
      _request('health', authenticated: false);

  Future<Map<String, dynamic>> searchDrugs(String query, {int limit = 10}) =>
      _request('drugs/search', query: {'q': query, 'limit': '$limit'});

  Future<Map<String, dynamic>> getDrug(String slug,
      {List<String> fields = const []}) {
    if (!RegExp(r'^[a-zA-Z0-9_-]+$').hasMatch(slug)) {
      throw ArgumentError('Provide a drug slug without path characters.');
    }
    return _request('drugs/$slug',
        query: fields.isEmpty ? null : {'fields': fields.join(',')});
  }

  Future<Map<String, dynamic>> checkInteraction(String first, String second) =>
      _request('drugs/interactions', query: {'drug1': first, 'drug2': second});

  Future<Map<String, dynamic>> compareDrugs(String first, String second) =>
      _request('drugs/compare', query: {'drug1': first, 'drug2': second});

  Future<Map<String, dynamic>> searchCalculators(String query,
          {int limit = 25}) =>
      _request('calculators', query: {'q': query, 'limit': '$limit'});

  Future<Map<String, dynamic>> compute(
          String calculator, Map<String, dynamic> inputs) =>
      _request('calculators/compute',
          body: {'calculator': calculator, 'inputs': inputs});

  Future<Map<String, dynamic>> searchGuidelines(String query,
          {String? country, int limit = 20}) =>
      _request('guidelines', query: {
        'q': query,
        'limit': '$limit',
        if (country != null) 'country': country
      });

  /// Closes the internally created HTTP client, if any.
  void close() {
    if (_ownsClient) _client.close();
  }
}
