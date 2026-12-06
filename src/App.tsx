import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Search,
  Play,
  Trash2,
  FolderOpen,
  Upload,
  Moon,
  Sun,
  FileText,
  SlidersHorizontal,
  BookOpen,
  Code2,
  Layers,
} from 'lucide-react';
import {
  FpsRate,
  LipSyncSession,
  VISEME_CHART,
  timeToFrame,
} from './utils/lipSyncEngine';
import { INITIAL_SESSIONS } from './data/seedSessions';
import { LipSyncPlayerWorkspace } from './components/LipSyncPlayerWorkspace';
import { RecordAnalyzeModal } from './components/RecordAnalyzeModal';
import { ExportDopeSheetModal } from './components/ExportDopeSheetModal';
import { LearnEducationHub } from './components/LearnEducationHub';
import { FlutterStudioInspector } from './components/FlutterStudioInspector';

const STORAGE_SESSIONS_KEY = 'syncify_sessions_v1';
const STORAGE_THEME_KEY = 'syncify_lipsync_dark_v1';
const STORAGE_FPS_KEY = 'syncify_lipsync_fps_v1';

export default function App() {
  const [activeNav, setActiveNav] = useState<'projects' | 'player' | 'learn' | 'code' | 'settings'>('projects');

  const [sessions, setSessions] = useState<LipSyncSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SESSIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {

    }
    return INITIAL_SESSIONS;
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return INITIAL_SESSIONS[0].id;
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [defaultFps, setDefaultFps] = useState<FpsRate>(() => {
    try {
      const val = Number(localStorage.getItem(STORAGE_FPS_KEY));
      return val === 30 ? 30 : 24;
    } catch {
      return 24;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [fpsFilter, setFpsFilter] = useState<'all' | 24 | 30>('all');
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isGlobalDragActive, setIsGlobalDragActive] = useState(false);
  const [dropNotice, setDropNotice] = useState<string | null>(null);
  const importJsonInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, String(darkMode));
    } catch { }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(sessions));
    } catch { }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FPS_KEY, String(defaultFps));
    } catch { }
  }, [defaultFps]);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) || sessions[0] || INITIAL_SESSIONS[0];

  const handleUpdateSession = (updated: LipSyncSession) => {
    setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleSessionCreated = (newSession: LipSyncSession) => {
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setIsRecordModalOpen(false);
    setActiveNav('player');
  };

  const handleDeleteSession = (id: string) => {
    if (sessions.length <= 1) return;
    const next = sessions.filter((s) => s.id !== id);
    setSessions(next);
    if (activeSessionId === id) {
      setActiveSessionId(next[0].id);
    }
  };

  const importDroppedOrPickedFile = (file: File) => {
    if (file.name.toLowerCase().endsWith('.json') || file.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const sessionObj: LipSyncSession = parsed.session || parsed;
          if (sessionObj && sessionObj.name && Array.isArray(sessionObj.keys)) {
            const imported: LipSyncSession = {
              ...sessionObj,
              id: `imported-${Date.now()}`,
              createdAt: sessionObj.createdAt || 'Imported Today',
              character: sessionObj.character || 'kai',
              waveform: sessionObj.waveform || INITIAL_SESSIONS[0].waveform,
            };
            setSessions((prev) => [imported, ...prev]);
            setActiveSessionId(imported.id);
            setActiveNav('player');
            setDropNotice(`Loaded session "${imported.name}"`);
            window.setTimeout(() => setDropNotice(null), 3200);
          }
        } catch {

        }
      };
      reader.readAsText(file);
      return;
    }

    if (
      file.type.startsWith('audio/') ||
      /\.(wav|mp3|ogg|m4a|webm)$/i.test(file.name)
    ) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
      const generatedWave: number[] = [];
      for (let i = 0; i < 32; i++) {
        const seed = (file.name.charCodeAt(i % file.name.length) * (i + 5)) % 100;
        generatedWave.push(Number(Math.max(0.08, Math.min(0.95, seed / 100)).toFixed(2)));
      }
      const dur = 3.6;
      const defaultScript = cleanName || 'Hello! Kumusta ka?';
      const url = URL.createObjectURL(file);
      import('./utils/lipSyncEngine').then(({ generateLipSyncTrack }) => {
        const keys = generateLipSyncTrack({
          durationSec: dur,
          fps: defaultFps,
          approach: 'phonetic',
          waveform: generatedWave,
          script: defaultScript,
          language: 'en',
          anticipationFrames: 1,
        });
        const newSession: LipSyncSession = {
          id: `drop-${Date.now()}`,
          name: cleanName || 'Dropped Voice Clip',
          fileName: file.name,
          createdAt: 'Just Now',
          durationSec: dur,
          fps: defaultFps,
          approach: 'phonetic',
          language: 'en',
          script: defaultScript,
          consentGranted: true,
          character: 'kai',
          waveform: generatedWave,
          keys,
          audioDataUrl: url,
        };
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
        setActiveNav('player');
        setDropNotice(`Analyzed "${file.name}" at ${defaultFps} fps`);
        window.setTimeout(() => setDropNotice(null), 3200);
      });
    }
  };

  const handleImportSessionJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importDroppedOrPickedFile(file);
  };

  const filteredSessions = sessions.filter((s) => {
    if (fpsFilter !== 'all' && s.fps !== fpsFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.fileName.toLowerCase().includes(q) ||
      s.script.toLowerCase().includes(q)
    );
  });

  return (
    <div
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          if (!isGlobalDragActive) setIsGlobalDragActive(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) {
          setIsGlobalDragActive(false);
        }
      }}
      onDrop={(e) => {
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          e.preventDefault();
          setIsGlobalDragActive(false);
          importDroppedOrPickedFile(e.dataTransfer.files[0]);
        }
      }}
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 relative"
    >
      {isGlobalDragActive && (
        <div className="fixed inset-4 z-50 pointer-events-none rounded-3xl border-2 border-dashed border-blue-600 bg-blue-950/70 backdrop-blur-xs flex items-center justify-center text-center p-6">
          <div className="space-y-2 max-w-md">
            <Upload className="w-10 h-10 text-blue-400 mx-auto" />
            <div className="text-lg font-bold text-white">
              Drop Audio (.WAV / .MP3) or Session (.JSON) to Load
            </div>
            <div className="text-xs text-blue-200">
              Automatically maps phonemes to the 9 Preston Blair &amp; Rhubarb mouth shapes at {defaultFps} fps
            </div>
          </div>
        </div>
      )}

      {dropNotice && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold shadow-lg"
        >
          {dropNotice}
        </div>
      )}

      <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-6 py-3.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <a
          href="#projects"
          onClick={(e) => {
            e.preventDefault();
            setActiveNav('projects');
          }}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 font-display"
        >
          <img
            src="/assets/Syncify_Black.png"
            alt="Logo"
            className="h-7 w-auto object-contain dark:invert"
          />
          <span>Syncify</span>
        </a>

        <nav
          aria-label="Main Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <button
            type="button"
            onClick={() => setActiveNav('projects')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${activeNav === 'projects'
              ? 'border-blue-600 text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            Projects ({sessions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('player')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${activeNav === 'player'
              ? 'border-blue-600 text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            Lip Sync Player
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('learn')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${activeNav === 'learn'
              ? 'border-blue-600 text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            Learn &amp; Mouth Chart
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('code')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${activeNav === 'code'
              ? 'border-blue-600 text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            Source Code
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('settings')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${activeNav === 'settings'
              ? 'border-blue-600 text-slate-900 dark:text-white font-semibold'
              : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            Settings
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsRecordModalOpen(true)}
            className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New Session</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {activeNav === 'projects' && (
          <div className="space-y-8">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                  Create natural character lip movements from voice recordings.
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Record or import voice clips, map audio waveforms and scripts to the 9 Preston Blair &amp; Rhubarb visemes at 24 or 30 fps, scrub frame-by-frame, and export synchronized exposure sheets.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(true)}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Recording Session</span>
                </button>

                <input
                  ref={importJsonInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportSessionJson}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => importJsonInputRef.current?.click()}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-2 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Open Session (JSON)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveNav('learn')}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-2 transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Mouth Chart &amp; Quiz</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    My Saved Sessions ({filteredSessions.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Select a session to open or edit below.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search sessions..."
                      aria-label="Search saved sessions"
                      className="pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    {(['all', 24, 30] as const).map((f) => (
                      <button
                        key={String(f)}
                        type="button"
                        onClick={() => setFpsFilter(f)}
                        className={`px-3 py-1 text-xs font-mono font-semibold rounded-lg transition-colors ${fpsFilter === f
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                          }`}
                      >
                        {f === 'all' ? 'All FPS' : `${f} fps`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredSessions.map((s) => {
                  const isCurrent = s.id === activeSession.id;
                  const totalFrames = timeToFrame(s.durationSec, s.fps);
                  return (
                    <div
                      key={s.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${isCurrent
                        ? 'bg-white dark:bg-slate-900 border-blue-600 ring-2 ring-blue-500/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSessionId(s.id);
                              setActiveNav('player');
                            }}
                            className="text-left group"
                          >
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              {s.name}
                            </h3>
                          </button>

                          {sessions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSession(s.id)}
                              aria-label={`Delete session ${s.name}`}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums flex flex-wrap items-center gap-1.5">
                          <span>00:0{s.durationSec.toFixed(1)}s</span>
                          <span aria-hidden="true">·</span>
                          <span>{s.fps} fps</span>
                          <span aria-hidden="true">·</span>
                          <span>{totalFrames}f</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans">{s.createdAt}</span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1 italic">
                          &ldquo;{s.script}&rdquo;
                        </p>

                        <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
                          {s.keys.slice(0, 14).map((k, idx) => (
                            <div
                              key={idx}
                              style={{
                                backgroundColor: VISEME_CHART[k.viseme].colorHex,
                                flex: 1,
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {s.keys.length} keys · {s.approach}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSessionId(s.id);
                            setActiveNav('player');
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Open Player</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <LipSyncPlayerWorkspace
                session={activeSession}
                onUpdateSession={handleUpdateSession}
                onOpenExport={() => setIsExportModalOpen(true)}
              />
            </div>
          </div>
        )}

        {activeNav === 'player' && (
          <LipSyncPlayerWorkspace
            session={activeSession}
            onUpdateSession={handleUpdateSession}
            onOpenExport={() => setIsExportModalOpen(true)}
          />
        )}

        {activeNav === 'learn' && <LearnEducationHub />}

        {activeNav === 'code' && <FlutterStudioInspector />}

        {activeNav === 'settings' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Appearance &amp; Default Frame Rate
                </h2>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      Appearance Theme (Light / Dark Mode)
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      High-contrast dark slate studio mode or daylight paper mode (persisted in SharedPreferences / localStorage).
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDarkMode((d) => !d)}
                    className="min-h-[48px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                    <span>{darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      Default New Session Frame Rate (FPS)
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Used when creating new recordings: 24 fps (film/2D animation) or 30 fps (broadcast/3D game video).
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                    {([24, 30] as FpsRate[]).map((fps) => (
                      <button
                        key={fps}
                        type="button"
                        onClick={() => setDefaultFps(fps)}
                        className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${defaultFps === fps
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-400'
                          }`}
                      >
                        {fps} fps
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    About Lip Sync Analysis Approaches &amp; Stated Limitations
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white">
                    Approach A: Amplitude-Based
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">
                    Measures dBFS loudness every frame (<code className="font-mono">((db + 50)/50).clamp(0,1)</code>) and maps silent → Rest, soft → E, medium → O, loud → A/I.
                  </p>
                  <p className="text-amber-700 dark:text-amber-300 font-medium">
                    Limits: Cannot tell vowels apart (O vs. E) or detect M/B/P closures, F/V, or L. Background noise opens the mouth.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white">
                    Approach B: STT / Script + Phonemes → Visemes
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">
                    Splits words into phonemes using English dictionary &amp; Filipino/Hiligaynon letter-to-sound rules, mapping to all 9 Preston Blair shapes.
                  </p>
                  <p className="text-amber-700 dark:text-amber-300 font-medium">
                    Limits: On-device speech recognition gives words without word timestamps; accuracy depends on noise/language; manual key correction may be needed.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white">
                    Approach C: Cloud API Alignment
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">
                    Aligns phoneme timestamps over server proxy only when opted in.
                  </p>
                  <p className="text-amber-700 dark:text-amber-300 font-medium">
                    Limits: Needs internet; audio leaves the device (asks user consent first); never embeds secret API keys in the APK.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center h-12 px-1"
      >
        <button
          type="button"
          onClick={() => setActiveNav('projects')}
          className={`min-h-[44px] flex flex-col items-center justify-center text-[10px] font-medium ${activeNav === 'projects'
            ? 'text-blue-600 dark:text-blue-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
            }`}
        >
          <FolderOpen className="w-4 h-4" />
          <span>Projects</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('player')}
          className={`min-h-[44px] flex flex-col items-center justify-center text-[10px] font-medium ${activeNav === 'player'
            ? 'text-blue-600 dark:text-blue-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
            }`}
        >
          <Layers className="w-4 h-4" />
          <span>Player</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('learn')}
          className={`min-h-[44px] flex flex-col items-center justify-center text-[10px] font-medium ${activeNav === 'learn'
            ? 'text-blue-600 dark:text-blue-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
            }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Learn</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('code')}
          className={`min-h-[44px] flex flex-col items-center justify-center text-[10px] font-medium ${activeNav === 'code'
            ? 'text-blue-600 dark:text-blue-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
            }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Code</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('settings')}
          className={`min-h-[44px] flex flex-col items-center justify-center text-[10px] font-medium ${activeNav === 'settings'
            ? 'text-blue-600 dark:text-blue-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
            }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Settings</span>
        </button>
      </nav>

      <RecordAnalyzeModal
        isOpen={isRecordModalOpen}
        defaultFps={defaultFps}
        onClose={() => setIsRecordModalOpen(false)}
        onSessionCreated={handleSessionCreated}
      />

      <ExportDopeSheetModal
        isOpen={isExportModalOpen}
        session={activeSession}
        onClose={() => setIsExportModalOpen(false)}
      />
    </div>
  );
}
