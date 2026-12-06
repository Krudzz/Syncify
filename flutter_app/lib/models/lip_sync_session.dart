import 'dart:convert';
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

  const VisemeShape(
      this.label, this.rhubarbCode, this.color, this.typicalSounds);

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
      waveform:
          (map['waveform'] as List).map((e) => (e as num).toDouble()).toList(),
      keys: (map['keys'] as List)
          .map((e) => VisemeKey.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}
