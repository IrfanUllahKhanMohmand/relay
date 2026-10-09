import 'package:flutter_test/flutter_test.dart';
import 'package:relay/main.dart';
import 'package:relay/presentation/pages/room_page.dart';

void main() {
  testWidgets('lists rooms and opens a chat', (tester) async {
    await tester.pumpWidget(const RelayApp());

    expect(find.text('Relay'), findsOneWidget);
    expect(find.text('Lobby'), findsOneWidget);
    expect(find.text('Study group'), findsOneWidget);

    await tester.tap(find.text('Lobby'));
    await tester.pumpAndSettle();

    expect(find.byType(RoomPage), findsOneWidget);
    expect(find.text('Online now'), findsOneWidget);
    expect(find.text('Maya'), findsWidgets);
    expect(find.text('Anyone around for a quick sync?'), findsOneWidget);
  });
}
