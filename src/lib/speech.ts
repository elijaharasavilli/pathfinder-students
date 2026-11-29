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

/** Starts listening; calls onText with the words so far. Returns a stop() function. */
export function listen(langId: string, handlers: { onText: (text: string, final: boolean) => void; onEnd: () => void; onError: (code: string) => void }): () => void {
  const C = ctor();
  if (!C) { handlers.onError("unsupported"); return () => {}; }
  const r = new C();
  r.lang = SPEECH_LANGS[langId] ?? "en-IN";
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  let finalText = "";
  r.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i]!;
      if (res.isFinal) finalText += res[0].transcript; else interim += res[0].transcript;
    }
    handlers.onText((finalText + interim).trim(), !interim);
  };
  r.onerror = (e) => handlers.onError(e.error);
  r.onend = () => handlers.onEnd();
  try { r.start(); } catch { handlers.onError("start-failed"); }
  return () => { try { r.stop(); } catch { /* already stopped */ } };
}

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
