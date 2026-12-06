import React, { useState } from 'react';
import {
  Volume2,
  BookOpen,
  CheckCircle2,
  Award,
  Search,
  Sparkles,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import {
  VISEME_CHART,
  VISEME_LIST,
  VisemeDefinition,
  VisemeId,
} from '../utils/lipSyncEngine';
import {
  GLOSSARY_ITEMS,
  LESSON_CARDS,
  QUIZ_QUESTIONS,
} from '../data/seedSessions';
import { VisemeMouthSvg } from './VisemeMouthSvg';
import { soundSynth } from '../utils/soundSynth';

export const LearnEducationHub: React.FC = () => {
  const [subTab, setSubTab] = useState<'chart' | 'lessons' | 'quiz' | 'glossary'>('chart');
  const [selectedViseme, setSelectedViseme] = useState<VisemeDefinition>(VISEME_CHART['O']);
  const [chartNamingMode, setChartNamingMode] = useState<'blair' | 'rhubarb'>('blair');
  const [searchQuery, setSearchQuery] = useState('');

  const [completedLessons, setCompletedLessons] = useState<string[]>(['lesson-1', 'lesson-2']);
  const [activeLessonId, setActiveLessonId] = useState<string>('lesson-1');

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<VisemeId | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const [drillShapes, setDrillShapes] = useState<VisemeId[]>(['M/B/P', 'A/I', 'M/B/P', 'A/I']);
  const targetDrillWord: { label: string; expected: VisemeId[] } = {
    label: '"mama" (Frames 0–12)',
    expected: ['M/B/P', 'A/I', 'M/B/P', 'A/I'],
  };

  const filteredVisemes = VISEME_LIST.filter((v) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      v.id.toLowerCase().includes(q) ||
      v.title.toLowerCase().includes(q) ||
      v.typicalSounds.toLowerCase().includes(q) ||
      v.exampleWords.some((w) => w.toLowerCase().includes(q)) ||
      v.filipinoExamples.some((w) => w.toLowerCase().includes(q))
    );
  });

  const toggleLessonComplete = (id: string) => {
    setCompletedLessons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];

  const handleSelectQuizOption = (option: VisemeId) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(option);
    setAnsweredCount((c) => c + 1);
    soundSynth.speakWordOrPhoneme(currentQuestion.wordPrompt, option, 'en');
    if (option === currentQuestion.targetViseme) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setQuizIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  };

  const handleResetQuiz = () => {
    setSelectedAnswer(null);
    setQuizIndex(0);
    setQuizScore(0);
    setAnsweredCount(0);
  };

  const drillAccuracy = Math.round(
    (drillShapes.filter((s, idx) => s === targetDrillWord.expected[idx]).length /
      targetDrillWord.expected.length) *
    100
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Learn Lip Sync, Interactive Mouth Chart &amp; Practice Quiz
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setSubTab('chart')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${subTab === 'chart'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
          >
            Interactive Mouth Chart
          </button>
          <button
            type="button"
            onClick={() => setSubTab('lessons')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${subTab === 'lessons'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
          >
            Lessons ({completedLessons.length}/{LESSON_CARDS.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${subTab === 'quiz'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
          >
            Practice Quiz &amp; Drill
          </button>
          <button
            type="button"
            onClick={() => setSubTab('glossary')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${subTab === 'glossary'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
          >
            Animator Glossary
          </button>
        </div>
      </div>

      {subTab === 'chart' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search shape or example word (e.g. mama, cat, kumusta)..."
                  aria-label="Search mouth shapes"
                  className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs">
                <button
                  type="button"
                  onClick={() => setChartNamingMode('blair')}
                  className={`px-3 py-1 rounded-lg font-semibold ${chartNamingMode === 'blair'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                    }`}
                >
                  Set: Preston Blair (9)
                </button>
                <button
                  type="button"
                  onClick={() => setChartNamingMode('rhubarb')}
                  className={`px-3 py-1 rounded-lg font-semibold ${chartNamingMode === 'rhubarb'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                    }`}
                >
                  Set: Rhubarb (A–H, X)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {filteredVisemes.map((viseme) => {
                const isSelected = selectedViseme.id === viseme.id;
                return (
                  <button
                    key={viseme.id}
                    type="button"
                    onClick={() => {
                      setSelectedViseme(viseme);
                      soundSynth.speakWordOrPhoneme(viseme.exampleWords[0], viseme.id, 'en');
                    }}
                    className={`p-4 rounded-2xl border text-center transition-all flex flex-col items-center justify-between gap-2 ${isSelected
                      ? 'border-blue-600 ring-2 ring-blue-500/30 bg-blue-50/30 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                  >
                    <VisemeMouthSvg viseme={viseme.id} size={96} showFace={false} />
                    <div
                      style={{ backgroundColor: viseme.colorHex }}
                      className="px-3 py-0.5 rounded-md text-white font-mono font-bold text-xs"
                    >
                      {chartNamingMode === 'blair'
                        ? viseme.id
                        : `${viseme.rhubarb} (${viseme.id})`}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {viseme.exampleWords.slice(0, 2).map((w) => `"${w}"`).join(', ')}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Preston Blair: {selectedViseme.id} · Rhubarb: {selectedViseme.rhubarb}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedViseme.title}
                </h3>
              </div>
              <span
                style={{ backgroundColor: selectedViseme.colorHex }}
                className="px-3 py-1 rounded-lg text-white font-mono font-bold text-sm"
              >
                {selectedViseme.id}
              </span>
            </div>

            <div className="flex justify-center py-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800">
              <VisemeMouthSvg viseme={selectedViseme.id} size={185} showFace={true} />
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                Anatomical Silhouette &amp; Jaw Mechanics:
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {selectedViseme.description}
              </p>
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200">
                <strong>Animator Timing Rule:</strong> {selectedViseme.animatorTip}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Tap English Example Words to Hear Sound &amp; Preview Viseme:
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedViseme.exampleWords.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => soundSynth.speakWordOrPhoneme(word, selectedViseme.id, 'en')}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/70 text-blue-700 dark:text-blue-300 font-medium text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>&ldquo;{word}&rdquo;</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Filipino / Hiligaynon Phonetic Examples:
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedViseme.filipinoExamples.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => soundSynth.speakWordOrPhoneme(word, selectedViseme.id, 'fil')}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>&ldquo;{word}&rdquo;</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Your Lesson Progress
              </span>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                {completedLessons.length} / {LESSON_CARDS.length} lessons completed
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                style={{
                  width: `${(completedLessons.length / LESSON_CARDS.length) * 100}%`,
                }}
                className="h-full bg-emerald-500 transition-all"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              {LESSON_CARDS.map((lesson) => {
                const isDone = completedLessons.includes(lesson.id);
                const isCurrent = activeLessonId === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setActiveLessonId(lesson.id)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-colors flex items-start justify-between gap-3 ${isCurrent
                      ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                      >
                        {isDone ? '✓' : lesson.number}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {lesson.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {lesson.duration} · {isDone ? 'Completed' : 'Tap to study'}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            {(() => {
              const lesson =
                LESSON_CARDS.find((l) => l.id === activeLessonId) || LESSON_CARDS[0];
              const isDone = completedLessons.includes(lesson.id);
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div>
                      <span className="text-xs font-mono text-blue-600 dark:text-blue-400 font-semibold">
                        Lesson 0{lesson.number} · {lesson.duration}
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        {lesson.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleLessonComplete(lesson.id)}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${isDone
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isDone ? 'Completed' : 'Mark Lesson Complete'}</span>
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-around gap-4">
                    {lesson.demoVisemes.map((vId) => (
                      <button
                        key={vId}
                        type="button"
                        onClick={() =>
                          soundSynth.speakWordOrPhoneme(
                            VISEME_CHART[vId].exampleWords[0],
                            vId,
                            'en'
                          )
                        }
                        className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white dark:hover:bg-slate-900 transition-colors"
                      >
                        <VisemeMouthSvg viseme={vId} size={86} showFace={false} />
                        <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                          {vId} (Rh:{VISEME_CHART[vId].rhubarb})
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {lesson.details.map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 text-xs text-blue-950 dark:text-blue-200">
                    <strong>Key Takeaway:</strong> {lesson.keyTakeaway}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {subTab === 'quiz' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Practice Quiz: Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}
                </h3>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono font-bold">
                <span className="text-emerald-600 dark:text-emerald-400">
                  Score: {quizScore} / {answeredCount}
                </span>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <div className="text-base font-bold text-slate-900 dark:text-white">
                {currentQuestion.question}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Phonetic cue: {currentQuestion.soundHint}
              </div>
              <button
                type="button"
                onClick={() =>
                  soundSynth.speakWordOrPhoneme(
                    currentQuestion.wordPrompt,
                    currentQuestion.targetViseme,
                    'en'
                  )
                }
                className="min-h-[40px] mx-auto px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                <span>Play Sound (&ldquo;{currentQuestion.wordPrompt}&rdquo;)</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {currentQuestion.options.map((opt) => {
                const isChosen = selectedAnswer === opt;
                const isCorrect = opt === currentQuestion.targetViseme;
                let borderStyle = 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40';
                if (selectedAnswer !== null) {
                  if (isCorrect) {
                    borderStyle = 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40 ring-2 ring-emerald-500/40';
                  } else if (isChosen) {
                    borderStyle = 'border-red-500 bg-red-50/70 dark:bg-red-950/40';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectQuizOption(opt)}
                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${borderStyle}`}
                  >
                    <VisemeMouthSvg viseme={opt} size={105} showFace={false} />
                    <span className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                      {opt} (Rhubarb {VISEME_CHART[opt].rhubarb})
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedAnswer !== null && (
              <div
                className={`p-4 rounded-xl border text-xs flex items-center justify-between gap-4 ${selectedAnswer === currentQuestion.targetViseme
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200'
                  : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200'
                  }`}
              >
                <div>
                  <strong>
                    {selectedAnswer === currentQuestion.targetViseme
                      ? 'Spot on! '
                      : `Target shape is ${currentQuestion.targetViseme}. `}
                  </strong>
                  <span>{currentQuestion.explanation}</span>
                </div>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold whitespace-nowrap shrink-0 flex items-center gap-1"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Timeline Drill: Key &ldquo;mama&rdquo;
              </h3>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                Match Score: {drillAccuracy}%
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Practice placing keys on a 4-syllable strip for{' '}
              <strong>{targetDrillWord.label}</strong> and compare your keys with the analyzer:
            </p>

            <div className="space-y-3">
              {['Beat 1: /m/ closure', 'Beat 2: /ɑ/ wide vowel', 'Beat 3: /m/ closure', 'Beat 4: /ɑ/ wide vowel'].map(
                (beatLabel, idx) => (
                  <div
                    key={beatLabel}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {beatLabel}
                    </span>
                    <select
                      aria-label={beatLabel}
                      value={drillShapes[idx]}
                      onChange={(e) => {
                        const val = e.target.value as VisemeId;
                        setDrillShapes((prev) =>
                          prev.map((item, i) => (i === idx ? val : item))
                        );
                        soundSynth.playVisemeFormant(val, 0.15);
                      }}
                      className="px-2.5 py-1.5 text-xs font-mono font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      {VISEME_LIST.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.id} (Rhubarb {v.rhubarb})
                        </option>
                      ))}
                    </select>
                  </div>
                )
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/70 text-xs space-y-1">
              <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Auto-Analyzer Comparison: M/B/P → A/I → M/B/P → A/I</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Remember: Every /m/, /b/, or /p/ consonant requires a full lip closure (M/B/P) before opening into the wide A/I vowel.
              </p>
            </div>
          </div>
        </div>
      )}

      {subTab === 'glossary' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Animator Glossary of Lip Sync &amp; Exposure Sheet Terms
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GLOSSARY_ITEMS.map((item) => (
              <div
                key={item.term}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.term}
                  </h4>
                  <span className="text-[11px] font-mono text-blue-600 dark:text-blue-400">
                    {item.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.definition}
                </p>
                <div className="text-[11px] font-mono text-slate-700 dark:text-slate-300 pt-1">
                  {item.formulaOrExample}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
