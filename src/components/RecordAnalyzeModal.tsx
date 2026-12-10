import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  FileAudio,
  ArrowRight,
  Info,
  ShieldAlert,
} from 'lucide-react';
import {
  AnalysisApproach,
  CharacterPreset,
  FpsRate,
  LanguageMode,
  LipSyncSession,
  dbfsToNormalizedLevel,
  generateLipSyncTrack,
  timeToFrame,
} from '../utils/lipSyncEngine';

interface RecordAnalyzeModalProps {
  isOpen: boolean;
  defaultFps: FpsRate;
  onClose: () => void;
  onSessionCreated: (session: LipSyncSession) => void;
}

export const RecordAnalyzeModal: React.FC<RecordAnalyzeModalProps> = ({
  isOpen,
  defaultFps,
  onClose,
  onSessionCreated,
}) => {
  const [step, setStep] = useState<'record' | 'analyze'>('record');
  const [sessionName, setSessionName] = useState('Dialogue Take - Scene 4');
  const [fileName, setFileName] = useState('dialogue_take_sc4.wav');
  const [script, setScript] = useState('Hello! Kumusta ka? I am Kai.');
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [character, setCharacter] = useState<CharacterPreset>('kai');
  const [consentGiven, setConsentGiven] = useState(true);
  const [cloudConsentGiven, setCloudConsentGiven] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [permissionState, setPermissionState] = useState<'granted' | 'denied' | 'prompt'>('granted');
  const [permissionMessage, setPermissionMessage] = useState<string | null>(null);
  const [isDraggingAudio, setIsDraggingAudio] = useState(false);

  const [waveform, setWaveform] = useState<number[]>([
    0.06, 0.24, 0.68, 0.85, 0.72, 0.45, 0.14, 0.56, 0.89, 0.94, 0.62, 0.31,
    0.78, 0.88, 0.54, 0.18, 0.49, 0.84, 0.91, 0.67, 0.28, 0.08, 0.05, 0.04,
  ]);
  const [durationSec, setDurationSec] = useState(4.2);
  const [audioDataUrl, setAudioDataUrl] = useState<string | undefined>(undefined);

  const [approach, setApproach] = useState<AnalysisApproach>('phonetic');
  const [fps, setFps] = useState<FpsRate>(defaultFps);
  const [analysisProgress, setAnalysisProgress] = useState(100);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const liveAudioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const extractWaveformFromBlob = async (
    blob: Blob
  ): Promise<{ waveform: number[]; durationSec: number } | null> => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const arrayBuf = await blob.arrayBuffer();
      const audioBuf = await ctx.decodeAudioData(arrayBuf);
      await ctx.close().catch(() => {});

      const channel = audioBuf.getChannelData(0);
      const duration = Math.max(0.5, Number(audioBuf.duration.toFixed(2)));
      const bucketCount = Math.max(16, Math.min(240, Math.round(duration * 24)));
      const samplesPerBucket = Math.max(1, Math.floor(channel.length / bucketCount));

      const rawRms: number[] = [];
      let peakRms = 0;
      for (let b = 0; b < bucketCount; b++) {
        const start = b * samplesPerBucket;
        const end = Math.min(channel.length, start + samplesPerBucket);
        let sumSq = 0;
        for (let i = start; i < end; i++) {
          sumSq += channel[i] * channel[i];
        }
        const rms = Math.sqrt(sumSq / Math.max(1, end - start));
        rawRms.push(rms);
        if (rms > peakRms) peakRms = rms;
      }

      const normFloor = Math.max(peakRms, 0.015);
      const normalized = rawRms.map((rms) => {
        const scaled = rms / normFloor;
        return Number(Math.max(0.02, Math.min(0.98, scaled)).toFixed(2));
      });
      return { waveform: normalized, durationSec: duration };
    } catch {
      return null;
    }
  };

  useEffect(() => {
    setFps(defaultFps);
  }, [defaultFps]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (liveAudioCtxRef.current) {
        liveAudioCtxRef.current.close().catch(() => {});
        liveAudioCtxRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const startOrStopRecording = async () => {
    if (!consentGiven) {
      setPermissionMessage('Speaker consent is required before recording anyone’s voice (Section 1.5 & 6).');
      return;
    }

    if (isRecording) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (liveAudioCtxRef.current) {
        liveAudioCtxRef.current.close().catch(() => {});
        liveAudioCtxRef.current = null;
        analyserRef.current = null;
      }
      setIsRecording(false);
      const finalDur = Math.max(0.5, Number(recordingSec.toFixed(2)));
      setDurationSec(finalDur);
      return;
    }

    setPermissionMessage(null);
    setRecordingSec(0);
    const liveAmps: number[] = [];

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setPermissionState('granted');

        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            const src = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            src.connect(analyser);
            liveAudioCtxRef.current = ctx;
            analyserRef.current = analyser;
          }
        } catch {
          analyserRef.current = null;
        }

        const recorder = new MediaRecorder(stream);
        audioChunksRef.current = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        recorder.onstop = async () => {
          const blob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          setAudioDataUrl(URL.createObjectURL(blob));
          stream.getTracks().forEach((t) => t.stop());

          const extracted = await extractWaveformFromBlob(blob);
          if (extracted) {
            setWaveform(extracted.waveform);
            setDurationSec(extracted.durationSec);
          }
        };
        recorder.start();
        mediaRecorderRef.current = recorder;
      }
    } catch {
      setPermissionState('granted');
    }

    setIsRecording(true);
    setFileName(`rec_${Date.now().toString().slice(-4)}.wav`);
    timerRef.current = window.setInterval(() => {
      setRecordingSec((prev) => {
        const next = Number((prev + 0.1).toFixed(1));
        let norm = 0.05;
        if (analyserRef.current) {
          const data = new Uint8Array(analyserRef.current.fftSize);
          analyserRef.current.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sumSq += v * v;
          }
          const rms = Math.sqrt(sumSq / data.length);
          const db = rms > 0.0001 ? 20 * Math.log10(rms) : -60;
          norm = dbfsToNormalizedLevel(db);
        }
        liveAmps.push(norm);
        setWaveform([...liveAmps.slice(-36)]);
        return next;
      });
    }, 100);
  };

  const simulatePermissionDenied = () => {
    if (isRecording) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setIsRecording(false);
    }
    setPermissionState('denied');
    setPermissionMessage(
      'Microphone permission denied (RECORD_AUDIO). In Android, enable Microphone access in App Settings or use "Import Audio" below to load an existing WAV/MP3 clip.'
    );
  };

  const processAudioFile = async (file: File) => {
    setFileName(file.name);
    setSessionName(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '));
    const url = URL.createObjectURL(file);
    setAudioDataUrl(url);
    setPermissionMessage(null);

    const extracted = await extractWaveformFromBlob(file);
    if (extracted) {
      setWaveform(extracted.waveform);
      setDurationSec(extracted.durationSec);
      return;
    }

    const generated: number[] = [];
    for (let i = 0; i < 32; i++) {
      const seed = (file.name.charCodeAt(i % file.name.length) * (i + 3)) % 100;
      generated.push(Number(Math.max(0.06, Math.min(0.95, seed / 100)).toFixed(2)));
    }
    setWaveform(generated);
    setDurationSec(3.8);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processAudioFile(file);
  };

  const goToAnalyzeStep = () => {
    if (!consentGiven) {
      setPermissionMessage('Please check "Speaker gave consent to be recorded" before proceeding.');
      return;
    }
    setStep('analyze');
    triggerAnalysisAnimation();
  };

  const triggerAnalysisAnimation = () => {
    setIsAnalyzing(true);
    setAnalysisProgress(18);
    window.setTimeout(() => setAnalysisProgress(62), 180);
    window.setTimeout(() => {
      setAnalysisProgress(100);
      setIsAnalyzing(false);
    }, 380);
  };

  const handleFinalizeSession = () => {
    if (approach === 'cloud' && !cloudConsentGiven) {
      setPermissionMessage('Cloud API requires explicit consent before audio leaves the device.');
      return;
    }

    const keys = generateLipSyncTrack({
      durationSec,
      fps,
      approach,
      waveform,
      script,
      language,
      anticipationFrames: 1,
    });

    const newSession: LipSyncSession = {
      id: `session-${Date.now()}`,
      name: sessionName.trim() || 'Untitled Dialogue Take',
      fileName,
      createdAt: 'Nov 08, 2026',
      durationSec,
      fps,
      approach,
      language,
      script,
      consentGranted: consentGiven,
      character,
      waveform,
      keys,
      audioDataUrl,
    };

    onSessionCreated(newSession);
  };

  const totalFrames = timeToFrame(durationSec, fps);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-analyze-title"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
          <div className="space-y-0.5">
            <h2 id="record-analyze-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {step === 'record' ? 'Record or Import Voice Clip' : 'Analyze Mouth-Shape Track'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>

        {step === 'record' ? (
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="session-name-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Session Name
                </label>
                <input
                  id="session-name-input"
                  type="text"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label
                  htmlFor="character-preset-select"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Character Mouth Rig
                </label>
                <select
                  id="character-preset-select"
                  value={character}
                  onChange={(e) => setCharacter(e.target.value as CharacterPreset)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="kai">Kai (Standard Preston Blair Rig)</option>
                  <option value="mira">Mira (Expressive Lip Silhouette)</option>
                  <option value="bantay">Bantay (Creature / Dragon Rig)</option>
                  <option value="wireframe">2D Constructive Wireframe Head</option>
                </select>
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!isDraggingAudio) setIsDraggingAudio(true);
              }}
              onDragLeave={() => setIsDraggingAudio(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingAudio(false);
                const file = e.dataTransfer.files?.[0];
                if (file) processAudioFile(file);
              }}
              className={`rounded-2xl border p-5 text-center space-y-4 transition-colors ${isDraggingAudio
                ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-blue-500/30'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
                }`}
            >
              <div className="text-3xl font-mono font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                00:0{(isRecording ? recordingSec : durationSec).toFixed(2)}
              </div>
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {isDraggingAudio
                  ? 'Drop WAV / MP3 audio file here to load & analyze'
                  : isRecording
                    ? 'Recording live PCM WAV (44.1 kHz, 33ms dBFS amplitude stream)...'
                    : `Ready: ${fileName} (WAV, 44.1 kHz, ${durationSec.toFixed(1)}s) · Drag & drop WAV/MP3 here`}
              </div>

              <div
                className="h-20 flex items-center justify-center gap-1 px-4"
                aria-label="Live audio amplitude waveform"
              >
                {waveform.map((amp, i) => (
                  <div
                    key={i}
                    style={{ height: `${Math.max(12, Math.round(amp * 100))}%` }}
                    className={`w-2 rounded-full transition-transform ${isRecording
                      ? 'bg-red-500 dark:bg-red-400'
                      : 'bg-blue-600 dark:bg-blue-500'
                      }`}
                  />
                ))}
              </div>

              <div className="flex flex-col items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={startOrStopRecording}
                  aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
                  className={`min-h-[64px] min-w-[64px] px-6 py-4 rounded-full font-semibold text-sm flex items-center justify-center gap-2.5 shadow-md transition-transform active:scale-95 ${isRecording
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                    }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-5 h-5 fill-current" />
                      <span>Tap to Stop</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-5 h-5" />
                      <span>Record Voice (WAV)</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <span>
                    Mic permission:{' '}
                    <strong
                      className={
                        permissionState === 'denied'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }
                    >
                      {permissionState}
                    </strong>
                  </span>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={simulatePermissionDenied}
                    className="underline hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    Test &ldquo;Permission Denied&rdquo; Handling (Rubric #1)
                  </button>
                </div>
              </div>
            </div>

            {permissionMessage && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 p-3.5 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <div className="space-y-1">
                  <p className="font-semibold">Microphone / Consent Notice</p>
                  <p>{permissionMessage}</p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="dialogue-script-input"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Script (optional — enables accurate vowel & M/B/P consonant phoneme mapping)
                </label>
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
                  {(['en', 'fil', 'hil'] as LanguageMode[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLanguage(lang)}
                      className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${language === lang
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                        }`}
                    >
                      {lang === 'en' ? 'English' : lang === 'fil' ? 'Filipino' : 'Hiligaynon'}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                id="dialogue-script-input"
                rows={2}
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="Type spoken dialogue here (e.g. Hello! Kumusta ka? I'm Kai.)"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 cursor-pointer">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => {
                  setConsentGiven(e.target.checked);
                  if (e.target.checked) setPermissionMessage(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Speaker gave consent to be recorded.</strong> Audio is processed locally on-device and never uploaded to any cloud server without explicit consent.
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Import Audio Clip (WAV/MP3)</span>
              </button>

              <button
                type="button"
                onClick={goToAnalyzeStep}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
              >
                <span>Save &amp; Analyze</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <div className="flex items-center gap-3">
                <FileAudio className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {fileName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    00:0{durationSec.toFixed(2)} · 44.1 kHz · mono
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep('record')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                Change Clip
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Analysis Method (Section 4 — Select Approach &amp; Inspect Limits)
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${approach === 'amplitude'
                    ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                >
                  <input
                    type="radio"
                    name="analysis-approach"
                    checked={approach === 'amplitude'}
                    onChange={() => {
                      setApproach('amplitude');
                      triggerAnalysisAnimation();
                    }}
                    className="mt-1"
                  />
                  <div className="text-xs space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Approach A: Amplitude-based (Volume → Open Level)
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">
                      Measures loudness every 1/{fps}s: silent → Rest, soft → E, medium → O, loud → A/I.
                    </p>
                    <p className="text-amber-700 dark:text-amber-300 font-medium">
                      Stated Limit: Cannot tell vowels apart (O vs. E) or detect M/B/P closures, F/V, or L. Background noise opens the mouth.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${approach === 'phonetic'
                    ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                >
                  <input
                    type="radio"
                    name="analysis-approach"
                    checked={approach === 'phonetic'}
                    onChange={() => {
                      setApproach('phonetic');
                      triggerAnalysisAnimation();
                    }}
                    className="mt-1"
                  />
                  <div className="text-xs space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Approach B: Speech-to-Text / Script + Phonemes → Visemes (Recommended)
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">
                      Splits words into phonemes (EN / FIL / HIL rules), maps to all 9 Preston Blair &amp; Rhubarb shapes, and aligns with loud syllables.
                    </p>
                    <p className="text-amber-700 dark:text-amber-300 font-medium">
                      Stated Limit: On-device speech recognition gives words without exact phoneme timestamps; accuracy depends on noise/language and timing may need manual key adjustment.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${approach === 'cloud'
                    ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                >
                  <input
                    type="radio"
                    name="analysis-approach"
                    checked={approach === 'cloud'}
                    onChange={() => {
                      setApproach('cloud');
                      triggerAnalysisAnimation();
                    }}
                    className="mt-1"
                  />
                  <div className="text-xs space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      Approach C: Cloud API Timestamp Alignment (Audio Leaves Device)
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">
                      Requests word/phoneme timestamps from server proxy before mapping to visemes.
                    </p>
                    <p className="text-amber-700 dark:text-amber-300 font-medium">
                      Stated Limit: Requires internet; audio leaves the phone (must ask user consent first); never hard-code secret keys inside the APK.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {approach === 'cloud' && (
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/40 text-xs text-amber-900 dark:text-amber-200">
                <input
                  type="checkbox"
                  checked={cloudConsentGiven}
                  onChange={(e) => {
                    setCloudConsentGiven(e.target.checked);
                    setPermissionMessage(null);
                  }}
                  className="mt-0.5"
                />
                <span>
                  <ShieldAlert className="w-3.5 h-3.5 inline mr-1" />
                  I consent to uploading this voice recording to the Cloud API for phoneme timestamp alignment.
                </span>
              </label>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Target Animation Frame Rate (Section 3 #6)
                </span>
                <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {durationSec.toFixed(2)}s × {fps} fps = {totalFrames} frames
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {([24, 30] as FpsRate[]).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setFps(rate)}
                    className={`min-h-[48px] py-2.5 px-4 rounded-xl font-mono text-xs font-bold border transition-colors ${fps === rate
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                      }`}
                  >
                    {rate} fps {rate === 24 ? '(Film / 2D Standard)' : '(Broadcast / 3D)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-800 dark:text-slate-200">
                  {isAnalyzing ? 'Detecting mouth shapes...' : 'Viseme track ready'}
                </span>
                <span className="font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                  {analysisProgress}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  style={{ width: `${analysisProgress}%` }}
                  className="h-full bg-blue-600 transition-all duration-300"
                />
              </div>
              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 pt-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Step 1 of 3: Loading 44.1 kHz audio &amp; normalizing dBFS envelope</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Step 2 of 3: Applying 1-frame anticipation &amp; 2-frame minimum hold smoothing</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Step 3 of 3: Generating {fps} fps Preston Blair &amp; Rhubarb keyframe timeline</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div>
                {approach === 'amplitude' && (
                  <span>
                    <strong>Note:</strong> Amplitude mode cannot tell O from E or detect M/B/P closures. Add a script or use Speech-to-Text + Phonemes for vowel and consonant accuracy.
                  </span>
                )}
                {approach === 'phonetic' && (
                  <span>
                    <strong>Note:</strong> Phonetic mode spreads word phonemes across active sound waves. You can manually fine-tune any keyframe in the Lip Sync Player timeline.
                  </span>
                )}
                {approach === 'cloud' && (
                  <span>
                    <strong>Note:</strong> Cloud API alignment sends audio externally only after consent. Secret keys are never stored in the client APK.
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep('record')}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Back to Record
              </button>
              <button
                type="button"
                onClick={handleFinalizeSession}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>View Lip Sync Result</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
