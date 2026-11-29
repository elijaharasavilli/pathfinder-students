import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { CopyButton, copyText } from "./CareerBits";
import { PromptGate } from "./PromptGate";

const AI_LINKS = [
  { name: "ChatGPT", href: "https://chatgpt.com" },
  { name: "Claude", href: "https://claude.ai" },
  { name: "Gemini", href: "https://gemini.google.com" },
];

/** Copy a prompt, or copy it and open a free AI chat in one tap. */
export function AiHandoff({ prompt, label = "Copy prompt" }: { prompt: string; label?: string }) {
  const open = (href: string) => {
    void copyText(prompt).then(() => toast.success("Prompt copied. Paste it in the chat."));
    window.open(href, "_blank", "noopener");
  };
  return (
    <PromptGate>
    <div>
      <CopyButton text={prompt} label={label} className="w-full" />
      <div className="mt-2 grid grid-cols-3 gap-2">
        {AI_LINKS.map((l) => (
          <button key={l.name} type="button" onClick={() => open(l.href)} className="inline-flex min-h-12 items-center justify-center gap-1 rounded-full border border-border text-[13px] font-semibold">
            {l.name}<ExternalLink className="size-3.5 text-muted-foreground" />
          </button>
        ))}
      </div>
    </div>
    </PromptGate>
  );
}
