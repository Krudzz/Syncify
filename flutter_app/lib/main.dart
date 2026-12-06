import 'package:flutter/material.dart';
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
      title: 'Syncify',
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
            NavigationDestination(
                icon: Icon(Icons.folder_outlined), label: 'Projects'),
            NavigationDestination(
                icon: Icon(Icons.menu_book_outlined), label: 'Learn'),
            NavigationDestination(
                icon: Icon(Icons.settings_outlined), label: 'Settings'),
          ],
        ),
      ),
    );
  }
}
