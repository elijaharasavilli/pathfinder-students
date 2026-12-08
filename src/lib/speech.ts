/**
 * Free voice features built into phones and browsers (no AI quota used):
 *  - listen(): speech-to-text (Chrome on Android/laptop, Safari on iPhone)
 *  - speak():  read Bunny's answer aloud
 * Tamil, Hindi, Telugu and English (Indian accents).
 */
export const SPEECH_LANGS: Record<string, string> = { ta: "ta-IN", hi: "hi-IN", te: "te-IN", en: "en-IN" };

type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};
type RecognitionCtor = new () => Recognition;
const ctor = (): RecognitionCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export const canListen = () => ctor() !== null;

/**
 * Starts listening; calls onText with the words so far. Returns a stop() function.
 * keepOn: stay on through pauses until stop() is called (browsers end a session after
 * a few quiet seconds, so we quietly start a new one and keep the words heard so far).
 */
export function listen(
  langId: string,
  handlers: { onText: (text: string, final: boolean) => void; onEnd: () => void; onError: (code: string) => void },
  opts: { keepOn?: boolean } = {},
): () => void {
  const C = ctor();
  if (!C) { handlers.onError("unsupported"); return () => {}; }
  const keepOn = opts.keepOn === true;
  let stopped = false;
  let finalText = "";
  let current: Recognition | null = null;
  let restarts = 0;

  const begin = () => {
    const r = new C();
    current = r;
    r.lang = SPEECH_LANGS[langId] ?? "en-IN";
    r.interimResults = true;
    r.continuous = keepOn;
    r.maxAlternatives = 1;
    let sessionFinal = "";
    r.onresult = (e) => {
      restarts = 0;
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]!;
        if (res.isFinal) sessionFinal += res[0].transcript; else interim += res[0].transcript;
      }
      handlers.onText(join(finalText, sessionFinal + interim), !interim);
    };
    r.onerror = (e) => {
      // A pause is not a problem when the student wants the mic to stay on.
      if (keepOn && !stopped && (e.error === "no-speech" || e.error === "aborted")) return;
      stopped = true;
      handlers.onError(e.error);
    };
    r.onend = () => {
      finalText = join(finalText, sessionFinal);
      if (keepOn && !stopped && restarts < 50) {
        restarts++;
        try { begin(); return; } catch { /* fall through and finish */ }
      }
      stopped = true;
      handlers.onEnd();
    };
    r.start();
  };

  try { begin(); } catch { handlers.onError("start-failed"); }
  return () => { stopped = true; try { current?.stop(); } catch { /* already stopped */ } };
}

const join = (a: string, b: string) => `${a.trim()} ${b.trim()}`.trim();

/** Friendly words for microphone problems. */
export function micErrorText(code: string): string {
  if (code === "not-allowed" || code === "service-not-allowed") return "Microphone permission is off. Allow it in your browser settings, then try again.";
  if (code === "no-speech") return "I didn't hear anything. Tap the mic and speak a little louder.";
  if (code === "network") return "Voice typing needs internet. Check your connection.";
  if (code === "unsupported") return "Voice typing isn't available in this browser. Try Chrome, or type instead.";
  return "Voice typing stopped. Please try again or type instead.";
}

export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Reads text aloud in the student's language if the phone has that voice; otherwise English. */
export function speak(text: string, langId: string, onEnd?: () => void) {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[*_#`>]/g, ""));
  const want = SPEECH_LANGS[langId] ?? "en-IN";
  const voices = synth.getVoices();
  const voice = voices.find((v) => v.lang === want) ?? voices.find((v) => v.lang.startsWith(want.slice(0, 2))) ?? voices.find((v) => v.lang.startsWith("en"));
  if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = want;
  u.rate = 1;
  u.onend = () => onEnd?.();
  synth.speak(u);
}
export const stopSpeaking = () => { if (canSpeak()) window.speechSynthesis.cancel(); };
