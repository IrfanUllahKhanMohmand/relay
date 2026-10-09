import 'package:flutter/material.dart';

import '../../domain/entities/message.dart';
import '../../domain/entities/room.dart';
import '../../domain/entities/user.dart';
import 'room_page.dart';

class HomePage extends StatelessWidget {
  const HomePage({
    super.key,
    this.rooms,
    this.users,
    this.messagesByRoom,
  });

  final List<Room>? rooms;
  final List<User>? users;
  final Map<String, List<Message>>? messagesByRoom;

  static final _maya = User(
    id: 'user-maya',
    displayName: 'Maya',
    createdAt: DateTime.utc(2026, 9, 4),
  );

  static final _hassan = User(
    id: 'user-hassan',
    displayName: 'Hassan',
    createdAt: DateTime.utc(2026, 9, 4),
  );

  static final _defaultRooms = <Room>[
    Room(
      id: 'room-lobby',
      name: 'Lobby',
      hostId: _maya.id,
      createdAt: DateTime.utc(2026, 9, 4),
    ),
    Room(
      id: 'room-study',
      name: 'Study group',
      hostId: _hassan.id,
      createdAt: DateTime.utc(2026, 9, 22),
    ),
  ];

  static final _defaultMessages = <String, List<Message>>{
    'room-lobby': [
      Message(
        id: 'msg-1',
        roomId: 'room-lobby',
        authorId: _maya.id,
        body: 'Anyone around for a quick sync?',
        createdAt: DateTime.utc(2026, 10, 9, 10),
      ),
      Message(
        id: 'msg-2',
        roomId: 'room-lobby',
        authorId: _hassan.id,
        body: 'Here — joining now.',
        createdAt: DateTime.utc(2026, 10, 9, 10, 1),
      ),
    ],
    'room-study': [
      Message(
        id: 'msg-3',
        roomId: 'room-study',
        authorId: _hassan.id,
        body: 'Bring your notes for chapter 4.',
        createdAt: DateTime.utc(2026, 10, 9, 9),
      ),
    ],
  };

  User _hostFor(Room room, List<User> people) {
    return people.firstWhere(
      (user) => user.id == room.hostId,
      orElse: () => people.first,
    );
  }

  @override
  Widget build(BuildContext context) {
    final people = users ?? [_maya, _hassan];
    final roomList = rooms ?? _defaultRooms;
    final messages = messagesByRoom ?? _defaultMessages;

    return Scaffold(
      appBar: AppBar(title: const Text('Relay')),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text(
            'Live rooms',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 8),
          const Text(
            'Join a room, chat, and see who is in there with you.',
          ),
          const SizedBox(height: 24),
          for (final room in roomList)
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(room.name),
              subtitle: Text('Host: ${_hostFor(room, people).displayName}'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () {
                Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (context) => RoomPage(
                      room: room,
                      host: _hostFor(room, people),
                      online: people,
                      messages: messages[room.id] ?? const [],
                    ),
                  ),
                );
              },
            ),
        ],
      ),
    );
  }
}
