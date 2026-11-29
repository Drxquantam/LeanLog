/**
 * Thin wrappers over the browser's speech APIs: speech-to-text (Web Speech API), spoken replies
 * (speechSynthesis) and keeping the screen awake during a workout (Wake Lock). No keys or servers.
 */

interface RecAlternative { transcript: string; confidence: number }
interface RecResult { isFinal: boolean; length: number; [i: number]: RecAlternative }
interface RecEvent { resultIndex: number; results: { length: number; [i: number]: RecResult } }
interface Recognizer {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: RecEvent) => void) | null;
  onsoundstart: (() => void) | null;
  onsoundend: (() => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognizerCtor = new () => Recognizer;

function ctor(): RecognizerCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognizerCtor; webkitSpeechRecognition?: RecognizerCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && ctor() !== null;
}

export type ListenError = 'no-speech' | 'not-allowed' | 'network' | 'audio-capture' | 'aborted' | 'unsupported' | 'other';

export interface Listening {
  /** All guesses for what was said, best first. Empty when nothing was heard. */
  result: Promise<string[]>;
  stop(): void;
}

/** Listen for one utterance. `onInterim` shows words live while the person is still speaking. */
export function listen(lang: string, onInterim?: (text: string) => void, onSound?: (on: boolean) => void): Listening {
  const Ctor = ctor();
  if (!Ctor) return { result: Promise.reject<string[]>('unsupported' as ListenError), stop: () => undefined };
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = true;
  rec.maxAlternatives = 5;
  rec.continuous = false;
  rec.onsoundstart = () => onSound?.(true);
  rec.onsoundend = () => onSound?.(false);
  rec.onspeechstart = () => onSound?.(true);
  rec.onspeechend = () => onSound?.(false);
  let finals: string[] = [];
  let failed: ListenError | null = null;
  const result = new Promise<string[]>((resolve, reject) => {
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (!r) continue;
        if (r.isFinal) {
          finals = Array.from({ length: r.length }, (_, k) => r[k]?.transcript.trim() ?? '').filter(Boolean);
        } else onInterim?.(r[0]?.transcript ?? '');
      }
    };
    rec.onerror = (e) => {
      const known: ListenError[] = ['no-speech', 'not-allowed', 'network', 'audio-capture', 'aborted'];
      failed = known.includes(e.error as ListenError) ? (e.error as ListenError) : e.error === 'service-not-allowed' ? 'not-allowed' : 'other';
    };
    rec.onend = () => {
      if (failed && failed !== 'no-speech') reject(failed);
      else resolve(finals);
    };
  });
  try {
    rec.start();
  } catch {
    return { result: Promise.reject<string[]>('other' as ListenError), stop: () => undefined };
  }
  return { result, stop: () => rec.stop() };
}

let voiceCache: SpeechSynthesisVoice | null | undefined;
function pickVoice(lang: string): SpeechSynthesisVoice | null {
  if (voiceCache !== undefined && voiceCache?.lang === lang) return voiceCache;
  const voices = window.speechSynthesis.getVoices();
  voiceCache = voices.find((v) => v.lang === lang) ?? voices.find((v) => v.lang.startsWith(lang.slice(0, 2))) ?? voices.find((v) => v.lang === 'en-IN') ?? null;
  return voiceCache;
}

/** Say something (through earbuds if connected). Resolves when done, or at once if speech is unavailable. */
export function speak(text: string, lang = 'en-IN'): Promise<void> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve();
  return new Promise((resolve) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.rate = 1.05;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
    // Some engines never fire onend; don't block the next listen forever.
    window.setTimeout(resolve, 600 + text.length * 90);
  });
}

/** Keep the screen on while voice mode is active, so the phone can sit on the bench. */
export function keepAwake(): () => void {
  type Sentinel = { release(): Promise<void> };
  const nav = navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } };
  if (!nav.wakeLock) return () => undefined;
  let lock: Sentinel | null = null;
  let active = true;
  const acquire = () => {
    if (!active || document.visibilityState !== 'visible') return;
    nav.wakeLock?.request('screen').then((l) => (active ? (lock = l) : void l.release())).catch(() => undefined);
  };
  acquire();
  document.addEventListener('visibilitychange', acquire);
  return () => {
    active = false;
    document.removeEventListener('visibilitychange', acquire);
    void lock?.release().catch(() => undefined);
  };
}

const NO_PHONE_MIC = 'leanlog.noPhoneWave';
const isPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const isIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);

/** Called when reading the mic for the waveform broke speech recognition: never try again on this phone. */
export function phoneWaveBroke(): void {
  try {
    if (isPhone()) localStorage.setItem(NO_PHONE_MIC, '1');
  } catch {
    /* storage blocked: we'll just try again next time */
  }
}

/**
 * Live microphone loudness for the waveform, 0–1 per bar, or null when it isn't available.
 * iPhones never share the mic with the speech engine, so they get null. Android usually does;
 * if it ever breaks recognition, `phoneWaveBroke()` turns it off for that phone.
 */
export async function micLevels(bars: number): Promise<{ read(): number[]; stop(): void } | null> {
  if (!navigator.mediaDevices?.getUserMedia || isIOS()) return null;
  try {
    if (isPhone() && localStorage.getItem(NO_PHONE_MIC)) return null;
  } catch {
    /* ignore */
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const ctx = new AudioContext();
    if (ctx.state === 'suspended') await ctx.resume().catch(() => undefined);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.6;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    // Voice sits in the lower bins; spread them across the bars.
    const usable = Math.floor(data.length * 0.45);
    return {
      read() {
        analyser.getByteFrequencyData(data);
        return Array.from({ length: bars }, (_, i) => {
          const from = Math.floor((i / bars) * usable);
          const to = Math.max(from + 1, Math.floor(((i + 1) / bars) * usable));
          let sum = 0;
          for (let k = from; k < to; k++) sum += data[k] ?? 0;
          return Math.min(1, sum / (to - from) / 200);
        });
      },
      stop() {
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
      },
    };
  } catch {
    return null;
  }
}
