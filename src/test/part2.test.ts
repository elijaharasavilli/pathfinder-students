import { describe, expect, it } from "vitest";
import { practicePrompt } from "@/lib/practicePrompt";

const base = { task: "Write a program that asks for two numbers and prints their sum.", topic: "Variables and input", skill: "Python basics", roleName: "AI Agent Developer", language: "Telugu" };

describe("practice prompts", () => {
  it("contains the day's task, topic, skill and role", () => {
    const p = practicePrompt(base);
    expect(p).toContain(base.task);
    expect(p).toContain("Variables and input");
    expect(p).toContain("Python basics");
    expect(p).toContain("AI Agent Developer");
  });
  it("guides with hints and never asks for the full answer", () => {
    const p = practicePrompt(base);
    expect(p).toMatch(/Do NOT give me the full answer/);
    expect(p).toMatch(/give a hint instead/);
  });
  it("replies in the student's language and keeps tech words in English", () => {
    expect(practicePrompt(base)).toContain("Reply in Telugu. Keep technical words");
    expect(practicePrompt({ task: "t", topic: "x", skill: "y" })).toContain("Reply in English");
  });
  it("never includes phone numbers or emails, even if pasted into the inputs", () => {
    const p = practicePrompt({ ...base, roleName: "Contact me at asha@x.com or 98765 43210", stage: "call 9876543210" });
    expect(p).not.toMatch(/asha@x\.com|98765|9876543210/);
  });
  it("strips markup characters so the prompt cannot break out of its layout", () => {
    expect(practicePrompt({ ...base, topic: "<b>x</b>" })).not.toMatch(/<b>/);
  });
});
