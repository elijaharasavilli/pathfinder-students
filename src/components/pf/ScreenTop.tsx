import { useRouter } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { MonoLabel } from "./Bits";

export function ScreenTop({ label, onBack, right }: { label: string; onBack?: () => void; right?: ReactNode }) {
  const router = useRouter();
  return (
    <div className="flex items-center justify-between px-6 pt-6">
      <motion.button whileTap={{ scale: 0.9 }} type="button" onClick={onBack ?? (() => router.history.back())} aria-label="Back"
        className="grid size-12 place-items-center rounded-full border border-border bg-surface/60 edge-highlight">
        <ArrowLeft className="size-[18px]" />
      </motion.button>
      {right ?? <MonoLabel>{label}</MonoLabel>}
    </div>
  );
}
