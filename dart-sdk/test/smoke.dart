import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:opicalc/opicalc.dart';

void check(bool condition, String message) {
  if (!condition) throw StateError(message);
}

Future<void> main() async {
  var calls = 0;
  final mock = MockClient((request) async {
    calls++;
    if (request.url.path.endsWith('/health')) {
      check(!request.headers.containsKey('Authorization'),
          'Health should be public');
      return http.Response('{"status":"ok"}', 200);
    }
    check(request.headers['Authorization'] == 'Bearer test-key',
        'Missing authorization');
    check(!request.followRedirects, 'Redirects must be disabled');
    if (request.url.path.endsWith('/compute')) {
      check(request.method == 'POST', 'Compute should use POST');
      check(jsonDecode(request.body)['calculator'] == 'example',
          'Incorrect compute body');
      return http.Response('{"result":{"value":1}}', 200);
    }
    if (request.url.queryParameters['q'] == 'error') {
      return http.Response(
          '{"error":{"code":"rate_limited","message":"Slow down","request_id":"req-1"}}',
          429,
          headers: {'retry-after': '10'});
    }
    check(request.url.path.endsWith('/drugs/search'), 'Unexpected route');
    check(request.url.queryParameters['q'] == 'amoxicillin', 'Incorrect query');
    return http.Response('{"data":[]}', 200);
  });
  final api = OpiCalc('test-key', client: mock);
  check((await api.health())['status'] == 'ok', 'Health response');
  check((await api.searchDrugs('amoxicillin'))['data'] is List,
      'Search response');
  check(
      (await api.compute('example', {}))['result'] is Map, 'Compute response');
  try {
    await api.searchDrugs('error');
    throw StateError('Expected API error');
  } on OpiCalcException catch (e) {
    check(
        e.status == 429 &&
            e.code == 'rate_limited' &&
            e.requestId == 'req-1' &&
            e.retryAfter == '10',
        'Error metadata');
  }
  check(calls == 4, 'Unexpected request count');
  api.close();
  mock.close();
  print('Dart SDK smoke tests passed');
}
