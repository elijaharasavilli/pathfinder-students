import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { copyText } from "@/components/pf/CareerBits";
import { aiLinks } from "@/lib/aiLinks";

/** ChatGPT · Claude · Gemini: copy the prompt, then open the app (not locked — it's a study helper). */
export function AiOpenButtons({ prompt }: { prompt: string }) {
  const open = (url: string, prefilled: boolean, name: string) => {
    void copyText(prompt).then(() => toast.success(prefilled ? `Opening ${name} with your prompt` : `Prompt copied. Paste it in ${name}.`));
    window.open(url, "_blank", "noopener");
  };
  return (
    <div className="mt-2 grid grid-cols-3 gap-2">
      {aiLinks(prompt).map((l) => (
        <button key={l.name} type="button" onClick={() => open(l.url, l.prefilled, l.name)}
          className="inline-flex min-h-12 items-center justify-center gap-1 rounded-full border border-border text-[13px] font-semibold">
          {l.name}<ExternalLink className="size-3.5 text-muted-foreground" />
        </button>
      ))}
    </div>
  );
}
