import 'package:flutter_test/flutter_test.dart';
import 'package:gym360_client_app/main.dart';

void main() {
  testWidgets('Gym360 App smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const Gym360ClientApp());
    expect(find.byType(Gym360ClientApp), findsOneWidget);
  });
}
