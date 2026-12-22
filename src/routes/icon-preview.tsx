import { createFileRoute } from "@tanstack/react-router";
import { ImageOff } from "lucide-react";
import { MonoLabel } from "@/components/pf/Bits";
import { RevealText } from "@/components/pf/RevealText";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/icon-preview")({
  head: () => ({
    meta: [
      { title: "Icon preview — PathFinder" },
      { name: "description", content: "Compare the PathFinder app icon at different sizes and masks." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Icon preview — PathFinder" },
      { property: "og:description", content: "Compare the PathFinder app icon at different sizes and masks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: IconPreview,
});

/** Set to the uploaded 3D icon's path once it's added to public/ (e.g. "/icon-uploaded.png"). */
const UPLOADED_ICON: string | null = null;
const SIZES = [192, 96, 48];

function Tile({ src, size, round, maskable }: { src: string | null; size: number; round: boolean; maskable?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={cn("grid place-items-center overflow-hidden bg-raised", round ? "rounded-full" : "rounded-[22%]")} style={{ width: size, height: size }}>
        {src ? <img src={src} alt="" width={size} height={size} className="size-full object-cover" /> : <ImageOff className="size-1/3 text-muted-foreground" />}
      </div>
      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{size}px · {round ? "circle" : "square"}{maskable ? " · maskable" : ""}</span>
    </div>
  );
}

function Row({ title, note, src, roundSrc }: { title: string; note: string; src: string | null; roundSrc?: string | null }) {
  return (
    <section className="rounded-[24px] border border-border bg-surface p-5 edge-highlight">
      <MonoLabel>— {title}</MonoLabel>
      <p className="mt-1 text-[13px] text-muted-foreground">{note}</p>
      <div className="mt-5 flex flex-wrap items-end gap-6">
        {SIZES.map((s) => <Tile key={`sq${s}`} src={src} size={s} round={false} />)}
        {SIZES.map((s) => <Tile key={`ci${s}`} src={roundSrc ?? src} size={s} round maskable={!!roundSrc} />)}
      </div>
    </section>
  );
}

function IconPreview() {
  return (
    <main className="min-h-dvh bg-background px-5 pb-16 pt-[max(env(safe-area-inset-top),32px)]">
      <div className="mx-auto max-w-[1100px]">
        <MonoLabel>— App icon · {UPLOADED_ICON ? "uploaded icon in use" : "our SVG in use"}</MonoLabel>
        <RevealText lines={["One path.", "Every size."]} className="mt-3 font-display text-[56px] font-semibold leading-[1.06] tracking-[-0.03em] md:text-[96px]" />
        <div className="mt-10 grid gap-5">
          <Row title="Our SVG icon (default)" note="Circle tiles use the maskable version, so round Android icons never cut the path's tail." src="/icon-512.png" roundSrc="/icon-maskable-512.png" />
          <Row title="Uploaded bold 3D icon" note={UPLOADED_ICON ? "Your uploaded image." : "The 3D icon image hasn't been received yet: the two uploads were design screenshots. Attach the icon to compare it here."} src={UPLOADED_ICON} />
        </div>
      </div>
    </main>
  );
}
