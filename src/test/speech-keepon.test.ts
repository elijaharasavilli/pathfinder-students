import { afterEach, describe, expect, it, vi } from "vitest";
import { listen } from "@/lib/speech";

type Fake = {
  onresult: ((e: unknown) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  continuous: boolean;
  start: () => void;
  stop: () => void;
};
const made: Fake[] = [];
class FakeRecognition implements Partial<Fake> {
  lang = "";
  interimResults = false;
  continuous = false;
  maxAlternatives = 1;
  onresult: Fake["onresult"] = null;
  onerror: Fake["onerror"] = null;
  onend: Fake["onend"] = null;
  constructor() {
    made.push(this as unknown as Fake);
  }
  start() {}
  stop() {
    this.onend?.();
  }
  abort() {}
}
const say = (r: Fake, text: string) =>
  r.onresult?.({
    resultIndex: 0,
    results: [Object.assign({ 0: { transcript: text } }, { isFinal: true })],
  });

describe("mic stays on through pauses", () => {
  afterEach(() => {
    made.length = 0;
    vi.unstubAllGlobals();
  });

  it("keeps listening after a quiet pause and keeps the words", () => {
    vi.stubGlobal("SpeechRecognition", FakeRecognition);
    const texts: string[] = [];
    const onEnd = vi.fn();
    const onError = vi.fn();
    const stop = listen("en", { onText: (t) => texts.push(t), onEnd, onError }, { keepOn: true });
    expect(made[0]!.continuous).toBe(true);
    say(made[0]!, "I used React");
    made[0]!.onerror?.({ error: "no-speech" });
    made[0]!.onend?.(); // browser ended the session after a pause
    expect(made).toHaveLength(2); // started again on its own
    expect(onEnd).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    say(made[1]!, "and Firebase");
    expect(texts.at(-1)).toBe("I used React and Firebase");
    stop(); // only Stop ends it
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(made).toHaveLength(2);
  });

  it("without keepOn it stops after one session, as before", () => {
    vi.stubGlobal("SpeechRecognition", FakeRecognition);
    const onEnd = vi.fn();
    listen("en", { onText: () => {}, onEnd, onError: () => {} });
    expect(made[0]!.continuous).toBe(false);
    made[0]!.onend?.();
    expect(made).toHaveLength(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("a real problem like a blocked mic still stops it", () => {
    vi.stubGlobal("SpeechRecognition", FakeRecognition);
    const onError = vi.fn();
    listen("en", { onText: () => {}, onEnd: () => {}, onError }, { keepOn: true });
    made[0]!.onerror?.({ error: "not-allowed" });
    made[0]!.onend?.();
    expect(onError).toHaveBeenCalledWith("not-allowed");
    expect(made).toHaveLength(1);
  });
});
