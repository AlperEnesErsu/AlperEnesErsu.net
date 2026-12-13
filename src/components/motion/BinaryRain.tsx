"use client";

import { useEffect, useRef } from "react";

// Renkler: tema token'ları (navy #23356c, turkuaz #42b597) çok düşük opaklıkta.
// Açık tema korunur; kartların ve metnin okunurluğu bozulmaz.
const NAVY = "35, 53, 108";
const TURQUOISE = "66, 181, 151";
const BASE_ALPHA_MIN = 0.09;
const BASE_ALPHA_MAX = 0.16;
const HEAD_ALPHA = 0.32;

const FONT_SIZE = 14; // px
const FRAME_MS = 1000 / 30; // ~30fps sınırı
const MAX_DPR = 2;

type Column = {
  x: number;
  y: number; // başın (en alttaki glifin) satır cinsinden konumu
  speed: number; // saniyede satır
  length: number; // kuyruktaki glif sayısı
  glyphs: string[];
  alpha: number;
  turquoiseHead: boolean;
};

function randomGlyph() {
  return Math.random() < 0.5 ? "0" : "1";
}

function makeColumn(x: number, rows: number, scatter: boolean): Column {
  const length = 6 + Math.floor(Math.random() * 14);
  return {
    x,
    // İlk karede başlar tüm görünür alana (üstün biraz yukarısı dahil) dağılsın,
    // ekran ilk boyamada dolu olsun; sonradan hemen üstten yeniden doğsunlar.
    y: scatter
      ? -length + Math.random() * (rows + 2 * length)
      : -Math.random() * length * 2,
    speed: 1.5 + Math.random() * 3.5,
    length,
    glyphs: Array.from({ length }, randomGlyph),
    alpha: BASE_ALPHA_MIN + Math.random() * (BASE_ALPHA_MAX - BASE_ALPHA_MIN),
    turquoiseHead: Math.random() < 0.35,
  };
}

/**
 * Bölümün arkasında süzülen 0 ve 1'ler ("binary rain").
 * Bölüm çok uzun olduğundan kanvas viewport boyutunda ve sticky; sarmalayıcı tüm
 * bölümü kaplar, üst/alt yumuşak geçiş maskesi de sarmalayıcıdadır.
 * Kanvas her karede temizlenir (koyu iz yok), böylece kâğıt arka plan görünür.
 * Ekran dışındayken, sekme gizliyken durur; azaltılmış harekette tek statik kare çizer.
 */
export function BinaryRain({ className = "" }: { className?: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrapper || !canvas || !ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // font-mono sınıfından gelen yazı tipini kanvasa aktar.
    const fontFamily = getComputedStyle(canvas).fontFamily || "monospace";

    let width = 0;
    let height = 0;
    let rows = 0;
    let columns: Column[] = [];
    let rafId = 0;
    let lastFrame = 0;
    let lastTime = 0;
    let inView = false;

    const setup = () => {
      // Sticky kanvas viewport yüksekliğinde (100svh); arka depo ≈ viewport × DPR.
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${FONT_SIZE}px ${fontFamily}`;
      ctx.textBaseline = "top";

      rows = Math.ceil(height / FONT_SIZE);
      // Dar ekranlarda daha seyrek sütun.
      const gap = width < 640 ? FONT_SIZE * 3 : FONT_SIZE * 2;
      const count = Math.max(1, Math.floor(width / gap));
      columns = Array.from({ length: count }, (_, i) =>
        makeColumn(i * gap + (gap - FONT_SIZE) / 2, rows, true),
      );
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const col of columns) {
        const head = Math.floor(col.y);
        for (let i = 0; i < col.length; i++) {
          const row = head - i;
          if (row < 0 || row > rows) continue;
          const isHead = i === 0;
          // Kuyruk yukarı doğru sönümlenir.
          const fade = 1 - i / col.length;
          if (isHead && col.turquoiseHead) {
            ctx.fillStyle = `rgba(${TURQUOISE}, ${HEAD_ALPHA})`;
          } else {
            ctx.fillStyle = `rgba(${NAVY}, ${(col.alpha * (0.35 + 0.65 * fade)).toFixed(3)})`;
          }
          ctx.fillText(col.glyphs[i], col.x, row * FONT_SIZE);
        }
      }
    };

    const step = (dt: number) => {
      for (let c = 0; c < columns.length; c++) {
        const col = columns[c];
        col.y += col.speed * dt;
        // Rastgele rakam dönüşleri.
        if (Math.random() < 0.15) {
          col.glyphs[Math.floor(Math.random() * col.length)] = randomGlyph();
        }
        if (col.y - col.length > rows) {
          columns[c] = makeColumn(col.x, rows, false);
        }
      }
    };

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;
      // Uzun aralardan sonra sıçramayı önle.
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      step(dt);
      draw();
    };

    const start = () => {
      if (reduceMotion || rafId || !inView || document.hidden) return;
      lastTime = performance.now();
      lastFrame = 0;
      rafId = requestAnimationFrame(loop);
    };

    const stop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    };

    setup();
    draw();

    const resizeObserver = new ResizeObserver(() => {
      setup();
      draw();
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    // Sticky kanvas değil, bölümü kaplayan sarmalayıcı izlenir.
    intersectionObserver.observe(wrapper);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)] ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="sticky top-0 block h-[100svh] w-full font-mono"
      />
    </div>
  );
}
