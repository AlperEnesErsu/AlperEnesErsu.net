import { type ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";

type SectionProps = {
  id: string;
  eyebrow?: string;
  title?: string;
  children?: ReactNode;
  className?: string;
  /** İçeriğin arkasında çizilen dekoratif katman (ör. BinaryRain) */
  background?: ReactNode;
};

export function Section({
  id,
  eyebrow,
  title,
  children,
  className = "",
  background,
}: SectionProps) {
  // Arka plan varsa bölüm kendi katmanını kurar; yoksa eski görünüm aynen kalır.
  // overflow-hidden yerine overflow-clip: kaydırma kabı oluşturmaz, sticky kanvas çalışır.
  const layered = background ? "relative isolate overflow-clip" : "";
  return (
    <section id={id} className={`px-6 py-24 sm:py-32 ${layered} ${className}`}>
      {background}
      <div
        className={`mx-auto w-full max-w-5xl ${background ? "relative z-10" : ""}`}
      >
        {(eyebrow || title) && (
          <Reveal className="mb-12">
            {eyebrow && (
              <p className="font-mono text-sm uppercase tracking-widest text-accent">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                {title}
              </h2>
            )}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
