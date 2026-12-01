import { describe, expect, it } from "vitest";
import { aiLinks, MAX_PREFILL } from "@/lib/aiLinks";
import { extractText, fileKind } from "@/lib/docText";
import { fitToCap, MAX_SUBMISSION } from "@/lib/dayRules";
import { reviewPrompt } from "@/lib/practicePrompt";

describe("ChatGPT, Claude and Gemini buttons", () => {
  it("ChatGPT and Claude open with the prompt filled in; Gemini needs a paste", () => {
    const [gpt, claude, gemini] = aiLinks("Explain loops & lists?");
    expect(gpt!.url).toBe("https://chatgpt.com/?q=Explain%20loops%20%26%20lists%3F");
    expect(claude!.url).toBe("https://claude.ai/new?q=Explain%20loops%20%26%20lists%3F");
    expect(gpt!.prefilled && claude!.prefilled).toBe(true);
    expect(gemini).toEqual({ name: "Gemini", url: "https://gemini.google.com/app", prefilled: false });
  });
  it("very long prompts are never put in the link (they are pasted instead)", () => {
    const long = "x".repeat(MAX_PREFILL + 10);
    for (const l of aiLinks(long)) { expect(l.prefilled).toBe(false); expect(l.url).not.toContain("?q="); }
  });
});

describe("practice file uploads", () => {
  it("code, text, PDF and Word files are accepted; images are not", () => {
    for (const n of ["sum.py", "app.js", "Main.java", "prog.c", "page.html", "notes.txt", "work.pdf", "answer.docx"]) expect(fileKind(n), n).not.toBe("unsupported");
    expect(fileKind("photo.jpg", "image/jpeg")).toBe("unsupported");
  });
  it("reads a real code file the way a phone would", async () => {
    const code = "def is_prime(n):\n    if n < 2:\n        return False\n    return all(n % i for i in range(2, n))\n";
    await expect(extractText(new File([code], "primes.py", { type: "" }))).resolves.toBe(code.trim());
  });
  it("an unsupported file gets a friendly message that mentions code files", async () => {
    await expect(extractText(new File(["x"], "pic.png", { type: "image/png" }))).rejects.toThrow(/code file/);
  });
  it("long files are trimmed to the safe cap, short ones untouched", () => {
    expect(fitToCap("a".repeat(MAX_SUBMISSION + 500))).toEqual({ text: "a".repeat(MAX_SUBMISSION), trimmed: true });
    expect(fitToCap("  print('hi')  ")).toEqual({ text: "print('hi')", trimmed: false });
  });
});

describe("Ask AI to review my work", () => {
  const input = { task: "Print all primes from 1 to 50 with a for loop.", topic: "Conditions, loops and functions", skill: "Python basics", language: "Tamil" };
  it("sends the task and the student's own work, and asks for hints, not a rewrite", () => {
    const p = reviewPrompt(input, "for n in range(1, 51):\n    print(n)");
    expect(p).toContain(input.task);
    expect(p).toContain("<my_work>\nfor n in range(1, 51):\n    print(n)\n</my_work>");
    expect(p).toMatch(/Do NOT rewrite my whole answer/);
    expect(p).toContain("Reply in Tamil");
  });
  it("hides any email or phone number that ended up in the work", () => {
    const p = reviewPrompt(input, "# by asha@x.com call 98765 43210\nprint(1)");
    expect(p).not.toMatch(/asha@x\.com|98765/);
    expect(p).toContain("[email]");
  });
});
