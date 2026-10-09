import 'package:flutter/material.dart';

import '../../domain/entities/message.dart';
import '../../domain/entities/room.dart';
import '../../domain/entities/user.dart';

class RoomPage extends StatelessWidget {
  const RoomPage({
    super.key,
    required this.room,
    required this.host,
    required this.online,
    required this.messages,
  });

  final Room room;
  final User host;
  final List<User> online;
  final List<Message> messages;

  String _authorName(Message message) {
    if (message.authorId == host.id) {
      return host.displayName;
    }
    for (final user in online) {
      if (user.id == message.authorId) {
        return user.displayName;
      }
    }
    return 'Member';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(room.name)),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text('Online now', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final user in online)
                Chip(
                  avatar: const Icon(Icons.circle, size: 10, color: Colors.green),
                  label: Text(user.displayName),
                ),
            ],
          ),
          const SizedBox(height: 24),
          Text('Chat', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          for (final message in messages)
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(message.body),
              subtitle: Text(_authorName(message)),
            ),
        ],
      ),
    );
  }
}
