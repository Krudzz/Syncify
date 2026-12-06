import { LipSyncSession, VisemeId } from './lipSyncEngine';

class SoundSynthService {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => { });
    }
    return this.ctx;
  }

  public speakWordOrPhoneme(word: string, viseme: VisemeId, lang: 'en' | 'fil' | 'hil' = 'en'): void {
    this.playVisemeFormant(viseme, 0.28);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(word);
        utter.lang = lang === 'en' ? 'en-US' : 'fil-PH';
        utter.rate = 0.92;
        utter.pitch = 1.05;
        window.speechSynthesis.speak(utter);
      } catch {

      }
    }
  }

  public playVisemeFormant(viseme: VisemeId, durationSec = 0.18): void {
    const ctx = this.getContext();
    if (!ctx || viseme === 'Rest') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const formantMap: Record<VisemeId, { f0: number; f1: number; type: OscillatorType }> = {
      'A/I': { f0: 145, f1: 850, type: 'sawtooth' },
      'E': { f0: 160, f1: 580, type: 'sawtooth' },
      'O': { f0: 135, f1: 450, type: 'triangle' },
      'U': { f0: 130, f1: 320, type: 'sine' },
      'M/B/P': { f0: 110, f1: 220, type: 'sine' },
      'F/V': { f0: 210, f1: 1200, type: 'triangle' },
      'L': { f0: 150, f1: 640, type: 'triangle' },
      'W/Q': { f0: 125, f1: 360, type: 'sine' },
      'Rest': { f0: 100, f1: 200, type: 'sine' },
    };

    const spec = formantMap[viseme] || formantMap['A/I'];
    osc.type = spec.type;
    osc.frequency.setValueAtTime(spec.f0, now);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(spec.f1, now);
    filter.Q.setValueAtTime(3.5, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public createWavDataUrlForSession(session: LipSyncSession): string {
    const sampleRate = 22050;
    const numSamples = Math.max(2205, Math.floor(session.durationSec * sampleRate));
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    const writeStr = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    const freqByViseme: Record<VisemeId, number> = {
      'A/I': 220,
      'E': 260,
      'O': 185,
      'U': 165,
      'M/B/P': 125,
      'F/V': 310,
      'L': 205,
      'W/Q': 155,
      'Rest': 0,
    };

    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const wfIdx = Math.min(
        session.waveform.length - 1,
        Math.floor((t / session.durationSec) * session.waveform.length)
      );
      const amp = session.waveform[wfIdx] ?? 0.2;

      let activeViseme: VisemeId = 'Rest';
      for (const k of session.keys) {
        if (k.timeSec <= t) activeViseme = k.viseme;
        else break;
      }

      const f0 = freqByViseme[activeViseme] || 0;
      let sample = 0;
      if (f0 > 0 && amp > 0.12) {
        sample =
          (Math.sin(2 * Math.PI * f0 * t) * 0.65 +
            Math.sin(2 * Math.PI * (f0 * 2.1) * t) * 0.25 +
            Math.sin(2 * Math.PI * (f0 * 3.2) * t) * 0.1) *
          amp *
          0.55;
      }
      const pcm = Math.max(-1, Math.min(1, sample));
      view.setInt16(44 + i * 2, pcm < 0 ? pcm * 0x8000 : pcm * 0x7fff, true);
    }

    const blob = new Blob([buffer], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  }
}

export const soundSynth = new SoundSynthService();
