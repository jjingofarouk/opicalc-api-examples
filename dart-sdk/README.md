# OpiCalc Dart SDK

An asynchronous Dart and Flutter client for the [OpiCalc API](https://www.opicalc.com/developers). It supports drug search and reference retrieval, interaction lookup, comparisons, calculator search and computation, and guideline search. Access depends on your API plan.

## Install

The pub.dev release requires publisher authorization. Until it is published, use the source package from this repository.

```sh
dart pub add opicalc
```

For Flutter, use `flutter pub add opicalc`. Create a key at https://www.opicalc.com/developers. Keep production keys on your server and call OpiCalc from your backend. Do not embed a secret key in a mobile or browser application.

## Example

```dart
import 'dart:io';
import 'package:opicalc/opicalc.dart';

Future<void> main() async {
  final api = OpiCalc(Platform.environment['OPICALC_API_KEY']!);
  try {
    final drugs = await api.searchDrugs('amoxicillin');
    final interaction = await api.checkInteraction('warfarin', 'aspirin');
    print(drugs['count']);
    print(interaction['has_interaction']);
  } on OpiCalcException catch (error) {
    print('${error.status} ${error.code} ${error.requestId}');
  } finally {
    api.close();
  }
}
```

Use `compute(id, inputs)` with the input schema returned by the calculator definition in the [API reference](https://www.opicalc.com/developers/docs). Reference results require independent clinical review. An absent interaction match does not establish safety. Do not send patient identifiers.

## Development

Run `dart pub get`, `dart analyze`, and `dart run test/smoke.dart`. The smoke tests use a mock HTTP client and do not make live API calls.

Support is available at hello@opicalc.com. See https://www.opicalc.com/developers/data-handling for API data handling.
