import '../models/lip_sync_session.dart';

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
    final List<VisemeShape> frameShapes =
        List.filled(totalFrames, VisemeShape.rest);

    if (method == 'amplitude' || script.trim().isEmpty) {
      for (int f = 0; f < totalFrames; f++) {
        final idx = ((f / totalFrames) * amplitudeSamples.length)
            .floor()
            .clamp(0, amplitudeSamples.length - 1);
        frameShapes[f] = mapAmplitudeToShape(amplitudeSamples[idx]);
      }
    } else {
      final words = script.trim().split(RegExp(r'\s+'));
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
