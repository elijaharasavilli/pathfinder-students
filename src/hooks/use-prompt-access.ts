import { useApp } from "@/context/app-store";
import { useAuth } from "@/context/auth";
import { promptAccess } from "@/lib/promptAccess";

/** Can this student use the expert prompts right now? */
export function usePromptAccess() {
  const { promptMode, isAdmin } = useAuth();
  const { learn } = useApp();
  return promptAccess(promptMode, learn.doneCount, !!isAdmin);
}
