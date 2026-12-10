export type VisemeId = 'A/I' | 'E' | 'O' | 'U' | 'M/B/P' | 'F/V' | 'L' | 'W/Q' | 'Rest';

export type RhubarbCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X';

export type AnalysisApproach = 'amplitude' | 'phonetic' | 'cloud';

export type FpsRate = 24 | 30;

export type LanguageMode = 'en' | 'fil' | 'hil';

export type CharacterPreset = 'kai' | 'mira' | 'bantay' | 'wireframe';

export interface VisemeDefinition {
  id: VisemeId;
  rhubarb: RhubarbCode;
  shortCode: string;
  title: string;
  typicalSounds: string;
  exampleWords: string[];
  filipinoExamples: string[];
  description: string;
  animatorTip: string;
  colorHex: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

export interface VisemeKey {
  frame: number;
  timeSec: number;
  viseme: VisemeId;
  rhubarb: RhubarbCode;
  note?: string;
  amplitude: number;
}

export interface LipSyncSession {
  id: string;
  name: string;
  fileName: string;
  createdAt: string;
  durationSec: number;
  fps: FpsRate;
  approach: AnalysisApproach;
  language: LanguageMode;
  script: string;
  consentGranted: boolean;
  character: CharacterPreset;
  waveform: number[];
  keys: VisemeKey[];
  audioDataUrl?: string;
}

export const VISEME_CHART: Record<VisemeId, VisemeDefinition> = {
  'A/I': {
    id: 'A/I',
    rhubarb: 'D',
    shortCode: 'A',
    title: 'Wide Open (A / I)',
    typicalSounds: 'ah, ai (cat, hi, mata)',
    exampleWords: ['cat', 'hi', 'father', 'bright'],
    filipinoExamples: ['mata', 'bata', 'araw'],
    description: 'Jaw drops wide open, tongue stays low and flat, upper and lower teeth slightly visible.',
    animatorTip: 'Hit the wide open peak 1-2 frames early for strong vowel emphasis.',
    colorHex: '#EF4444',
    bgClass: 'bg-red-500',
    textClass: 'text-red-700 dark:text-red-300',
    borderClass: 'border-red-500',
  },
  'E': {
    id: 'E',
    rhubarb: 'C',
    shortCode: 'E',
    title: 'Open Smile / Teeth (E)',
    typicalSounds: 'eh, ee (bed, see, sige)',
    exampleWords: ['bed', 'see', 'hello', 'green'],
    filipinoExamples: ['sige', 'ate', 'pepe'],
    description: 'Mouth corners pull slightly wide horizontally, jaw medium-open with upper teeth clearly showing.',
    animatorTip: 'Keep mouth corners wider than A/I; avoid over-dropping the jaw.',
    colorHex: '#F59E0B',
    bgClass: 'bg-amber-500',
    textClass: 'text-amber-700 dark:text-amber-300',
    borderClass: 'border-amber-500',
  },
  'O': {
    id: 'O',
    rhubarb: 'E',
    shortCode: 'O',
    title: 'Rounded Open (O)',
    typicalSounds: 'oh (go, no, oo)',
    exampleWords: ['go', 'no', 'boat', 'door'],
    filipinoExamples: ['oo', 'po', 'trabaho'],
    description: 'Lips form a clear vertical oval circle with dropped jaw and rounded cheeks.',
    animatorTip: 'Hold O shapes across sustained vowels to prevent unnatural mouth flapping.',
    colorHex: '#10B981',
    bgClass: 'bg-emerald-500',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    borderClass: 'border-emerald-500',
  },
  'U': {
    id: 'U',
    rhubarb: 'F',
    shortCode: 'U',
    title: 'Tight Pucker (U)',
    typicalSounds: 'oo (you, food, kumusta)',
    exampleWords: ['you', 'food', 'tune', 'blue'],
    filipinoExamples: ['kumusta', 'ulan', 'puso'],
    description: 'Lips pushed forward into a small tight circular opening, hiding teeth.',
    animatorTip: 'Transition smoothly from O into U by tightening the lip aperture.',
    colorHex: '#06B6D4',
    bgClass: 'bg-cyan-500',
    textClass: 'text-cyan-700 dark:text-cyan-300',
    borderClass: 'border-cyan-500',
  },
  'M/B/P': {
    id: 'M/B/P',
    rhubarb: 'A',
    shortCode: 'M',
    title: 'Bilabial Closure (M / B / P)',
    typicalSounds: 'm, b, p (mama, pop, mabuhay)',
    exampleWords: ['mama', 'pop', 'baby', 'best'],
    filipinoExamples: ['mabuhay', 'papa', 'bayan'],
    description: 'Both lips pressed completely shut with slightly firm compression.',
    animatorTip: 'CRITICAL: Never skip M/B/P closures! Hold the closed shape for at least 2 frames so the viewer reads the consonant.',
    colorHex: '#6366F1',
    bgClass: 'bg-indigo-500',
    textClass: 'text-indigo-700 dark:text-indigo-300',
    borderClass: 'border-indigo-500',
  },
  'F/V': {
    id: 'F/V',
    rhubarb: 'G',
    shortCode: 'F',
    title: 'Labiodental Bite (F / V)',
    typicalSounds: 'f, v (five, van, Filipino)',
    exampleWords: ['five', 'van', 'voice', 'coffee'],
    filipinoExamples: ['Filipino', 'pamilya (f-variant)', 'bintana (v-variant)'],
    description: 'Upper front teeth rest gently on the tucked lower lip.',
    animatorTip: 'Distinct visual silhouette—use a 2-frame hold whenever F or V starts a stressed syllable.',
    colorHex: '#EC4899',
    bgClass: 'bg-pink-500',
    textClass: 'text-pink-700 dark:text-pink-300',
    borderClass: 'border-pink-500',
  },
  'L': {
    id: 'L',
    rhubarb: 'H',
    shortCode: 'L',
    title: 'Dental Tongue Tip (L / TH)',
    typicalSounds: 'l, th (la, the, lola)',
    exampleWords: ['la', 'the', 'light', 'hello'],
    filipinoExamples: ['lola', 'langit', 'malakas'],
    description: 'Mouth medium open with the tip of the tongue lifted visibly behind the upper front teeth.',
    animatorTip: 'Seeing the tongue tip curl up behind the upper teeth immediately sells the L and TH sound.',
    colorHex: '#8B5CF6',
    bgClass: 'bg-violet-500',
    textClass: 'text-violet-700 dark:text-violet-300',
    borderClass: 'border-violet-500',
  },
  'W/Q': {
    id: 'W/Q',
    rhubarb: 'F',
    shortCode: 'W',
    title: 'Wide Pucker Glide (W / Q)',
    typicalSounds: 'w, q (we, queen, wala)',
    exampleWords: ['we', 'queen', 'water', 'quick'],
    filipinoExamples: ['wala', 'wika', 'kwento'],
    description: 'Lips tightly pursed and slightly wider at the base before springing open into the following vowel.',
    animatorTip: 'Place W/Q 1-2 frames before the vowel it glides into for crisp anticipation.',
    colorHex: '#0284C7',
    bgClass: 'bg-sky-600',
    textClass: 'text-sky-700 dark:text-sky-300',
    borderClass: 'border-sky-600',
  },
  'Rest': {
    id: 'Rest',
    rhubarb: 'X',
    shortCode: 'R',
    title: 'Rest / Sibilant Neutral (X / B)',
    typicalSounds: 'silence; k, s, t, d, g, n',
    exampleWords: ['silence', 'stop', 'time', 'kick'],
    filipinoExamples: ['salamat', 'tahanan', 'kain'],
    description: 'Relaxed closed lips during pauses, or slightly parted teeth for rapid coronal consonants (s, t, d, k).',
    animatorTip: 'Return to Rest during breath pauses (> 150ms) so the character does not freeze with an open jaw.',
    colorHex: '#64748B',
    bgClass: 'bg-slate-500',
    textClass: 'text-slate-700 dark:text-slate-300',
    borderClass: 'border-slate-500',
  },
};

export const VISEME_LIST: VisemeDefinition[] = [
  VISEME_CHART['A/I'],
  VISEME_CHART['E'],
  VISEME_CHART['O'],
  VISEME_CHART['U'],
  VISEME_CHART['M/B/P'],
  VISEME_CHART['F/V'],
  VISEME_CHART['L'],
  VISEME_CHART['W/Q'],
  VISEME_CHART['Rest'],
];

export function timeToFrame(timeSec: number, fps: FpsRate): number {
  const safeTime = Math.max(0, timeSec);
  const timeMs = Math.round(safeTime * 1000);
  return Math.floor((timeMs * fps) / 1000);
}

export function frameToTime(frame: number, fps: FpsRate): number {
  const safeFrame = Math.max(0, Math.floor(frame));
  return Number((safeFrame / fps).toFixed(3));
}

export function dbfsToNormalizedLevel(db: number): number {
  const clamped = Math.max(-50, Math.min(0, db));
  return Number(((clamped + 50) / 50).toFixed(3));
}

export function amplitudeToViseme(level: number): VisemeId {
  if (level < 0.15) return 'Rest';
  if (level < 0.40) return 'E';
  if (level < 0.70) return 'O';
  return 'A/I';
}

const ENGLISH_WORD_PHONEMES: Record<string, VisemeId[]> = {
  hello: ['E', 'L', 'O'],
  hi: ['A/I'],
  im: ['A/I', 'M/B/P'],
  kai: ['A/I'],
  kumusta: ['U', 'M/B/P', 'U', 'Rest', 'A/I'],
  ka: ['A/I'],
  mabuhay: ['M/B/P', 'A/I', 'M/B/P', 'U', 'A/I'],
  dragon: ['Rest', 'A/I', 'O', 'Rest'],
  roar: ['W/Q', 'O', 'A/I'],
  test: ['Rest', 'E', 'Rest'],
  welcome: ['W/Q', 'E', 'L', 'O', 'M/B/P'],
  to: ['Rest', 'U'],
  our: ['A/I', 'W/Q'],
  animation: ['A/I', 'Rest', 'A/I', 'M/B/P', 'E', 'O', 'Rest'],
  studio: ['Rest', 'U', 'E', 'O'],
  mama: ['M/B/P', 'A/I', 'M/B/P', 'A/I'],
  pop: ['M/B/P', 'O', 'M/B/P'],
  five: ['F/V', 'A/I', 'F/V'],
  van: ['F/V', 'A/I', 'Rest'],
  queen: ['W/Q', 'E', 'Rest'],
  we: ['W/Q', 'E'],
  you: ['U'],
  food: ['F/V', 'U', 'Rest'],
  go: ['O'],
  no: ['Rest', 'O'],
  see: ['Rest', 'E'],
  bed: ['M/B/P', 'E', 'Rest'],
  cat: ['A/I', 'Rest'],
  the: ['L', 'E'],
  la: ['L', 'A/I'],
};

export function wordToVisemeSequence(rawWord: string, _lang: LanguageMode = 'en'): VisemeId[] {
  const clean = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return ['Rest'];

  if (ENGLISH_WORD_PHONEMES[clean]) {
    return [...ENGLISH_WORD_PHONEMES[clean]];
  }

  const seq: VisemeId[] = [];
  let i = 0;
  while (i < clean.length) {
    const two = clean.slice(i, i + 2);
    const ch = clean[i];

    if (two === 'oo' || two === 'ou') {
      seq.push('U');
      i += 2;
      continue;
    }
    if (two === 'ee' || two === 'ea') {
      seq.push('E');
      i += 2;
      continue;
    }
    if (two === 'th') {
      seq.push('L');
      i += 2;
      continue;
    }
    if (two === 'qu' || two === 'kw') {
      seq.push('W/Q');
      i += 2;
      continue;
    }
    if (two === 'ph') {
      seq.push('F/V');
      i += 2;
      continue;
    }

    switch (ch) {
      case 'm':
      case 'b':
      case 'p':
        seq.push('M/B/P');
        break;
      case 'f':
      case 'v':
        seq.push('F/V');
        break;
      case 'l':
        seq.push('L');
        break;
      case 'w':
      case 'q':
        seq.push('W/Q');
        break;
      case 'a':
      case 'i':
      case 'y':
        seq.push('A/I');
        break;
      case 'e':
        seq.push('E');
        break;
      case 'o':
        seq.push('O');
        break;
      case 'u':
        seq.push('U');
        break;
      default:
        if (seq.length === 0 || seq[seq.length - 1] !== 'Rest') {
          seq.push('Rest');
        }
        break;
    }
    i++;
  }

  const compressed: VisemeId[] = [];
  for (const v of seq) {
    if (compressed.length === 0 || compressed[compressed.length - 1] !== v) {
      compressed.push(v);
    }
  }
  return compressed.length > 0 ? compressed : ['Rest'];
}

export function generateLipSyncTrack(params: {
  durationSec: number;
  fps: FpsRate;
  approach: AnalysisApproach;
  waveform: number[];
  script?: string;
  language?: LanguageMode;
  anticipationFrames?: number;
}): VisemeKey[] {
  const {
    durationSec,
    fps,
    approach,
    waveform,
    script = '',
    language = 'en',
    anticipationFrames = 1,
  } = params;

  const totalFrames = Math.max(1, timeToFrame(durationSec, fps));
  const rawFrameVisemes: { viseme: VisemeId; note?: string; amp: number }[] = [];

  const getAmpAtFrame = (f: number): number => {
    if (!waveform || waveform.length === 0) return 0.5;
    const idx = Math.min(
      waveform.length - 1,
      Math.floor((f / totalFrames) * waveform.length)
    );
    return waveform[idx] ?? 0;
  };

  if (approach === 'amplitude' || !script.trim()) {
    for (let f = 0; f < totalFrames; f++) {
      const amp = getAmpAtFrame(f);
      rawFrameVisemes.push({
        viseme: amplitudeToViseme(amp),
        amp,
      });
    }
  } else {
    const words = script
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0);

    const speechTokens: { viseme: VisemeId; word?: string }[] = [];

    words.forEach((word) => {
      const visemes = wordToVisemeSequence(word, language);
      visemes.forEach((v, idx) => {
        speechTokens.push({
          viseme: v,
          word: idx === 0 ? `"${word}"` : undefined,
        });
      });
      if (/[,.;!?]$/.test(word)) {
        speechTokens.push({ viseme: 'Rest', word: 'pause' });
      }
    });

    const frameAmps = Array.from({ length: totalFrames }, (_, f) => getAmpAtFrame(f));
    const minAmp = Math.min(...frameAmps);
    const maxAmp = Math.max(...frameAmps);
    const speechThreshold =
      maxAmp > 0.18 ? Math.max(0.12, minAmp + (maxAmp - minAmp) * 0.16) : 0.12;

    const isActive = frameAmps.map((a) => a >= speechThreshold);
    for (let f = 1; f < totalFrames - 1; f++) {
      if (!isActive[f] && isActive[f - 1] && isActive[f + 1]) {
        isActive[f] = true;
      }
    }

    const activeIndices: number[] = [];
    for (let f = 0; f < totalFrames; f++) {
      if (isActive[f]) activeIndices.push(f);
    }

    let activeCursor = 0;
    for (let f = 0; f < totalFrames; f++) {
      const amp = frameAmps[f];
      if (!isActive[f] || speechTokens.length === 0 || activeIndices.length === 0) {
        rawFrameVisemes.push({ viseme: 'Rest', amp });
        continue;
      }
      const tokenIdx = Math.min(
        speechTokens.length - 1,
        Math.floor((activeCursor / activeIndices.length) * speechTokens.length)
      );
      activeCursor++;
      const token = speechTokens[tokenIdx];
      rawFrameVisemes.push({
        viseme: token.viseme,
        note: token.word,
        amp,
      });
    }
  }

  const shiftedVisemes: { viseme: VisemeId; note?: string; amp: number }[] = [];
  for (let f = 0; f < totalFrames; f++) {
    const sourceFrame = Math.min(totalFrames - 1, f + anticipationFrames);
    shiftedVisemes.push({
      viseme: rawFrameVisemes[sourceFrame].viseme,
      note: rawFrameVisemes[sourceFrame].note,
      amp: rawFrameVisemes[f].amp,
    });
  }

  for (let f = 1; f < shiftedVisemes.length - 1; f++) {
    const prev = shiftedVisemes[f - 1].viseme;
    const curr = shiftedVisemes[f].viseme;
    const next = shiftedVisemes[f + 1].viseme;
    if (curr !== prev && curr !== next && curr !== 'M/B/P') {
      shiftedVisemes[f].viseme = prev;
    }
  }

  const keys: VisemeKey[] = [];
  let lastViseme: VisemeId | null = null;
  let lastNoteUsed: string | undefined = undefined;

  for (let f = 0; f < shiftedVisemes.length; f++) {
    const item = shiftedVisemes[f];
    if (f === 0 || item.viseme !== lastViseme) {
      const def = VISEME_CHART[item.viseme];
      const note =
        item.note && item.note !== lastNoteUsed
          ? item.note
          : f > 0 && keys.length > 0 && f - keys[keys.length - 1].frame >= 6
            ? 'hold'
            : undefined;
      if (item.note) lastNoteUsed = item.note;

      keys.push({
        frame: f,
        timeSec: frameToTime(f, fps),
        viseme: item.viseme,
        rhubarb: def.rhubarb,
        note,
        amplitude: item.amp,
      });
      lastViseme = item.viseme;
    }
  }

  return keys;
}

export function getActiveKeyAtFrame(keys: VisemeKey[], frame: number): VisemeKey {
  if (!keys || keys.length === 0) {
    return {
      frame: 0,
      timeSec: 0,
      viseme: 'Rest',
      rhubarb: 'X',
      amplitude: 0,
    };
  }
  let active = keys[0];
  for (const k of keys) {
    if (k.frame <= frame) {
      active = k;
    } else {
      break;
    }
  }
  return active;
}

export function formatExportData(
  session: LipSyncSession,
  format: 'csv' | 'json' | 'rhubarb' | 'blender'
): string {
  if (format === 'csv') {
    const header = 'Frame,Time (s),Preston Blair Shape,Rhubarb Code,Amplitude,Animator Note';
    const rows = session.keys.map(
      (k) =>
        `${k.frame},${k.timeSec.toFixed(3)},${k.viseme},${k.rhubarb},${k.amplitude.toFixed(2)},"${(
          k.note || '-'
        ).replace(/"/g, '""')}"`
    );
    return [header, ...rows].join('\n');
  }

  if (format === 'rhubarb') {
    return session.keys
      .map((k) => `${k.timeSec.toFixed(2)}\t${k.rhubarb}`)
      .join('\n');
  }

  if (format === 'blender') {
    const lines = [
      `# Blender 4.x Lip Sync Keyframe Script — Generated by Lip Sync Assistant`,
      `# Session: ${session.name} (${session.fps} fps, ${session.durationSec.toFixed(2)}s)`,
      `import bpy`,
      ``,
      `scene = bpy.context.scene`,
      `scene.render.fps = ${session.fps}`,
      `obj = bpy.context.active_object`,
      ``,
      `# Keyframe data: (frame, preston_blair_viseme, rhubarb_code)`,
      `lip_sync_keys = [`,
      ...session.keys.map(
        (k) => `    (${k.frame}, "${k.viseme}", "${k.rhubarb}"), # ${k.timeSec.toFixed(3)}s ${k.note || ''}`
      ),
      `]`,
      ``,
      `if obj and obj.data.shape_keys:`,
      `    kb = obj.data.shape_keys.key_blocks`,
      `    for frame, viseme, rhubarb in lip_sync_keys:`,
      `        for block in kb:`,
      `            if block.name in ["A/I", "E", "O", "U", "M/B/P", "F/V", "L", "W/Q", "Rest"]:`,
      `                block.value = 1.0 if block.name == viseme else 0.0`,
      `                block.keyframe_insert(data_path="value", frame=frame)`,
    ];
    return lines.join('\n');
  }

  return JSON.stringify(
    {
      app: 'Syncify',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      session: {
        id: session.id,
        name: session.name,
        fileName: session.fileName,
        durationSec: session.durationSec,
        fps: session.fps,
        approach: session.approach,
        language: session.language,
        script: session.script,
        keys: session.keys,
      },
    },
    null,
    2
  );
}
