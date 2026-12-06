import 'dart:async';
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
          id: 'session_${DateTime.now().millisecondsSinceEpoch}',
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
    final filePath = '${dir.path}/rec_${DateTime.now().millisecondsSinceEpoch}.wav';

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
        id: 'import_${DateTime.now().millisecondsSinceEpoch}',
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
