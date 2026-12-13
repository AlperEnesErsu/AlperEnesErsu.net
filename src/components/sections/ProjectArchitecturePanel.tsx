"use client";

import { useEffect, useId, useRef } from "react";
import { motion } from "motion/react";
import { type Project, type ProjectArchitecture } from "@/content/projects";

type ProjectArchitecturePanelProps = {
  project: Project;
  architecture: ProjectArchitecture;
  onClose: () => void;
};

/**
 * Canlı olmayan projeler için "Mimari" penceresi. Aç/kapa, Esc, arka plana tıklama ve kaydırma
 * kilidi ProjectSimulator ile aynı; ek olarak odak pencereye taşınır, Tab pencerenin içinde döner
 * ve kapanınca odak pencereyi açan düğmeye geri döner.
 */
export function ProjectArchitecturePanel({
  project,
  architecture,
  onClose,
}: ProjectArchitecturePanelProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Açılınca odağı kapat düğmesine al, kapanınca açan öğeye geri ver.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  // Esc ile kapat, Tab'ı pencerenin içinde tut.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Arka plan kaymasın.
  useEffect(() => {
    const originalStyle = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-100 flex items-end justify-center bg-[#141f3d]/60 backdrop-blur-md sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex h-dvh w-full flex-col overflow-hidden border-border bg-surface shadow-2xl sm:h-auto sm:max-h-[85vh] sm:max-w-3xl sm:rounded-3xl sm:border"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border p-6 sm:px-8">
          <div className="min-w-0">
            <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent ring-1 ring-inset ring-accent/30">
              Mimari
            </span>
            <h2 id={titleId} className="mt-3 font-display text-2xl font-bold text-foreground">
              {project.title}
            </h2>
            <p className="mt-2 leading-relaxed text-muted">{architecture.ozet}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-foreground cursor-pointer"
            aria-label="Kapat"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-6 sm:px-8">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Katmanlar</h3>
          <ol className="mt-3 space-y-2">
            {architecture.katmanlar.map((katman, i) => {
              const [ad, ...rest] = katman.split(" — ");
              const aciklama = rest.join(" — ");
              return (
                <li
                  key={katman}
                  className="flex gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm"
                >
                  <span
                    aria-hidden
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10 text-[11px] font-semibold text-accent"
                  >
                    {i + 1}
                  </span>
                  <span className="leading-relaxed text-muted">
                    <span className="font-medium text-foreground">{ad}</span>
                    {aciklama && <> — {aciklama}</>}
                  </span>
                </li>
              );
            })}
          </ol>

          <h3 className="mt-8 text-xs font-bold uppercase tracking-wider text-muted">Kararlar</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {architecture.kararlar.map((karar) => (
              <dl
                key={karar.secim}
                className="space-y-2.5 rounded-xl border border-border bg-background p-4 text-sm"
              >
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-accent">Seçim</dt>
                  <dd className="mt-0.5 font-medium leading-relaxed text-foreground">{karar.secim}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#2a8a70]">Neden</dt>
                  <dd className="mt-0.5 leading-relaxed text-muted">{karar.neden}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Bedel</dt>
                  <dd className="mt-0.5 leading-relaxed text-muted">{karar.bedel}</dd>
                </div>
              </dl>
            ))}
          </div>

          <p className="mt-6 text-xs text-muted">
            Projenin kaynak kodundan ve belgelerinden derlendi. &ldquo;(çıkarım)&rdquo; etiketli maddeler
            belgede açıkça yazmıyor, koddan çıkarıldı.
          </p>

          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface-2"
            >
              Kaynağı GitHub&apos;da incele
              <span aria-hidden>↗</span>
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
