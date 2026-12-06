import 'package:flutter/material.dart';
import '../models/lip_sync_session.dart';
import 'record_analyze_screen.dart';
import 'lip_sync_player_screen.dart';

class HomeProjectsScreen extends StatelessWidget {
  final List<LipSyncSession> sessions;
  final int defaultFps;
  final Future<void> Function(LipSyncSession) onSaveSession;

  const HomeProjectsScreen({
    super.key,
    required this.sessions,
    required this.defaultFps,
    required this.onSaveSession,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Syncify'),
            Text(
              'Create natural lip movements from voice',
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.normal),
            ),
          ],
        ),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            FilledButton.icon(
              onPressed: () async {
                final created =
                    await Navigator.of(context).push<LipSyncSession>(
                  MaterialPageRoute(
                    builder: (_) => RecordAnalyzeScreen(defaultFps: defaultFps),
                  ),
                );
                if (created != null) {
                  await onSaveSession(created);
                }
              },
              icon: const Icon(Icons.add),
              label: const Text('New Session (Record or Import)'),
            ),
            const SizedBox(height: 16),
            Text(
              'My Saved Sessions (${sessions.length})',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            Expanded(
              child: sessions.isEmpty
                  ? const Center(
                      child: Text(
                          'No saved sessions yet. Tap "New Session" above to start.'),
                    )
                  : ListView.separated(
                      itemCount: sessions.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 8),
                      itemBuilder: (context, index) {
                        final session = sessions[index];
                        return Card(
                          child: ListTile(
                            leading: CircleAvatar(
                              child: Text('${session.fps}f'),
                            ),
                            title: Text(session.name),
                            subtitle: Text(
                              '${session.durationSec.toStringAsFixed(1)}s · ${session.fps} fps · ${session.keys.length} keys · ${session.method}',
                            ),
                            trailing: const Icon(Icons.chevron_right),
                            onTap: () {
                              Navigator.of(context).push(
                                MaterialPageRoute(
                                  builder: (_) => LipSyncPlayerScreen(
                                    session: session,
                                    onUpdateSession: onSaveSession,
                                  ),
                                ),
                              );
                            },
                          ),
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
