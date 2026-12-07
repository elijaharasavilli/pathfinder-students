import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { DRAG_ELASTIC, spring } from "@/lib/motion";

export function BottomSheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title: string }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-background/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog" aria-label={title}
            className="pf-fixed fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88dvh] max-w-[480px] overflow-y-auto overscroll-contain rounded-t-[28px] border border-border bg-raised p-6 pb-[max(env(safe-area-inset-bottom),40px)] edge-highlight"
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={spring.smooth}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={DRAG_ELASTIC}
            onDragEnd={(_e, info) => { if (info.offset.y > 100 || info.velocity.y > 600) onClose(); }}
          >
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-foreground/20" />
            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em]">{title}</h3>
            <div className="mt-3 text-muted-foreground">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
