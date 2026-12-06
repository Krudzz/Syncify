import 'package:flutter/material.dart';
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
    final currentFrame =
        LipSyncSession.calculateFrame(_position, widget.session.fps);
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
                'Tip: Open the mouth 1–2 frames before the sound for natural sync. Active: ${activeKey.shape.label} (Rhubarb ${activeKey.shape.rhubarbCode})',
                style: const TextStyle(fontSize: 12),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '${(_position.inMilliseconds / 1000).toStringAsFixed(3)}s',
                  style: const TextStyle(
                      fontSize: 22, fontWeight: FontWeight.bold),
                ),
                Text(
                  'Frame $currentFrame @ ${widget.session.fps} fps',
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
                      milliseconds:
                          ((prevFrame / widget.session.fps) * 1000).round(),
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
                      milliseconds:
                          ((nextFrame / widget.session.fps) * 1000).round(),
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
                  child: Text('${_speed}x'),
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
                      final target =
                          Duration(milliseconds: (k.timeSec * 1000).round());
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
                        '${k.shape.label}\nf${k.frame}',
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
