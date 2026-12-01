import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { promptAccess } from "@/lib/promptAccess";
import { useTesting } from "@/hooks/use-testing";

/** Can this student use the expert prompts right now? */
export function usePromptAccess() {
  const { promptMode, isAdmin } = useAuth();
  const { learn } = useApp();
  const testing = useTesting();
  // Testing switch ON = prompts open for everyone; OFF = the per-student rule applies.
  if (testing.promptsOpen) return { open: true, reason: "admin", daysDone: learn.doneCount, needed: promptAccess("auto", 0).needed };
  return promptAccess(promptMode, learn.doneCount, !!isAdmin);
}
