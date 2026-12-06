import 'dart:io';
import 'package:csv/csv.dart';
import 'package:path_provider/path_provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:share_plus/share_plus.dart';
import '../models/lip_sync_session.dart';

class StorageService {
  static const _darkKey = 'pref_dark_mode';
  static const _fpsKey = 'pref_default_fps';

  Future<Directory> _sessionsDir() async {
    final docs = await getApplicationDocumentsDirectory();
    final dir = Directory('${docs.path}/lip_sync_sessions');
    if (!await dir.exists()) {
      await dir.create(recursive: true);
    }
    return dir;
  }

  Future<void> saveSession(LipSyncSession session) async {
    final dir = await _sessionsDir();
    final file = File('${dir.path}/${session.id}.json');
    await file.writeAsString(session.toJsonString());
  }

  Future<List<LipSyncSession>> loadSessions() async {
    final dir = await _sessionsDir();
    final files =
        dir.listSync().whereType<File>().where((f) => f.path.endsWith('.json'));
    final sessions = <LipSyncSession>[];
    for (final file in files) {
      try {
        final content = await file.readAsString();
        sessions.add(LipSyncSession.fromJsonString(content));
      } catch (_) {}
    }
    sessions.sort((a, b) => b.createdAt.compareTo(a.createdAt));
    return sessions;
  }

  Future<void> exportAndShareCsv(LipSyncSession session) async {
    final rows = <List<dynamic>>[
      ['Frame', 'Time (s)', 'Preston Blair Shape', 'Rhubarb Code', 'Note'],
      for (final k in session.keys)
        [
          k.frame,
          k.timeSec.toStringAsFixed(3),
          k.shape.label,
          k.shape.rhubarbCode,
          k.note ?? '-'
        ],
    ];
    final csvData = csv.encode(rows);
    final docs = await getApplicationDocumentsDirectory();
    final outFile = File(
        '${docs.path}/${session.name.replaceAll(' ', '_')}_${session.fps}fps.csv');
    await outFile.writeAsString(csvData);
    await SharePlus.instance.share(ShareParams(files: [XFile(outFile.path)]));
  }

  Future<bool> getDarkMode() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(_darkKey) ?? false;
  }

  Future<void> setDarkMode(bool value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_darkKey, value);
  }

  Future<int> getDefaultFps() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_fpsKey) ?? 24;
  }

  Future<void> setDefaultFps(int fps) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_fpsKey, fps);
  }
}
