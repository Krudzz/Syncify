import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Lightbulb,
  Share2,
  Camera,
  CameraOff,
  Sliders,
  Plus,
  Trash2,
  Upload,
  GripHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CharacterPreset,
  FpsRate,
  LipSyncSession,
  VISEME_CHART,
  VISEME_LIST,
  VisemeId,
  VisemeKey,
  frameToTime,
  getActiveKeyAtFrame,
  timeToFrame,
} from '../utils/lipSyncEngine';
import { VisemeMouthSvg } from './VisemeMouthSvg';
import { soundSynth } from '../utils/soundSynth';

interface LipSyncPlayerWorkspaceProps {
  session: LipSyncSession;
  onUpdateSession: (updated: LipSyncSession) => void;
  onOpenExport: () => void;
}

export const LipSyncPlayerWorkspace: React.FC<LipSyncPlayerWorkspaceProps> = ({
  session,
  onUpdateSession,
  onOpenExport,
}) => {
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0.75);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 0.5 | 0.25>(1);
  const [loopEnabled, setLoopEnabled] = useState<boolean>(false);
  const [loopStartSec, setLoopStartSec] = useState<number>(0);
  const [loopEndSec, setLoopEndSec] = useState<number>(session.durationSec);
  const [mirrorCameraActive, setMirrorCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [customMouthMap, setCustomMouthMap] = useState<Partial<Record<VisemeId, string>>>({});
  const [selectedEditViseme, setSelectedEditViseme] = useState<VisemeId>('O');
  const [draggedViseme, setDraggedViseme] = useState<VisemeId | null>(null);
  const [dropTargetFrame, setDropTargetFrame] = useState<number | null>(null);
  const [isScrubbingTimeline, setIsScrubbingTimeline] = useState<boolean>(false);
  const [synthCueEnabled, setSynthCueEnabled] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const customImgInputRef = useRef<HTMLInputElement | null>(null);
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const lastSoundFrameRef = useRef<number>(-1);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    const initialTime = session.audioDataUrl ? 0 : Math.min(0.75, session.durationSec);
    setCurrentTimeSec(initialTime);
    setLoopStartSec(0);
    setLoopEndSec(session.durationSec);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = initialTime;
    }
  }, [session.id, session.durationSec, session.audioDataUrl]);

  const currentFrame = timeToFrame(currentTimeSec, session.fps);
  const totalFrames = Math.max(1, timeToFrame(session.durationSec, session.fps));
  const activeKey = getActiveKeyAtFrame(session.keys, currentFrame);
  const activeVisemeDef = VISEME_CHART[activeKey.viseme] || VISEME_CHART['Rest'];

  useEffect(() => {
    setSelectedEditViseme(activeKey.viseme);
  }, [activeKey.viseme]);

  useEffect(() => {
    if (!isPlaying) {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      lastFrameTimeRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
      }
      const elapsedSec = ((now - lastFrameTimeRef.current) / 1000) * playbackSpeed;
      lastFrameTimeRef.current = now;

      setCurrentTimeSec((prev) => {
        const next = prev + elapsedSec;
        const maxEnd = loopEnabled ? loopEndSec : session.durationSec;

        if (next >= maxEnd) {
          if (loopEnabled) {
            if (audioRef.current) {
              audioRef.current.currentTime = loopStartSec;
            }
            return loopStartSec;
          }
          setIsPlaying(false);
          return session.durationSec;
        }
        return Number(next.toFixed(3));
      });

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      lastFrameTimeRef.current = null;
    };
  }, [isPlaying, playbackSpeed, loopEnabled, loopStartSec, loopEndSec, session.durationSec]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !session.audioDataUrl) return;

    audio.playbackRate = playbackSpeed;
    if (isPlaying) {
      if (Math.abs(audio.currentTime - currentTimeSec) > 0.1) {
        audio.currentTime = Math.min(currentTimeSec, session.durationSec);
      }
      audio.play().catch(() => { });
    } else {
      audio.pause();
      if (Math.abs(audio.currentTime - currentTimeSec) > 0.05) {
        audio.currentTime = Math.min(currentTimeSec, session.durationSec);
      }
    }
  }, [isPlaying, playbackSpeed, session.audioDataUrl, session.durationSec]);

  useEffect(() => {
    if (!isPlaying && audioRef.current && session.audioDataUrl) {
      audioRef.current.currentTime = Math.min(currentTimeSec, session.durationSec);
    }
  }, [currentTimeSec, isPlaying, session.audioDataUrl, session.durationSec]);

  useEffect(() => {
    if (!isPlaying) return;
    if (session.audioDataUrl && !synthCueEnabled) return;
    if (activeKey.frame !== lastSoundFrameRef.current) {
      lastSoundFrameRef.current = activeKey.frame;
      soundSynth.playVisemeFormant(activeKey.viseme, 0.14);
    }
  }, [isPlaying, activeKey.frame, activeKey.viseme, session.audioDataUrl, synthCueEnabled]);

  const toggleMirrorCamera = async () => {
    if (mirrorCameraActive) {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop());
        cameraStreamRef.current = null;
      }
      setMirrorCameraActive(false);
      setCameraError(null);
      return;
    }

    setCameraError(null);
    setMirrorCameraActive(true);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        cameraStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        setCameraError('Webcam hardware not detected in this browser; displaying animator reference grid.');
      }
    } catch {
      setCameraError('Camera permission denied or no webcam available; displaying animator mirror guide.');
    }
  };

  useEffect(() => {
    return () => {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stepFrame = (deltaFrames: number) => {
    setIsPlaying(false);
    const targetFrame = Math.max(0, Math.min(totalFrames, currentFrame + deltaFrames));
    const targetTime = frameToTime(targetFrame, session.fps);
    setCurrentTimeSec(targetTime);
    const keyAtTarget = getActiveKeyAtFrame(session.keys, targetFrame);
    soundSynth.playVisemeFormant(keyAtTarget.viseme, 0.12);
  };

  const handleFpsChange = (newFps: FpsRate) => {
    if (newFps === session.fps) return;
    const rescaledKeys: VisemeKey[] = session.keys.map((k) => {
      const f = timeToFrame(k.timeSec, newFps);
      return {
        ...k,
        frame: f,
        timeSec: frameToTime(f, newFps),
      };
    });
    onUpdateSession({
      ...session,
      fps: newFps,
      keys: rescaledKeys,
    });
  };

  const handleCharacterChange = (newChar: CharacterPreset) => {
    onUpdateSession({
      ...session,
      character: newChar,
    });
  };

  const applyVisemeAtFrame = (viseme: VisemeId, targetFrame: number) => {
    const clampedFrame = Math.max(0, Math.min(totalFrames, targetFrame));
    setSelectedEditViseme(viseme);
    soundSynth.playVisemeFormant(viseme, 0.18);

    const def = VISEME_CHART[viseme];
    const existingIdx = session.keys.findIndex((k) => k.frame === clampedFrame);
    let updatedKeys: VisemeKey[];

    if (existingIdx >= 0) {
      updatedKeys = session.keys.map((k, idx) =>
        idx === existingIdx
          ? { ...k, viseme, rhubarb: def.rhubarb, note: k.note || 'edited' }
          : k
      );
    } else {
      const newKey: VisemeKey = {
        frame: clampedFrame,
        timeSec: frameToTime(clampedFrame, session.fps),
        viseme,
        rhubarb: def.rhubarb,
        note: 'dropped key',
        amplitude: activeKey.amplitude || 0.6,
      };
      updatedKeys = [...session.keys, newKey].sort((a, b) => a.frame - b.frame);
    }

    onUpdateSession({
      ...session,
      keys: updatedKeys,
    });
  };

  const handleApplyVisemeAtCurrentFrame = (viseme: VisemeId) => {
    applyVisemeAtFrame(viseme, currentFrame);
  };

  const getFrameFromClientX = (clientX: number): number => {
    const rect = timelineContainerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return currentFrame;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(ratio * totalFrames);
  };

  const handleTimelinePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsPlaying(false);
    setIsScrubbingTimeline(true);
    const frame = getFrameFromClientX(e.clientX);
    setCurrentTimeSec(frameToTime(frame, session.fps));
  };

  const handleTimelinePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingTimeline) return;
    const frame = getFrameFromClientX(e.clientX);
    setCurrentTimeSec(frameToTime(frame, session.fps));
  };

  const handleTimelinePointerUp = () => {
    setIsScrubbingTimeline(false);
  };

  const handleTimelineDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    const frame = getFrameFromClientX(e.clientX);
    setDropTargetFrame(frame);
  };

  const handleTimelineDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedViseme = (e.dataTransfer.getData('text/viseme') || draggedViseme) as VisemeId;
    const frame = getFrameFromClientX(e.clientX);
    setDropTargetFrame(null);
    setDraggedViseme(null);
    if (droppedViseme && VISEME_CHART[droppedViseme]) {
      setIsPlaying(false);
      setCurrentTimeSec(frameToTime(frame, session.fps));
      applyVisemeAtFrame(droppedViseme, frame);
    }
  };

  const handleDeleteCurrentKey = () => {
    if (currentFrame === 0 || session.keys.length <= 1) return;
    const filtered = session.keys.filter((k) => k.frame !== activeKey.frame || k.frame === 0);
    onUpdateSession({
      ...session,
      keys: filtered,
    });
  };

  const handleCustomMouthUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomMouthMap((prev) => ({
      ...prev,
      [activeKey.viseme]: url,
    }));
  };

  const togglePlayback = () => {
    if (!isPlaying) {
      const maxEnd = loopEnabled ? loopEndSec : session.durationSec;
      if (currentTimeSec >= maxEnd - 0.02) {
        const start = loopEnabled ? loopStartSec : 0;
        setCurrentTimeSec(start);
        if (audioRef.current) {
          audioRef.current.currentTime = start;
        }
      }
    }
    setIsPlaying((p) => !p);
  };

  const cycleSpeed = () => {
    setPlaybackSpeed((prev) => (prev === 1 ? 0.5 : prev === 0.5 ? 0.25 : 1));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Active Session · {session.fileName} · {session.createdAt}
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {session.name}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="sr-only" htmlFor="player-character-select">
            Character Preset
          </label>
          <select
            id="player-character-select"
            value={session.character}
            onChange={(e) => handleCharacterChange(e.target.value as CharacterPreset)}
            className="min-h-[44px] px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
          >
            <option value="kai">Rig: Kai (Default)</option>
            <option value="mira">Rig: Mira</option>
            <option value="bantay">Rig: Bantay (Dragon)</option>
            <option value="wireframe">Rig: Wireframe Head</option>
          </select>

          <div
            className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl"
            role="group"
            aria-label="Frame rate selector"
          >
            {([24, 30] as FpsRate[]).map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => handleFpsChange(rate)}
                className={`min-h-[36px] px-3 py-1 text-xs font-mono font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${session.fps === rate
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                {rate} fps
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleMirrorCamera}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${mirrorCameraActive
              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
          >
            {mirrorCameraActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
            <span>{mirrorCameraActive ? 'Hide Mirror Cam' : 'Mirror Camera'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Share2 className="w-4 h-4" />
            <span>Export Dope Sheet</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Preston Blair Shape: </span>
              <strong className="text-slate-900 dark:text-white font-mono">{activeVisemeDef.id}</strong>
              <span className="mx-1.5">·</span>
              <span>Rhubarb Code: </span>
              <strong className="text-slate-900 dark:text-white font-mono">{activeVisemeDef.rhubarb}</strong>
            </div>

            <div
              style={{ backgroundColor: activeVisemeDef.colorHex }}
              className="px-3 py-1 rounded-lg text-white font-mono font-bold text-sm shadow-xs"
              data-testid="active-viseme-indicator"
            >
              {activeVisemeDef.id} (Rhubarb {activeVisemeDef.rhubarb})
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onDrop={(e) => {
              const file = e.dataTransfer.files?.[0];
              if (file && file.type.startsWith('image/')) {
                e.preventDefault();
                e.stopPropagation();
                const url = URL.createObjectURL(file);
                setCustomMouthMap((prev) => ({
                  ...prev,
                  [activeKey.viseme]: url,
                }));
              }
            }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6 py-4 bg-slate-50 dark:bg-slate-950/70 rounded-2xl border border-slate-200/70 dark:border-slate-800/80 px-4"
          >
            <div className="flex flex-col items-center">
              <VisemeMouthSvg
                viseme={activeKey.viseme}
                character={session.character}
                size={200}
                showFace={true}
                customImageUrl={customMouthMap[activeKey.viseme]}
              />
              <span className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                {activeVisemeDef.title} — {activeVisemeDef.typicalSounds}
              </span>
            </div>

            {mirrorCameraActive && (
              <div className="w-48 h-48 rounded-2xl border-2 border-blue-500/70 bg-slate-900 overflow-hidden relative flex flex-col items-center justify-center text-center p-3">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                {cameraError && (
                  <div className="absolute inset-0 bg-slate-900/95 p-3 flex flex-col items-center justify-center text-[11px] text-slate-200 space-y-2">
                    <Camera className="w-6 h-6 text-blue-400" />
                    <p>{cameraError}</p>
                    <p className="text-blue-300 font-mono">
                      Target mouth: {activeVisemeDef.id}
                    </p>
                  </div>
                )}
                <div className="absolute bottom-1.5 left-2 right-2 bg-black/70 text-white text-[10px] font-mono py-0.5 px-2 rounded">
                  Animator Reference Mirror
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 px-4 py-2.5 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200">
            <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div>
              <span className="font-semibold">Animator Tip ({activeVisemeDef.id}): </span>
              <span>{activeVisemeDef.animatorTip}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div
                className="text-2xl sm:text-3xl font-mono font-bold text-slate-900 dark:text-white tabular-nums"
                data-testid="player-current-time"
              >
                00:0{currentTimeSec.toFixed(3)}
              </div>
              <div
                className="text-xl sm:text-2xl font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums"
                data-testid="player-frame-readout"
              >
                Frame {currentFrame} @ {session.fps} fps
              </div>
            </div>
            <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              <span>
                frame = floor({currentTimeSec.toFixed(3)} × {session.fps}) = {currentFrame}
              </span>
              <span>
                Total: {totalFrames} frames ({session.durationSec.toFixed(1)}s)
              </span>
            </div>

            <div className="pt-1">
              <label htmlFor="timeline-scrub-slider" className="sr-only">
                Scrub audio timeline
              </label>
              <input
                id="timeline-scrub-slider"
                type="range"
                min={0}
                max={session.durationSec}
                step={0.01}
                value={currentTimeSec}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentTimeSec(Number(e.target.value));
                }}
                className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums mt-1">
                <span>0.00s (Frame 0)</span>
                <span>
                  {activeKey.note ? `Cue: ${activeKey.note}` : `Method: ${session.approach}`}
                </span>
                <span>
                  {session.durationSec.toFixed(2)}s (Frame {totalFrames})
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepFrame(-1)}
                aria-label="Previous Frame"
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1 text-xs font-mono font-semibold transition-colors"
              >
                <SkipBack className="w-4 h-4" />
                <span>-1f</span>
              </button>

              <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? 'Pause Playback' : 'Play Lip Sync'}
                className="min-h-[48px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{isPlaying ? 'Pause' : 'Play Sync'}</span>
              </button>

              <button
                type="button"
                onClick={() => stepFrame(1)}
                aria-label="Next Frame"
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1 text-xs font-mono font-semibold transition-colors"
              >
                <span>+1f</span>
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cycleSpeed}
                aria-label="Toggle playback speed"
                className="min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-mono font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Speed: {playbackSpeed}×
              </button>

              <button
                type="button"
                onClick={() => setLoopEnabled((l) => !l)}
                className={`min-h-[48px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${loopEnabled
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
              >
                <Repeat className="w-4 h-4" />
                <span>Loop</span>
              </button>

              {session.audioDataUrl && (
                <button
                  type="button"
                  onClick={() => setSynthCueEnabled((s) => !s)}
                  title="Toggle synthesized viseme tone cues alongside recorded voice"
                  className={`min-h-[48px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${synthCueEnabled
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                >
                  {synthCueEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>Synth Cue</span>
                </button>
              )}
            </div>
          </div>

          {session.audioDataUrl && (
            <audio
              ref={audioRef}
              src={session.audioDataUrl}
              preload="auto"
              className="hidden"
            />
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Frame-by-Frame Key Editor
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                Target: Frame {currentFrame}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tap or <strong>drag &amp; drop</strong> any Preston Blair / Rhubarb shape onto the timeline below to key{' '}
              <strong className="font-mono text-slate-900 dark:text-white">Frame {currentFrame}</strong>{' '}
              ({currentTimeSec.toFixed(3)}s).
            </p>

            <div className="grid grid-cols-3 gap-2 pt-1">
              {VISEME_LIST.map((v) => {
                const isSelected = activeKey.viseme === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/viseme', v.id);
                      e.dataTransfer.effectAllowed = 'copy';
                      setDraggedViseme(v.id);
                    }}
                    onDragEnd={() => {
                      setDraggedViseme(null);
                      setDropTargetFrame(null);
                    }}
                    onClick={() => handleApplyVisemeAtCurrentFrame(v.id)}
                    title={`Tap to set Frame ${currentFrame} to ${v.id}, or drag onto the timeline below`}
                    className={`min-h-[54px] p-2 rounded-xl border text-left transition-all flex flex-col justify-between cursor-grab active:cursor-grabbing ${isSelected
                      ? 'border-slate-900 dark:border-white ring-2 ring-blue-500/40 bg-slate-100 dark:bg-slate-800'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        style={{ backgroundColor: v.colorHex }}
                        className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold text-white"
                      >
                        {v.id}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
                        <GripHorizontal className="w-3 h-3 opacity-60" />
                        Rh:{v.rhubarb}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-1">
                      {v.typicalSounds.split('(')[0].trim()}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Custom Mouth Set Override ({activeKey.viseme})
              </span>
              {customMouthMap[activeKey.viseme] && (
                <button
                  type="button"
                  onClick={() =>
                    setCustomMouthMap((prev) => {
                      const next = { ...prev };
                      delete next[activeKey.viseme];
                      return next;
                    })
                  }
                  className="text-[11px] text-red-600 dark:text-red-400 hover:underline"
                >
                  Reset to Vector
                </button>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Upload or drag &amp; drop your own hand-drawn mouth image for shape <strong>{activeKey.viseme}</strong>.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <input
                ref={customImgInputRef}
                type="file"
                accept="image/*"
                onChange={handleCustomMouthUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => customImgInputRef.current?.click()}
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Drawing for {activeKey.viseme}</span>
              </button>

              <button
                type="button"
                onClick={handleDeleteCurrentKey}
                disabled={currentFrame === 0}
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-red-600 dark:text-red-400 disabled:opacity-40 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Key</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Timed Mouth-Shape Keys ({session.keys.length} keys)</span>
              <span className="font-mono text-[11px] text-slate-500">Click row to jump frame</span>
            </div>
            <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800">
              {session.keys.map((k, idx) => {
                const isCurrent = k.frame === activeKey.frame;
                const def = VISEME_CHART[k.viseme];
                return (
                  <button
                    key={`${k.frame}-${idx}`}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentTimeSec(k.timeSec);
                      soundSynth.playVisemeFormant(k.viseme, 0.14);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs font-mono tabular-nums flex items-center justify-between transition-colors ${isCurrent
                      ? 'bg-blue-50/90 dark:bg-blue-950/60 font-bold'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-14 text-slate-900 dark:text-white">F:{k.frame}</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {k.timeSec.toFixed(3)}s
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {k.note && (
                        <span className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                          {k.note}
                        </span>
                      )}
                      <span
                        style={{ backgroundColor: def.colorHex }}
                        className="px-2 py-0.5 rounded text-[11px] font-sans font-bold text-white"
                      >
                        {k.viseme} ({k.rhubarb})
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Viseme Keyframe Timeline &amp; Audio Envelope
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              · Frames 0–{totalFrames} ({session.fps} fps) · Drag shapes here or scrub playhead
            </span>
          </div>
          <div className="flex items-center gap-3">
            {dropTargetFrame !== null && (
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                Drop {draggedViseme || 'Viseme'} at Frame {dropTargetFrame}
              </span>
            )}
            <button
              type="button"
              onClick={() => handleApplyVisemeAtCurrentFrame(selectedEditViseme)}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Insert Key at Frame {currentFrame}</span>
            </button>
          </div>
        </div>

        <div
          ref={timelineContainerRef}
          onPointerDown={handleTimelinePointerDown}
          onPointerMove={handleTimelinePointerMove}
          onPointerUp={handleTimelinePointerUp}
          onPointerLeave={handleTimelinePointerUp}
          onDragOver={handleTimelineDragOver}
          onDragLeave={() => setDropTargetFrame(null)}
          onDrop={handleTimelineDrop}
          className={`relative pt-2 pb-6 select-none rounded-xl transition-colors ${dropTargetFrame !== null ? 'ring-2 ring-blue-500 bg-blue-50/30 dark:bg-blue-950/20' : ''
            }`}
        >
          <div
            style={{
              left: `${Math.min(100, Math.max(0, (currentTimeSec / session.durationSec) * 100))}%`,
            }}
            className="absolute top-0 bottom-2 w-0.5 bg-red-600 dark:bg-red-400 z-20 pointer-events-none"
          >
            <div className="-ml-2 -mt-1 w-4 h-4 rounded-full bg-red-600 dark:bg-red-400 border-2 border-white dark:border-slate-900 shadow-sm" />
          </div>

          <div className="h-10 mb-2 flex items-end gap-0.5 bg-slate-50 dark:bg-slate-950 px-1 py-1 rounded-t-xl border border-b-0 border-slate-200 dark:border-slate-800">
            {session.waveform.map((amp, i) => {
              const bucketTime = (i / session.waveform.length) * session.durationSec;
              const isPast = bucketTime <= currentTimeSec;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Jump to ${bucketTime.toFixed(2)} seconds`}
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentTimeSec(Number(bucketTime.toFixed(3)));
                  }}
                  style={{ height: `${Math.max(15, Math.round(amp * 100))}%` }}
                  className={`flex-1 rounded-xs transition-colors ${isPast
                    ? 'bg-blue-600 dark:bg-blue-500'
                    : 'bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                    }`}
                />
              );
            })}
          </div>

          <div className="h-12 w-full flex rounded-b-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
            {session.keys.map((key, idx) => {
              const nextKey = session.keys[idx + 1];
              const startFrame = key.frame;
              const endFrame = nextKey ? nextKey.frame : totalFrames;
              const spanFrames = Math.max(1, endFrame - startFrame);
              const widthPct = (spanFrames / totalFrames) * 100;
              const def = VISEME_CHART[key.viseme] || VISEME_CHART['Rest'];
              const isActive = currentFrame >= startFrame && currentFrame < endFrame;

              return (
                <button
                  key={`${key.frame}-${idx}`}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentTimeSec(key.timeSec);
                    soundSynth.playVisemeFormant(key.viseme, 0.16);
                  }}
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: def.colorHex,
                  }}
                  title={`Frame ${startFrame}–${endFrame}: ${def.id} (Rhubarb ${def.rhubarb})`}
                  className={`h-full flex flex-col items-center justify-center text-white font-mono text-xs font-bold border-r border-white/25 transition-opacity overflow-hidden ${isActive ? 'ring-2 ring-inset ring-white opacity-100' : 'opacity-90 hover:opacity-100'
                    }`}
                >
                  <span>{def.shortCode}</span>
                  <span className="text-[9px] font-normal opacity-85 hidden sm:inline">
                    f{startFrame}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums pt-1.5 px-1">
            <span>0</span>
            <span>{Math.round(totalFrames * 0.25)}</span>
            <span>{Math.round(totalFrames * 0.5)}</span>
            <span>{Math.round(totalFrames * 0.75)}</span>
            <span>{totalFrames} frames</span>
          </div>
        </div>
      </div>
    </div>
  );
};
