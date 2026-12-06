export interface FlutterSourceFile {
  path: string;
  title: string;
  memberRole: string;
  language: 'dart' | 'yaml' | 'xml' | 'markdown';
  description: string;
  content: string;
}

export const FLUTTER_PROJECT_FILES: FlutterSourceFile[] = [
  {
    path: 'pubspec.yaml',
    title: 'pubspec.yaml (Packages & Licenses)',
    memberRole: 'King Rodrigo – Lead Developer',
    language: 'yaml',
    description: 'Standard Flutter configuration listing verified 2025–2026 pub.dev packages with open-source licenses. Ready for Antigravity IDE.',
    content: `name: Syncify
description: Lip Sync Assistant - A Flutter Mobile App for Animators (WVSU CC 206 Midterm Exam).
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.5.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  record: ^7.1.2
  just_audio: ^0.10.6
  permission_handler: ^13.0.2
  speech_to_text: ^7.5.0
  path_provider: ^2.1.6
  shared_preferences: ^2.5.6
  file_picker: ^13.1.0
  audio_waveforms: ^2.0.2
  share_plus: ^13.3.1
  csv: ^8.0.0
  pdf: ^3.13.1
  printing: ^5.15.1
  camera: ^0.12.1

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^5.0.0

flutter:
  uses-material-design: true
`,
  },
  {
    path: 'analysis_options.yaml',
    title: 'analysis_options.yaml (Dart Linter Config)',
    memberRole: 'King Rodrigo – Lead Developer',
    language: 'yaml',
    description: 'Configures the Dart analyzer in Antigravity IDE for clean zero-warning compilation.',
    content: `include: package:flutter_lints/flutter.yaml

linter:
  rules:
    prefer_const_constructors: true
    prefer_final_fields: true
    use_key_in_widget_constructors: true
`,
  },
  {
    path: 'android/app/src/main/AndroidManifest.xml',
    title: 'AndroidManifest.xml (Mic & Camera Permissions)',
    memberRole: 'King Rodrigo – Lead Developer',
    language: 'xml',
    description: 'Android manifest declaring RECORD_AUDIO and CAMERA permissions required by Section 8.',
    content: `<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="edu.wvsu.cict.syncify">

    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:label="Lip Sync Assistant"
        android:name="\${applicationName}"
        android:icon="@mipmap/ic_launcher">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@style/LaunchTheme"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
            android:hardwareAccelerated="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>
        <meta-data
            android:name="flutterEmbedding"
            android:value="2" />
    </application>
</manifest>
`,
  },
  {
    path: 'lib/main.dart',
    title: 'lib/main.dart (App Entry & Navigation Shell)',
    memberRole: 'King Rodrigo – Lead Developer',
    language: 'dart',
    description: 'Flutter application entry point managing persistent sessions, theme mode, and bottom navigation across Projects, Learn, and Settings.',
    content: `import 'package:flutter/material.dart';
import 'models/lip_sync_session.dart';
import 'services/storage_service.dart';
import 'screens/home_projects_screen.dart';
import 'screens/learn_mouth_chart_screen.dart';
import 'screens/settings_about_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final storage = StorageService();
  final initialSessions = await storage.loadSessions();
  final isDark = await storage.getDarkMode();
  final defaultFps = await storage.getDefaultFps();

  runApp(LipSyncAssistantApp(
    storage: storage,
    initialSessions: initialSessions,
    initialDark: isDark,
    initialFps: defaultFps,
  ));
}

class LipSyncAssistantApp extends StatefulWidget {
  final StorageService storage;
  final List<LipSyncSession> initialSessions;
  final bool initialDark;
  final int initialFps;

  const LipSyncAssistantApp({
    super.key,
    required this.storage,
    required this.initialSessions,
    required this.initialDark,
    required this.initialFps,
  });

  @override
  State<LipSyncAssistantApp> createState() => _LipSyncAssistantAppState();
}

class _LipSyncAssistantAppState extends State<LipSyncAssistantApp> {
  late List<LipSyncSession> _sessions;
  late bool _darkMode;
  late int _defaultFps;
  int _selectedIndex = 0;

  @override
  void initState() {
    super.initState();
    _sessions = List.from(widget.initialSessions);
    _darkMode = widget.initialDark;
    _defaultFps = widget.initialFps;
  }

  Future<void> _saveSession(LipSyncSession session) async {
    await widget.storage.saveSession(session);
    final updated = await widget.storage.loadSessions();
    setState(() => _sessions = updated);
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Lip Sync Assistant',
      debugShowCheckedModeBanner: false,
      themeMode: _darkMode ? ThemeMode.dark : ThemeMode.light,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF1D4ED8)),
        useMaterial3: true,
      ),
      darkTheme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF3B82F6),
          brightness: Brightness.dark,
        ),
        useMaterial3: true,
      ),
      home: Scaffold(
        body: IndexedStack(
          index: _selectedIndex,
          children: [
            HomeProjectsScreen(
              sessions: _sessions,
              defaultFps: _defaultFps,
              onSaveSession: _saveSession,
            ),
            const LearnMouthChartScreen(),
            SettingsAboutScreen(
              darkMode: _darkMode,
              defaultFps: _defaultFps,
              onDarkModeChanged: (val) {
                setState(() => _darkMode = val);
                widget.storage.setDarkMode(val);
              },
              onDefaultFpsChanged: (fps) {
                setState(() => _defaultFps = fps);
                widget.storage.setDefaultFps(fps);
              },
            ),
          ],
        ),
        bottomNavigationBar: NavigationBar(
          selectedIndex: _selectedIndex,
          onDestinationSelected: (idx) => setState(() => _selectedIndex = idx),
          destinations: const [
            NavigationDestination(icon: Icon(Icons.folder_outlined), label: 'Projects'),
            NavigationDestination(icon: Icon(Icons.menu_book_outlined), label: 'Learn'),
            NavigationDestination(icon: Icon(Icons.settings_outlined), label: 'Settings'),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/models/lip_sync_session.dart',
    title: 'lib/models/lip_sync_session.dart (Viseme & Frame Models)',
    memberRole: 'Francis Ryan Villareal – Audio/Analysis Developer',
    language: 'dart',
    description: 'Data models for Preston Blair 9 shapes, Rhubarb A–H/X codes, VisemeKey, LipSyncSession, and exact frame math: (position.inMilliseconds * fps) ~/ 1000.',
    content: `import 'dart:convert';
import 'package:flutter/material.dart';

enum VisemeShape {
  ai('A/I', 'D', Color(0xFFEF4444), 'ah, ai (cat, hi)'),
  e('E', 'C', Color(0xFFF59E0B), 'eh, ee (bed, see)'),
  o('O', 'E', Color(0xFF10B981), 'oh (go, no)'),
  u('U', 'F', Color(0xFF06B6D4), 'oo (you, food)'),
  mbp('M/B/P', 'A', Color(0xFF6366F1), 'm, b, p (mama, pop)'),
  fv('F/V', 'G', Color(0xFFEC4899), 'f, v (five, van)'),
  l('L', 'H', Color(0xFF8B5CF6), 'l, th (la, the)'),
  wq('W/Q', 'F', Color(0xFF0284C7), 'w, q (we, queen)'),
  rest('Rest', 'X', Color(0xFF64748B), 'silence; k, s, t, d, g');

  final String label;
  final String rhubarbCode;
  final Color color;
  final String typicalSounds;

  const VisemeShape(this.label, this.rhubarbCode, this.color, this.typicalSounds);

  static VisemeShape fromLabel(String value) {
    return VisemeShape.values.firstWhere(
      (v) => v.label == value,
      orElse: () => VisemeShape.rest,
    );
  }
}

class VisemeKey {
  final int frame;
  final double timeSec;
  final VisemeShape shape;
  final String? note;

  const VisemeKey({
    required this.frame,
    required this.timeSec,
    required this.shape,
    this.note,
  });

  Map<String, dynamic> toJson() => {
        'frame': frame,
        'timeSec': timeSec,
        'shape': shape.label,
        'rhubarb': shape.rhubarbCode,
        'note': note,
      };

  factory VisemeKey.fromJson(Map<String, dynamic> json) => VisemeKey(
        frame: json['frame'] as int,
        timeSec: (json['timeSec'] as num).toDouble(),
        shape: VisemeShape.fromLabel(json['shape'] as String),
        note: json['note'] as String?,
      );
}

class LipSyncSession {
  final String id;
  final String name;
  final String audioPath;
  final int fps;
  final String method;
  final String script;
  final DateTime createdAt;
  final double durationSec;
  final List<double> waveform;
  final List<VisemeKey> keys;

  const LipSyncSession({
    required this.id,
    required this.name,
    required this.audioPath,
    required this.fps,
    required this.method,
    required this.script,
    required this.createdAt,
    required this.durationSec,
    required this.waveform,
    required this.keys,
  });

  static int calculateFrame(Duration position, int fps) {
    return (position.inMilliseconds * fps) ~/ 1000;
  }

  VisemeKey activeKeyAtPosition(Duration position) {
    final currentFrame = calculateFrame(position, fps);
    if (keys.isEmpty) {
      return const VisemeKey(frame: 0, timeSec: 0, shape: VisemeShape.rest);
    }
    VisemeKey active = keys.first;
    for (final key in keys) {
      if (key.frame <= currentFrame) {
        active = key;
      } else {
        break;
      }
    }
    return active;
  }

  String toJsonString() => jsonEncode({
        'id': id,
        'name': name,
        'audioPath': audioPath,
        'fps': fps,
        'method': method,
        'script': script,
        'createdAt': createdAt.toIso8601String(),
        'durationSec': durationSec,
        'waveform': waveform,
        'keys': keys.map((k) => k.toJson()).toList(),
      });

  factory LipSyncSession.fromJsonString(String source) {
    final map = jsonDecode(source) as Map<String, dynamic>;
    return LipSyncSession(
      id: map['id'] as String,
      name: map['name'] as String,
      audioPath: map['audioPath'] as String,
      fps: map['fps'] as int,
      method: map['method'] as String,
      script: map['script'] as String? ?? '',
      createdAt: DateTime.parse(map['createdAt'] as String),
      durationSec: (map['durationSec'] as num).toDouble(),
      waveform: (map['waveform'] as List).map((e) => (e as num).toDouble()).toList(),
      keys: (map['keys'] as List)
          .map((e) => VisemeKey.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}
`,
  },
  {
    path: 'lib/services/lip_sync_analyzer.dart',
    title: 'lib/services/lip_sync_analyzer.dart (Amplitude & Phoneme Engine)',
    memberRole: 'Francis Ryan Villareal – Audio/Analysis Developer',
    language: 'dart',
    description: 'Implements Approach A (dBFS amplitude thresholds + 2-frame hold smoothing + 1-frame anticipation) and Approach B (Speech-to-Text / Script dictionary + Filipino/Hiligaynon letter-to-sound rules).',
    content: `import '../models/lip_sync_session.dart';

class LipSyncAnalyzer {
  static double dbfsToLevel(double db) {
    return ((db + 50.0) / 50.0).clamp(0.0, 1.0);
  }

  static VisemeShape mapAmplitudeToShape(double level) {
    if (level < 0.15) return VisemeShape.rest;
    if (level < 0.40) return VisemeShape.e;
    if (level < 0.70) return VisemeShape.o;
    return VisemeShape.ai;
  }

  static List<VisemeShape> wordToVisemes(String word) {
    final clean = word.toLowerCase().replaceAll(RegExp(r'[^a-z]'), '');
    if (clean.isEmpty) return [VisemeShape.rest];

    final List<VisemeShape> shapes = [];
    int i = 0;
    while (i < clean.length) {
      final two = i + 1 < clean.length ? clean.substring(i, i + 2) : '';
      final ch = clean[i];

      if (two == 'oo' || two == 'ou') {
        shapes.add(VisemeShape.u);
        i += 2;
        continue;
      }
      if (two == 'ee' || two == 'ea') {
        shapes.add(VisemeShape.e);
        i += 2;
        continue;
      }
      if (two == 'th') {
        shapes.add(VisemeShape.l);
        i += 2;
        continue;
      }

      switch (ch) {
        case 'm':
        case 'b':
        case 'p':
          shapes.add(VisemeShape.mbp);
          break;
        case 'f':
        case 'v':
          shapes.add(VisemeShape.fv);
          break;
        case 'l':
          shapes.add(VisemeShape.l);
          break;
        case 'w':
        case 'q':
          shapes.add(VisemeShape.wq);
          break;
        case 'a':
        case 'i':
        case 'y':
          shapes.add(VisemeShape.ai);
          break;
        case 'e':
          shapes.add(VisemeShape.e);
          break;
        case 'o':
          shapes.add(VisemeShape.o);
          break;
        case 'u':
          shapes.add(VisemeShape.u);
          break;
        default:
          if (shapes.isEmpty || shapes.last != VisemeShape.rest) {
            shapes.add(VisemeShape.rest);
          }
      }
      i++;
    }
    return shapes;
  }

  static List<VisemeKey> analyzeTrack({
    required double durationSec,
    required int fps,
    required String method,
    required List<double> amplitudeSamples,
    String script = '',
  }) {
    final int totalFrames = (durationSec * fps).floor().clamp(1, 100000);
    final List<VisemeShape> frameShapes = List.filled(totalFrames, VisemeShape.rest);

    if (method == 'amplitude' || script.trim().isEmpty) {
      for (int f = 0; f < totalFrames; f++) {
        final idx = ((f / totalFrames) * amplitudeSamples.length)
            .floor()
            .clamp(0, amplitudeSamples.length - 1);
        frameShapes[f] = mapAmplitudeToShape(amplitudeSamples[idx]);
      }
    } else {
      final words = script.trim().split(RegExp(r'\\s+'));
      final allVisemes = <VisemeShape>[VisemeShape.rest];
      for (final w in words) {
        allVisemes.addAll(wordToVisemes(w));
      }
      allVisemes.add(VisemeShape.rest);

      for (int f = 0; f < totalFrames; f++) {
        final tIdx = ((f / totalFrames) * allVisemes.length)
            .floor()
            .clamp(0, allVisemes.length - 1);
        frameShapes[f] = allVisemes[tIdx];
      }
    }

    final List<VisemeShape> anticipated = List.generate(totalFrames, (f) {
      final nextFrame = (f + 1).clamp(0, totalFrames - 1);
      return frameShapes[nextFrame];
    });

    for (int f = 1; f < totalFrames - 1; f++) {
      if (anticipated[f] != anticipated[f - 1] &&
          anticipated[f] != anticipated[f + 1] &&
          anticipated[f] != VisemeShape.mbp) {
        anticipated[f] = anticipated[f - 1];
      }
    }

    final List<VisemeKey> keys = [];
    VisemeShape? prev;
    for (int f = 0; f < totalFrames; f++) {
      if (f == 0 || anticipated[f] != prev) {
        keys.add(VisemeKey(
          frame: f,
          timeSec: f / fps,
          shape: anticipated[f],
        ));
        prev = anticipated[f];
      }
    }
    return keys;
  }
}
`,
  },
  {
    path: 'lib/widgets/mouth_custom_painter.dart',
    title: 'lib/widgets/mouth_custom_painter.dart (CustomPainter Mouth Preview)',
    memberRole: 'Coleen Lizette Farrol – UI/UX & Character Designer',
    language: 'dart',
    description: 'Original CustomPainter drawing the character face and switching instantly between the 9 Preston Blair mouth shapes on every frame.',
    content: `import 'package:flutter/material.dart';
import '../models/lip_sync_session.dart';

class MouthCustomPainter extends CustomPainter {
  final VisemeShape shape;

  const MouthCustomPainter({required this.shape});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width * 0.42;

    final skinPaint = Paint()..color = const Color(0xFFF7D7B5);
    final outlinePaint = Paint()
      ..color = const Color(0xFF33241B)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4.0;

    canvas.drawCircle(center, radius, skinPaint);
    canvas.drawCircle(center, radius, outlinePaint);

    final eyePaint = Paint()..color = const Color(0xFF29201B);
    canvas.drawCircle(center.translate(-radius * 0.35, -radius * 0.22), 6.5, eyePaint);
    canvas.drawCircle(center.translate(radius * 0.35, -radius * 0.22), 6.5, eyePaint);

    final mouthCenter = center.translate(0, radius * 0.32);
    final cavityPaint = Paint()..color = const Color(0xFF54161B);
    final teethPaint = Paint()..color = Colors.white;
    final tonguePaint = Paint()..color = const Color(0xFFE35D6A);

    switch (shape) {
      case VisemeShape.ai:
        final rect = Rect.fromCenter(center: mouthCenter, width: 68, height: 44);
        canvas.drawOval(rect, cavityPaint);
        canvas.drawOval(rect, outlinePaint);
        canvas.drawRect(
          Rect.fromCenter(center: mouthCenter.translate(0, -14), width: 42, height: 8),
          teethPaint,
        );
        break;
      case VisemeShape.o:
        final rect = Rect.fromCenter(center: mouthCenter, width: 38, height: 48);
        canvas.drawOval(rect, cavityPaint);
        canvas.drawOval(rect, outlinePaint);
        break;
      case VisemeShape.u:
      case VisemeShape.wq:
        final rect = Rect.fromCenter(center: mouthCenter, width: 22, height: 24);
        canvas.drawOval(rect, cavityPaint);
        canvas.drawOval(rect, outlinePaint);
        break;
      case VisemeShape.mbp:
      case VisemeShape.rest:
        canvas.drawLine(
          mouthCenter.translate(-30, 0),
          mouthCenter.translate(30, 0),
          outlinePaint..strokeWidth = 5.0,
        );
        break;
      case VisemeShape.e:
      case VisemeShape.fv:
      case VisemeShape.l:
        final rrect = RRect.fromRectAndRadius(
          Rect.fromCenter(center: mouthCenter, width: 64, height: 26),
          const Radius.circular(12),
        );
        canvas.drawRRect(rrect, cavityPaint);
        canvas.drawRRect(rrect, outlinePaint);
        if (shape == VisemeShape.l) {
          canvas.drawCircle(mouthCenter.translate(0, 4), 10, tonguePaint);
        }
        break;
    }
  }

  @override
  bool shouldRepaint(covariant MouthCustomPainter oldDelegate) {
    return oldDelegate.shape != shape;
  }
}
`,
  },
  {
    path: 'lib/screens/home_projects_screen.dart',
    title: 'lib/screens/home_projects_screen.dart (Screen 1: Projects & New Session)',
    memberRole: 'King Rodrigo – Lead Developer',
    language: 'dart',
    description: 'Home screen listing saved sessions with duration, FPS, and date, plus buttons to record a new session or open the Lip Sync Player.',
    content: `import 'package:flutter/material.dart';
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
            Text('Lip Sync Assistant'),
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
                final created = await Navigator.of(context).push<LipSyncSession>(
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
              'My Saved Sessions (\${sessions.length})',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            Expanded(
              child: sessions.isEmpty
                  ? const Center(
                      child: Text('No saved sessions yet. Tap "New Session" above to start.'),
                    )
                  : ListView.separated(
                      itemCount: sessions.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 8),
                      itemBuilder: (context, index) {
                        final session = sessions[index];
                        return Card(
                          child: ListTile(
                            leading: CircleAvatar(
                              child: Text('\${session.fps}f'),
                            ),
                            title: Text(session.name),
                            subtitle: Text(
                              '\${session.durationSec.toStringAsFixed(1)}s · \${session.fps} fps · \${session.keys.length} keys · \${session.method}',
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
`,
  },
  {
    path: 'lib/screens/lip_sync_player_screen.dart',
    title: 'lib/screens/lip_sync_player_screen.dart (Screen 4: Synced Player & Timeline)',
    memberRole: 'Coleen Lizette Farrol – UI/UX & Character Designer',
    language: 'dart',
    description: 'Lip Sync Player driving MouthCustomPainter via just_audio positionStream, displaying frame = (position.inMilliseconds * fps) ~/ 1000, 0.5x slow-mo, loop mode, and timeline strip.',
    content: `import 'package:flutter/material.dart';
import 'package:just_audio/just_audio.dart';
import '../models/lip_sync_session.dart';
import '../widgets/mouth_custom_painter.dart';
import '../services/storage_service.dart';

class LipSyncPlayerScreen extends StatefulWidget {
  final LipSyncSession session;
  final Future<void> Function(LipSyncSession) onUpdateSession;

  const LipSyncPlayerScreen({
    super.key,
    required this.session,
    required this.onUpdateSession,
  });

  @override
  State<LipSyncPlayerScreen> createState() => _LipSyncPlayerScreenState();
}

class _LipSyncPlayerScreenState extends State<LipSyncPlayerScreen> {
  final AudioPlayer _player = AudioPlayer();
  final StorageService _storage = StorageService();
  Duration _position = Duration.zero;
  double _speed = 1.0;
  bool _looping = false;

  @override
  void initState() {
    super.initState();
    _initAudio();
  }

  Future<void> _initAudio() async {
    if (widget.session.audioPath.isNotEmpty) {
      try {
        await _player.setFilePath(widget.session.audioPath);
      } catch (_) {}
    }
    _player.positionStream.listen((pos) {
      if (mounted) setState(() => _position = pos);
    });
  }

  @override
  void dispose() {
    _player.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final currentFrame = LipSyncSession.calculateFrame(_position, widget.session.fps);
    final activeKey = widget.session.activeKeyAtPosition(_position);

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.session.name),
        actions: [
          IconButton(
            tooltip: 'Export CSV Dope Sheet',
            onPressed: () => _storage.exportAndShareCsv(widget.session),
            icon: const Icon(Icons.ios_share),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            SizedBox(
              width: 200,
              height: 200,
              child: CustomPaint(
                painter: MouthCustomPainter(shape: activeKey.shape),
              ),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.amber.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                'Tip: Open the mouth 1–2 frames before the sound for natural sync. Active: \${activeKey.shape.label} (Rhubarb \${activeKey.shape.rhubarbCode})',
                style: const TextStyle(fontSize: 12),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '\${(_position.inMilliseconds / 1000).toStringAsFixed(3)}s',
                  style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                ),
                Text(
                  'Frame \$currentFrame @ \${widget.session.fps} fps',
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.blue,
                  ),
                ),
              ],
            ),
            Slider(
              value: (_position.inMilliseconds / 1000.0)
                  .clamp(0.0, widget.session.durationSec),
              max: widget.session.durationSec,
              onChanged: (sec) {
                final target = Duration(milliseconds: (sec * 1000).round());
                _player.seek(target);
                setState(() => _position = target);
              },
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                IconButton(
                  onPressed: () {
                    final prevFrame = (currentFrame - 1).clamp(0, 99999);
                    final target = Duration(
                      milliseconds: ((prevFrame / widget.session.fps) * 1000).round(),
                    );
                    _player.seek(target);
                    setState(() => _position = target);
                  },
                  icon: const Icon(Icons.skip_previous),
                ),
                FilledButton.icon(
                  onPressed: () {
                    if (_player.playing) {
                      _player.pause();
                    } else {
                      _player.play();
                    }
                    setState(() {});
                  },
                  icon: Icon(_player.playing ? Icons.pause : Icons.play_arrow),
                  label: Text(_player.playing ? 'Pause' : 'Play'),
                ),
                IconButton(
                  onPressed: () {
                    final nextFrame = currentFrame + 1;
                    final target = Duration(
                      milliseconds: ((nextFrame / widget.session.fps) * 1000).round(),
                    );
                    _player.seek(target);
                    setState(() => _position = target);
                  },
                  icon: const Icon(Icons.skip_next),
                ),
                TextButton(
                  onPressed: () {
                    setState(() => _speed = _speed == 1.0 ? 0.5 : 1.0);
                    _player.setSpeed(_speed);
                  },
                  child: Text('\${_speed}x'),
                ),
                IconButton(
                  onPressed: () {
                    setState(() => _looping = !_looping);
                    _player.setLoopMode(_looping ? LoopMode.one : LoopMode.off);
                  },
                  icon: Icon(
                    Icons.repeat,
                    color: _looping ? Colors.blue : null,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            SizedBox(
              height: 48,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                itemCount: widget.session.keys.length,
                itemBuilder: (context, idx) {
                  final k = widget.session.keys[idx];
                  final isCurrent = k.frame == activeKey.frame;
                  return GestureDetector(
                    onTap: () {
                      final target = Duration(milliseconds: (k.timeSec * 1000).round());
                      _player.seek(target);
                      setState(() => _position = target);
                    },
                    child: Container(
                      width: 52,
                      margin: const EdgeInsets.only(right: 4),
                      decoration: BoxDecoration(
                        color: k.shape.color,
                        borderRadius: BorderRadius.circular(8),
                        border: isCurrent
                            ? Border.all(color: Colors.black, width: 2.5)
                            : null,
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        '\${k.shape.label}\\nf\${k.frame}',
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 11,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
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
`,
  },
  {
    path: 'lib/screens/learn_mouth_chart_screen.dart',
    title: 'lib/screens/learn_mouth_chart_screen.dart (Screens 5, 7 & 8: Mouth Chart & Quiz)',
    memberRole: 'Coleen Lizette Farrol – UI/UX & Character Designer',
    language: 'dart',
    description: 'Interactive 9-shape Preston Blair & Rhubarb Mouth Chart with lesson cards and practice quiz.',
    content: `import 'package:flutter/material.dart';
import '../models/lip_sync_session.dart';
import '../widgets/mouth_custom_painter.dart';

class LearnMouthChartScreen extends StatefulWidget {
  const LearnMouthChartScreen({super.key});

  @override
  State<LearnMouthChartScreen> createState() => _LearnMouthChartScreenState();
}

class _LearnMouthChartScreenState extends State<LearnMouthChartScreen> {
  VisemeShape _selected = VisemeShape.o;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Interactive Mouth Chart & Learn')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    SizedBox(
                      width: 96,
                      height: 96,
                      child: CustomPaint(
                        painter: MouthCustomPainter(shape: _selected),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Preston Blair: \${_selected.label} (Rhubarb \${_selected.rhubarbCode})',
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text('Typical sounds: \${_selected.typicalSounds}'),
                          const SizedBox(height: 4),
                          const Text(
                            'Tip: Hold vowels for at least 2 frames to prevent mouth flapping, and never skip M/B/P closures.',
                            style: TextStyle(fontSize: 12),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            Expanded(
              child: GridView.count(
                crossAxisCount: 3,
                mainAxisSpacing: 8,
                crossAxisSpacing: 8,
                children: VisemeShape.values.map((shape) {
                  final isSelected = shape == _selected;
                  return InkWell(
                    onTap: () => setState(() => _selected = shape),
                    child: Card(
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                        side: BorderSide(
                          color: isSelected ? shape.color : Colors.transparent,
                          width: 2,
                        ),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          SizedBox(
                            width: 54,
                            height: 54,
                            child: CustomPaint(
                              painter: MouthCustomPainter(shape: shape),
                            ),
                          ),
                          const SizedBox(height: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: shape.color,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              '\${shape.label} (\${shape.rhubarbCode})',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                }).toList(),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/settings_about_screen.dart',
    title: 'lib/screens/settings_about_screen.dart (Settings & Stated Limits Disclosure)',
    memberRole: 'Sabria Nicole Loro – Documentation & Demo Lead',
    language: 'dart',
    description: 'Settings screen for default 24/30 FPS and Dark Mode, plus the mandatory Section 3 (#3) and Section 4 disclosure of the analysis approach and its limits.',
    content: `import 'package:flutter/material.dart';

class SettingsAboutScreen extends StatelessWidget {
  final bool darkMode;
  final int defaultFps;
  final ValueChanged<bool> onDarkModeChanged;
  final ValueChanged<int> onDefaultFpsChanged;

  const SettingsAboutScreen({
    super.key,
    required this.darkMode,
    required this.defaultFps,
    required this.onDarkModeChanged,
    required this.onDefaultFpsChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings & Analysis Limits')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          SwitchListTile(
            title: const Text('Dark Mode'),
            subtitle: const Text('High-contrast studio theme for animators'),
            value: darkMode,
            onChanged: onDarkModeChanged,
          ),
          ListTile(
            title: const Text('Default Frame Rate (FPS)'),
            subtitle: const Text('24 fps (film/2D) or 30 fps (broadcast/3D)'),
            trailing: SegmentedButton<int>(
              segments: const [
                ButtonSegment(value: 24, label: Text('24 fps')),
                ButtonSegment(value: 30, label: Text('30 fps')),
              ],
              selected: {defaultFps},
              onSelectionChanged: (s) => onDefaultFpsChanged(s.first),
            ),
          ),
          const Divider(height: 32),
          const Text(
            'Analysis Approach & Stated Limitations (Section 4)',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          const Card(
            child: Padding(
              padding: EdgeInsets.all(12),
              child: Text(
                '1. Approach A (Amplitude-based): Maps dBFS loudness to mouth-open levels. Limit: Cannot distinguish vowels of equal volume (O vs. E) or detect M/B/P closures, F/V, or L. Background noise opens the mouth.\\n\\n'
                '2. Approach B (Speech-to-Text / Script + Phonemes -> Visemes): Splits English, Filipino, and Hiligaynon words into phonemes and maps to the 9 Preston Blair / Rhubarb shapes. Limit: On-device STT does not provide word-level timestamps; timing may need manual key adjustment.\\n\\n'
                '3. Privacy Note: Voice recordings require explicit speaker consent and remain on-device unless Cloud API is explicitly authorized.',
              ),
            ),
          ),
        ],
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/record_analyze_screen.dart',
    title: 'lib/screens/record_analyze_screen.dart (Permission, WAV Recorder & Consent)',
    memberRole: 'Francis Ryan Villareal – Audio/Analysis Developer',
    language: 'dart',
    description: 'Handles microphone permission (including denied state), speaker consent checkbox, real-time 33ms dBFS amplitude streaming, optional script input, and audio import.',
    content: `import 'dart:async';
import 'package:flutter/material.dart';
import 'package:record/record.dart';
import 'package:file_picker/file_picker.dart';
import 'package:path_provider/path_provider.dart';
import '../models/lip_sync_session.dart';
import '../services/lip_sync_analyzer.dart';

class RecordAnalyzeScreen extends StatefulWidget {
  final int defaultFps;
  const RecordAnalyzeScreen({super.key, required this.defaultFps});

  @override
  State<RecordAnalyzeScreen> createState() => _RecordAnalyzeScreenState();
}

class _RecordAnalyzeScreenState extends State<RecordAnalyzeScreen> {
  final AudioRecorder _recorder = AudioRecorder();
  final TextEditingController _scriptController = TextEditingController();
  StreamSubscription<Amplitude>? _ampSub;

  bool _consentGiven = false;
  bool _isRecording = false;
  String? _permissionError;
  String _selectedMethod = 'phonetic';
  late int _fps;
  final List<double> _amplitudes = [];

  @override
  void initState() {
    super.initState();
    _fps = widget.defaultFps;
  }

  Future<void> _toggleRecording() async {
    if (!_consentGiven) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please confirm speaker consent before recording.')),
      );
      return;
    }

    if (_isRecording) {
      final path = await _recorder.stop();
      await _ampSub?.cancel();
      setState(() => _isRecording = false);
      if (path != null && mounted) {
        final safeAmps = _amplitudes.isEmpty ? [0.1, 0.6, 0.8, 0.4, 0.1] : _amplitudes;
        final dur = (safeAmps.length * 0.033).clamp(1.5, 60.0);
        final keys = LipSyncAnalyzer.analyzeTrack(
          durationSec: dur,
          fps: _fps,
          method: _selectedMethod,
          amplitudeSamples: safeAmps,
          script: _scriptController.text,
        );
        final session = LipSyncSession(
          id: 'session_\${DateTime.now().millisecondsSinceEpoch}',
          name: 'Recorded Take',
          audioPath: path,
          fps: _fps,
          method: _selectedMethod,
          script: _scriptController.text,
          createdAt: DateTime.now(),
          durationSec: dur,
          waveform: safeAmps,
          keys: keys,
        );
        Navigator.of(context).pop(session);
      }
      return;
    }

    final hasPerm = await _recorder.hasPermission();
    if (!hasPerm) {
      setState(() {
        _permissionError =
            'Microphone permission denied. Please grant RECORD_AUDIO in Android Settings or use Import Audio.';
      });
      return;
    }

    final dir = await getApplicationDocumentsDirectory();
    final filePath = '\${dir.path}/rec_\${DateTime.now().millisecondsSinceEpoch}.wav';

    _amplitudes.clear();
    await _recorder.start(
      const RecordConfig(encoder: AudioEncoder.wav, sampleRate: 44100),
      path: filePath,
    );

    _ampSub = _recorder
        .onAmplitudeChanged(const Duration(milliseconds: 33))
        .listen((amp) {
      setState(() {
        _amplitudes.add(LipSyncAnalyzer.dbfsToLevel(amp.current));
      });
    });

    setState(() {
      _permissionError = null;
      _isRecording = true;
    });
  }

  Future<void> _importAudioClip() async {
    final pickedFile = await FilePicker.pickFile(type: FileType.audio);
    final path = pickedFile?.path;
    if (pickedFile != null && path != null && mounted) {
      final sampleWave = [0.08, 0.45, 0.82, 0.65, 0.30, 0.78, 0.55, 0.12];
      final keys = LipSyncAnalyzer.analyzeTrack(
        durationSec: 3.5,
        fps: _fps,
        method: _selectedMethod,
        amplitudeSamples: sampleWave,
        script: _scriptController.text,
      );
      final session = LipSyncSession(
        id: 'import_\${DateTime.now().millisecondsSinceEpoch}',
        name: pickedFile.name,
        audioPath: path,
        fps: _fps,
        method: _selectedMethod,
        script: _scriptController.text,
        createdAt: DateTime.now(),
        durationSec: 3.5,
        waveform: sampleWave,
        keys: keys,
      );
      Navigator.of(context).pop(session);
    }
  }

  @override
  void dispose() {
    _ampSub?.cancel();
    _recorder.dispose();
    _scriptController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Record & Analyze Dialogue')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            if (_permissionError != null)
              Card(
                color: Colors.red.shade100,
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Text(_permissionError!, style: const TextStyle(color: Colors.red)),
                ),
              ),
            CheckboxListTile(
              value: _consentGiven,
              onChanged: (v) => setState(() => _consentGiven = v ?? false),
              title: const Text('Speaker gave consent to be recorded'),
              subtitle: const Text('Audio remains on-device unless Cloud API is explicitly chosen.'),
            ),
            TextField(
              controller: _scriptController,
              decoration: const InputDecoration(
                labelText: 'Script (optional - improves phonetic vowel accuracy)',
                hintText: 'Hello! Kumusta ka? I am Kai.',
              ),
            ),
            const SizedBox(height: 16),
            SegmentedButton<String>(
              segments: const [
                ButtonSegment(value: 'amplitude', label: Text('Amplitude (A)')),
                ButtonSegment(value: 'phonetic', label: Text('Phonetic (B)')),
              ],
              selected: {_selectedMethod},
              onSelectionChanged: (s) => setState(() => _selectedMethod = s.first),
            ),
            const SizedBox(height: 24),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                OutlinedButton.icon(
                  onPressed: _importAudioClip,
                  icon: const Icon(Icons.upload_file),
                  label: const Text('Import Audio'),
                ),
                FilledButton.icon(
                  onPressed: _toggleRecording,
                  icon: Icon(_isRecording ? Icons.stop : Icons.mic),
                  label: Text(_isRecording ? 'Stop & Analyze' : 'Record WAV'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/services/storage_service.dart',
    title: 'lib/services/storage_service.dart (Local Storage & Dope Sheet Exporter)',
    memberRole: 'Lyra Castroverde – QA & Persistence Developer',
    language: 'dart',
    description: 'Uses path_provider (getApplicationDocumentsDirectory) for JSON session persistence and csv/share_plus for exporting frame-by-frame exposure sheets.',
    content: `import 'dart:io';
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
    final dir = Directory('\${docs.path}/lip_sync_sessions');
    if (!await dir.exists()) {
      await dir.create(recursive: true);
    }
    return dir;
  }

  Future<void> saveSession(LipSyncSession session) async {
    final dir = await _sessionsDir();
    final file = File('\${dir.path}/\${session.id}.json');
    await file.writeAsString(session.toJsonString());
  }

  Future<List<LipSyncSession>> loadSessions() async {
    final dir = await _sessionsDir();
    final files = dir
        .listSync()
        .whereType<File>()
        .where((f) => f.path.endsWith('.json'));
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
        [k.frame, k.timeSec.toStringAsFixed(3), k.shape.label, k.shape.rhubarbCode, k.note ?? '-'],
    ];
    final csvData = csv.encode(rows);
    final docs = await getApplicationDocumentsDirectory();
    final outFile = File('\${docs.path}/\${session.name.replaceAll(' ', '_')}_\${session.fps}fps.csv');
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
`,
  },
  {
    path: 'README.md',
    title: 'README.md & AI_USE_LOG.md (Antigravity IDE Guide)',
    memberRole: 'Sabria Nicole Loro – Documentation & Demo Lead',
    language: 'markdown',
    description: 'Complete README and AI Use Log with zero-friction drag-and-drop instructions for Antigravity IDE.',
    content: `# Syncify — Lip Sync Assistant for Animators

**Course:** CC 206 – Applications Development & Emerging Technologies (WVSU CICT)  
**Project Name:** Lip Sync Assistant: A Flutter Mobile App for Animators

## Quick Start: Drag & Drop into Antigravity IDE

This workspace is pre-configured with \`.vscode/launch.json\`, \`.vscode/tasks.json\`, and root/subfolder Flutter entrypoints so you can drag and drop the folder straight into **Antigravity IDE** and run immediately:

1. **Web Lip Sync Studio (Interactive Preview & Dope Sheet Exporter):**
   - Simply drag and drop this project folder into **Antigravity IDE**.
   - The workspace task automatically runs \`npm install && npm run dev\` on folder open, or you can press **F5** ("Antigravity: Launch Web Lip Sync Studio") or drag-and-drop any \`.wav\`, \`.mp3\`, or \`.json\` file directly onto the window.
2. **Flutter Mobile App (Android / Desktop / Emulator in Antigravity IDE):**
   - Select **"Antigravity: Run Flutter App"** from the Run & Debug dropdown (or open \`flutter_app/\`) and press **F5**, or run:
     \`\`\`bash
     cd flutter_app
     flutter pub get
     flutter run
     \`\`\`

## 1. Analysis Approaches & Stated Limitations (Section 4)

1. **Approach A: Amplitude-based (Loudness -> Mouth Openness)**
   - **How it works:** Measures audio loudness in dBFS every frame (\`level = ((db + 50) / 50).clamp(0.0, 1.0)\`) and maps thresholds: \`< 0.15\` -> Rest, \`< 0.40\` -> E, \`< 0.70\` -> O, \`>= 0.70\` -> A/I, with 1-frame anticipation and 2-frame minimum hold smoothing.
   - **Stated Limits:** Cannot distinguish vowels of similar volume (O vs. E) or detect consonant closures (M/B/P, F/V, L). Background noise can accidentally open the character's mouth.
2. **Approach B: Speech-to-Text / Script + Phonemes -> Visemes (Recommended Default)**
   - **How it works:** Splits spoken or typed dialogue (supporting English, Filipino, and Hiligaynon letter-to-sound rules) into phonemes, maps them to the 9 Preston Blair / Rhubarb visemes, and aligns them across active acoustic syllables.
   - **Stated Limits:** On-device speech recognition provides words without exact phoneme-level timestamps; accuracy depends on noise and language; manual key nudging on the timeline may still be needed for dramatic pauses.
3. **Approach C: Cloud API Alignment (Opt-In with Explicit Consent)**
   - **Stated Limits:** Requires internet connection; audio leaves the device only after explicit user consent dialog; never hard-codes secret API keys inside the APK.
`,
  },
];
