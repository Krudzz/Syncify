import { LipSyncSession, generateLipSyncTrack } from '../utils/lipSyncEngine';

const wfHelloKai = [
  0.05, 0.08, 0.42, 0.78, 0.85, 0.62, 0.48, 0.72, 0.35, 0.12, 0.08, 0.38,
  0.74, 0.88, 0.64, 0.55, 0.82, 0.91, 0.76, 0.44, 0.14, 0.09, 0.51, 0.84,
  0.68, 0.42, 0.79, 0.94, 0.86, 0.58, 0.22, 0.08, 0.05, 0.04, 0.04, 0.03,
];

const wfDragonRoar = [
  0.04, 0.12, 0.55, 0.86, 0.92, 0.75, 0.40, 0.25, 0.68, 0.95, 0.98, 0.96,
  0.88, 0.82, 0.74, 0.60, 0.32, 0.58, 0.84, 0.72, 0.38, 0.14, 0.06, 0.04,
];

const wfKumustaFil = [
  0.06, 0.32, 0.68, 0.82, 0.54, 0.76, 0.89, 0.64, 0.38, 0.72, 0.84, 0.45,
  0.14, 0.08, 0.48, 0.86, 0.92, 0.74, 0.58, 0.81, 0.88, 0.66, 0.42, 0.75,
  0.84, 0.52, 0.18, 0.06,
];

const wfShortFilm = [
  0.05, 0.28, 0.65, 0.78, 0.52, 0.34, 0.72, 0.88, 0.64, 0.22, 0.09, 0.45,
  0.82, 0.91, 0.74, 0.48, 0.66, 0.85, 0.79, 0.54, 0.31, 0.68, 0.86, 0.93,
  0.71, 0.39, 0.12, 0.05,
];

export const INITIAL_SESSIONS: LipSyncSession[] = [
  {
    id: 'session-hello-kai',
    name: 'Hello Line - Kai',
    fileName: 'hello_line_kai.wav',
    createdAt: 'Oct 10, 2026',
    durationSec: 4.2,
    fps: 24,
    approach: 'phonetic',
    language: 'en',
    script: 'Hello! Kumusta ka? I am Kai.',
    consentGranted: true,
    character: 'kai',
    waveform: wfHelloKai,
    keys: generateLipSyncTrack({
      durationSec: 4.2,
      fps: 24,
      approach: 'phonetic',
      waveform: wfHelloKai,
      script: 'Hello! Kumusta ka? I am Kai.',
      language: 'en',
    }),
  },
  {
    id: 'session-dragon-roar',
    name: 'Dragon Roar Test',
    fileName: 'dragon_roar_test.wav',
    createdAt: 'Oct 09, 2026',
    durationSec: 2.9,
    fps: 30,
    approach: 'amplitude',
    language: 'en',
    script: 'Dragon roar test wide open!',
    consentGranted: true,
    character: 'bantay',
    waveform: wfDragonRoar,
    keys: generateLipSyncTrack({
      durationSec: 2.9,
      fps: 30,
      approach: 'amplitude',
      waveform: wfDragonRoar,
      script: 'Dragon roar test wide open!',
      language: 'en',
    }),
  },
  {
    id: 'session-kumusta-fil',
    name: 'Kumusta Ka? (Fil)',
    fileName: 'kumusta_ka_fil.wav',
    createdAt: 'Oct 08, 2026',
    durationSec: 5.1,
    fps: 24,
    approach: 'phonetic',
    language: 'fil',
    script: 'Kumusta ka? Mabuhay ang sining at animasyon sa Pilipinas!',
    consentGranted: true,
    character: 'mira',
    waveform: wfKumustaFil,
    keys: generateLipSyncTrack({
      durationSec: 5.1,
      fps: 24,
      approach: 'phonetic',
      waveform: wfKumustaFil,
      script: 'Kumusta ka? Mabuhay ang sining at animasyon sa Pilipinas!',
      language: 'fil',
    }),
  },
  {
    id: 'session-short-film',
    name: 'Short Film Sc. 2',
    fileName: 'short_film_sc2.wav',
    createdAt: 'Oct 05, 2026',
    durationSec: 6.5,
    fps: 24,
    approach: 'phonetic',
    language: 'hil',
    script: 'Maayong aga! Welcome to our animation studio.',
    consentGranted: true,
    character: 'kai',
    waveform: wfShortFilm,
    keys: generateLipSyncTrack({
      durationSec: 6.5,
      fps: 24,
      approach: 'phonetic',
      waveform: wfShortFilm,
      script: 'Maayong aga! Welcome to our animation studio.',
      language: 'hil',
    }),
  },
];

export interface LessonCardData {
  id: string;
  number: number;
  title: string;
  duration: string;
  summary: string;
  keyTakeaway: string;
  demoVisemes: ('A/I' | 'E' | 'O' | 'U' | 'M/B/P' | 'F/V' | 'L' | 'W/Q' | 'Rest')[];
  details: string[];
}

export const LESSON_CARDS: LessonCardData[] = [
  {
    id: 'lesson-1',
    number: 1,
    title: 'Phonemes vs. Visemes',
    duration: '2 min',
    summary: 'Why 44 English sounds only need 9 animator mouth shapes.',
    keyTakeaway: 'A phoneme is the sound you hear (/m/, /b/, /p/). A viseme is the visual mouth shape the audience sees.',
    demoVisemes: ['M/B/P', 'A/I', 'O'],
    details: [
      'A phoneme is an individual unit of sound in speech (such as /m/, /b/, or /p/).',
      'A viseme is what the mouth, lips, jaw, and tongue look like when producing that sound.',
      'Many distinct phonemes share a single viseme! For example, /m/, /b/, and /p/ are all bilabial sounds that press both lips completely closed (M/B/P).',
      'Using a compact chart of 9 Preston Blair shapes (or 9 Rhubarb A–H/X codes) lets animators work fast without drawing 40+ redundant mouths.',
    ],
  },
  {
    id: 'lesson-2',
    number: 2,
    title: 'The Preston Blair & Rhubarb Mouth Chart',
    duration: '3 min',
    summary: 'Master the 9 essential shapes used across 2D and 3D studios.',
    keyTakeaway: 'Every shape has a distinct silhouette: jaw drop (A/I), wide corners (E), oval round (O), tight pucker (U), and consonant locks.',
    demoVisemes: ['A/I', 'E', 'O', 'U', 'F/V', 'L', 'W/Q'],
    details: [
      'Vowels drive jaw opening and lip rounding: A/I (Rhubarb D) drops the jaw wide; E (Rhubarb C) stretches the corners horizontally; O (Rhubarb E) rounds the jaw; U (Rhubarb F) puckers tightly.',
      'Key consonants provide visual anchors: M/B/P (Rhubarb A) seals the lips; F/V (Rhubarb G) bites the lower lip; L/TH (Rhubarb H) lifts the tongue tip behind upper teeth.',
      'Rest / X handles silence and fast interior consonants (k, s, t, d, g) where the jaw follows the surrounding vowels.',
    ],
  },
  {
    id: 'lesson-3',
    number: 3,
    title: 'Timing & Anticipation (1–2 Frame Lead)',
    duration: '3 min',
    summary: 'Why placing mouth shapes slightly before the audio feels more natural.',
    keyTakeaway: 'Open the mouth 1–2 frames BEFORE the acoustic peak is heard so light and sound feel locked together.',
    demoVisemes: ['Rest', 'M/B/P', 'A/I'],
    details: [
      'In real life, human lips and jaw must physically move into position BEFORE air and vocal cords produce the loud acoustic burst.',
      'If you key a wide vowel (A/I) strictly after the sound wave peaks, the animation looks sluggish and late.',
      'Professional animators shift key visemes 1 to 2 frames earlier (at 24 or 30 fps) than the raw audio spike—this is called lip-sync anticipation.',
    ],
  },
  {
    id: 'lesson-4',
    number: 4,
    title: 'Holds & Avoiding "Mouth Flapping"',
    duration: '2 min',
    summary: 'Why changing mouth shapes on every single frame ruins readability.',
    keyTakeaway: 'Hold each vowel or shape for at least 2 frames ("on twos"). Never key a different random shape on every frame.',
    demoVisemes: ['O', 'U', 'Rest'],
    details: [
      'Beginners often put a new mouth drawing on every single frame (1s at 24fps). This causes chaotic "mouth flapping" that the human eye cannot read.',
      'Hold shapes for at least 2 to 4 frames so the audience registers the silhouette clearly.',
      'Choose 1 dominant vowel shape per syllable rather than animating every subtle letter in the spelling.',
    ],
  },
  {
    id: 'lesson-5',
    number: 5,
    title: 'Consonant Emphasis: M/B/P Must Close',
    duration: '2 min',
    summary: 'Never let smoothing skip over bilabial lip closures.',
    keyTakeaway: 'Even in fast speech, M, B, and P MUST fully close the lips for 1–2 frames, or the line loses all impact.',
    demoVisemes: ['M/B/P', 'F/V', 'L'],
    details: [
      'While soft consonants like K, T, or S can blend into surrounding vowels, bilabial stops (M, B, P) and labiodentals (F, V) are visually non-negotiable.',
      'If a character says "Mama" or "Pop" without the lips touching shut on M/B/P, the illusion of speech breaks immediately.',
      'When editing your timeline, always lock M/B/P keys first, then shape the vowels between them.',
    ],
  },
];

export interface GlossaryItem {
  term: string;
  category: 'Core Concept' | 'Timing' | 'Production';
  definition: string;
  formulaOrExample: string;
}

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'Phoneme',
    category: 'Core Concept',
    definition: 'The smallest distinct unit of sound in a spoken language that distinguishes one word from another.',
    formulaOrExample: 'Examples: /m/, /b/, /p/, /oʊ/, /aɪ/',
  },
  {
    term: 'Viseme',
    category: 'Core Concept',
    definition: 'A visual mouth shape representing a group of phonemes that look identical on the face when spoken.',
    formulaOrExample: 'Preston Blair "M/B/P" (Rhubarb "A") covers /m/, /b/, and /p/.',
  },
  {
    term: 'Frame Rate (FPS)',
    category: 'Timing',
    definition: 'Frames Per Second—how many individual still images appear each second of animation.',
    formulaOrExample: '24 fps (film/anime standard) or 30 fps (broadcast/game video).',
  },
  {
    term: 'Frame Number Formula',
    category: 'Timing',
    definition: 'Mathematical conversion from audio playback timestamp in seconds to the discrete animation frame index.',
    formulaOrExample: 'frame = floor(time_seconds × fps)  |  At 0.750s @ 24fps → Frame 18',
  },
  {
    term: 'Anticipation (Lip Sync)',
    category: 'Timing',
    definition: 'Placing the mouth keyframe 1 to 2 frames before the sound is heard to match real facial mechanics.',
    formulaOrExample: 'Key frame 16–17 for a vowel peak heard at frame 18.',
  },
  {
    term: 'Hold & Mouth Flapping',
    category: 'Timing',
    definition: 'Keeping a viseme on screen for 2+ frames ("on twos") so the viewer’s eye can read the shape without strobing.',
    formulaOrExample: 'Minimum 2-frame hold per mouth shape.',
  },
  {
    term: 'Exposure Sheet (Dope Sheet / X-Sheet)',
    category: 'Production',
    definition: 'A vertical frame-by-frame table used by animators showing frame numbers, timecodes, dialogue, and mouth keys.',
    formulaOrExample: 'Exported as CSV, PDF, JSON, or Rhubarb TSV.',
  },
  {
    term: 'Rhubarb Lip Sync Set (A–H, X)',
    category: 'Production',
    definition: 'Industry-standard letter naming convention (A through H plus X for rest) compatible with Blender, Spine, and Toon Boom.',
    formulaOrExample: 'A=Closed(M/B/P), C=Open(E), D=Wide(A/I), E=Round(O), F=Pucker(U/W), G=F/V, H=L, X=Rest.',
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  wordPrompt: string;
  soundHint: string;
  targetViseme: 'A/I' | 'E' | 'O' | 'U' | 'M/B/P' | 'F/V' | 'L' | 'W/Q' | 'Rest';
  options: ('A/I' | 'E' | 'O' | 'U' | 'M/B/P' | 'F/V' | 'L' | 'W/Q' | 'Rest')[];
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Which mouth shape fits the "m" sound in "mama"?',
    wordPrompt: 'mama',
    soundHint: '/m/ bilabial nasal sound',
    targetViseme: 'M/B/P',
    options: ['O', 'M/B/P', 'E', 'F/V'],
    explanation: 'Correct! M, B, and P close the lips completely (Rhubarb A). Hold the closed shape for at least 1–2 frames.',
  },
  {
    id: 'q2',
    question: 'Which mouth shape represents the wide open "ah" / "ai" vowel in "cat" and "hi"?',
    wordPrompt: 'cat',
    soundHint: '/æ/ and /aɪ/ wide open vowel',
    targetViseme: 'A/I',
    options: ['A/I', 'U', 'M/B/P', 'W/Q'],
    explanation: 'Correct! A/I (Rhubarb D) drops the jaw wide open with visible teeth and flat tongue.',
  },
  {
    id: 'q3',
    question: 'When a character says "five" or "van", what shape should the mouth take on F and V?',
    wordPrompt: 'five',
    soundHint: '/f/ and /v/ labiodental fricative',
    targetViseme: 'F/V',
    options: ['L', 'O', 'F/V', 'Rest'],
    explanation: 'Correct! F and V place the upper front teeth gently against the lower lip (Rhubarb G).',
  },
  {
    id: 'q4',
    question: 'Which shape shows the tongue tip lifted behind the upper teeth for "la" or "the"?',
    wordPrompt: 'la',
    soundHint: '/l/ and /ð/ dental/alveolar sound',
    targetViseme: 'L',
    options: ['U', 'L', 'M/B/P', 'A/I'],
    explanation: 'Correct! The L shape (Rhubarb H) opens the mouth slightly and curls the tongue tip visibly up behind the upper teeth.',
  },
  {
    id: 'q5',
    question: 'Which tight puckered shape fits the "oo" sound in "you", "food", or "kumusta"?',
    wordPrompt: 'kumusta',
    soundHint: '/uː/ close back rounded vowel',
    targetViseme: 'U',
    options: ['E', 'A/I', 'U', 'F/V'],
    explanation: 'Correct! U (Rhubarb F) pushes the lips forward into a small tight circle.',
  },
  {
    id: 'q6',
    question: 'At 24 fps, what frame number corresponds to playback time 0.750 seconds?',
    wordPrompt: 'hello',
    soundHint: 'Formula: frame = floor(0.750 × 24)',
    targetViseme: 'O',
    options: ['O', 'M/B/P', 'E', 'Rest'],
    explanation: 'At 0.750s × 24 fps = Frame 18! In "Hello Line - Kai", Frame 18 holds the rounded "O" vowel.',
  },
];
