"use client";

import { useEffect, useId, useRef, useState, type TouchEvent } from "react";
import { motion } from "motion/react";
import { type GalleryImage, type Project } from "@/content/projects";

/** Kart galeriyi bu imzayla büyütür: hangi proje, hangi görselden başlanacak. */
export type OpenLightbox = (project: Project, index: number) => void;

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={dir === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}

const wrap = (i: number, n: number) => (i + n) % n;

/**
 * Öne çıkan kartın görsel alanı. Galerisi olan projede ilk görsel kapak olur ve tıklanınca
 * büyük görünüm açılır; iki ve daha çok görselde "1/N" rozeti ve önceki/sonraki okları da çıkar
 * (masaüstünde üstüne gelince ya da odakta, dokunmatikte her zaman). Galerisi olmayan proje
 * eskisi gibi tek `image` gösterir.
 */
export function CardMedia({
  project,
  onOpenLightbox,
}: {
  project: Project;
  onOpenLightbox: OpenLightbox;
}) {
  const gallery = project.gallery;
  const [index, setIndex] = useState(0);

  if (!gallery || gallery.length === 0) {
    if (project.image) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={project.image}
          alt={`${project.title} ekran görüntüsü`}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
        />
      );
    }
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent/15 via-surface to-accent-strong/15">
        <span className="font-display text-6xl font-bold text-foreground/15">
          {project.title.charAt(0)}
        </span>
      </div>
    );
  }

  const total = gallery.length;
  const current = gallery[Math.min(index, total - 1)];
  const many = total > 1;
  const arrow =
    "absolute top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-md ring-1 ring-border backdrop-blur transition-opacity duration-200 hover:bg-surface cursor-pointer opacity-0 group-hover/media:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100";

  return (
    <div className="group/media relative h-full w-full">
      <button
        type="button"
        onClick={() => onOpenLightbox(project, index)}
        aria-haspopup="dialog"
        aria-label={`${project.title} görsellerini büyüt: ${current.alt}${many ? ` (${index + 1}/${total})` : ""}`}
        className="block h-full w-full cursor-zoom-in"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.src}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </button>
      {many && (
        <>
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-foreground/70 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur"
          >
            {index + 1}/{total}
          </span>
          <button
            type="button"
            onClick={() => setIndex((i) => wrap(i - 1, total))}
            aria-label={`${project.title}: önceki görsel`}
            className={`${arrow} left-3`}
          >
            <Chevron dir="left" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => wrap(i + 1, total))}
            aria-label={`${project.title}: sonraki görsel`}
            className={`${arrow} right-3`}
          >
            <Chevron dir="right" />
          </button>
        </>
      )}
    </div>
  );
}

type ProjectLightboxProps = {
  project: Project;
  images: GalleryImage[];
  startIndex: number;
  onClose: () => void;
};

/**
 * Galerinin büyük görünümü. Pencere kalıbı ProjectArchitecturePanel ile aynı: odak pencereye
 * taşınır, Tab içeride döner, Esc ve arka plana tıklama kapatır, kapanınca odak açan düğmeye
 * döner, arka plan kaymaz. Ek olarak ←/→ ve dokunmatikte kaydırma görsel değiştirir.
 */
export function ProjectLightbox({ project, images, startIndex, onClose }: ProjectLightboxProps) {
  const titleId = useId();
  const captionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const total = images.length;
  const [index, setIndex] = useState(() => Math.min(Math.max(startIndex, 0), total - 1));
  const current = images[index];
  const many = total > 1;

  const prev = () => setIndex((i) => wrap(i - 1, total));
  const next = () => setIndex((i) => wrap(i + 1, total));

  // Açılınca odağı kapat düğmesine al, kapanınca açan öğeye geri ver.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  // Esc kapatır, ←/→ görsel değiştirir, Tab pencerenin içinde kalır.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowLeft" && total > 1) {
        e.preventDefault();
        setIndex((i) => wrap(i - 1, total));
        return;
      }
      if (e.key === "ArrowRight" && total > 1) {
        e.preventDefault();
        setIndex((i) => wrap(i + 1, total));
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
  }, [onClose, total]);

  // Arka plan kaymasın.
  useEffect(() => {
    const originalStyle = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  // Seçili küçük görsel şeritte görünür kalsın.
  useEffect(() => {
    const thumb = thumbsRef.current?.querySelector<HTMLElement>(`[data-thumb="${index}"]`);
    thumb?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [index]);

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || !many) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // Yatay ve yeterince uzun kaydırma; dikey hareket görsel değiştirmez.
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) next();
    else prev();
  };

  const navButton =
    "absolute top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-md ring-1 ring-border backdrop-blur transition-colors hover:bg-surface cursor-pointer";

  return (
    <motion.div
      className="fixed inset-0 z-100 flex items-end justify-center bg-[#141f3d]/70 backdrop-blur-md sm:items-center sm:p-6"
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
        aria-describedby={captionId}
        className="relative flex h-dvh w-full flex-col overflow-hidden border-border bg-surface shadow-2xl sm:h-[90vh] sm:max-w-5xl sm:rounded-3xl sm:border"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3 sm:px-6">
          <h2 id={titleId} className="min-w-0 truncate font-display text-lg font-bold text-foreground">
            {project.title}
            {many && (
              <span className="ml-2 font-sans text-sm font-normal tabular-nums text-muted">
                {index + 1}/{total}
              </span>
            )}
          </h2>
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

        <div
          className="relative min-h-0 flex-1 bg-surface-2"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={current.src}
            src={current.src}
            alt={current.alt}
            className="h-full w-full object-contain"
          />
          {many && (
            <>
              <button type="button" onClick={prev} aria-label="Önceki görsel" className={`${navButton} left-3`}>
                <Chevron dir="left" />
              </button>
              <button type="button" onClick={next} aria-label="Sonraki görsel" className={`${navButton} right-3`}>
                <Chevron dir="right" />
              </button>
            </>
          )}
        </div>

        <div className="border-t border-border px-5 py-3 sm:px-6">
          <p id={captionId} aria-live="polite" className="text-sm leading-relaxed text-muted">
            {current.alt}
          </p>
          {many && (
            <div
              ref={thumbsRef}
              className="mt-3 flex gap-2 overflow-x-auto overscroll-contain pb-1"
            >
              {images.map((image, i) => (
                <button
                  key={image.src}
                  type="button"
                  data-thumb={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Görsel ${i + 1}: ${image.alt}`}
                  aria-current={i === index ? "true" : undefined}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity cursor-pointer sm:h-16 sm:w-24 ${
                    i === index ? "border-accent opacity-100" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.src} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
