/**
 * Proje galerileri: her proje için birden fazla ekran görüntüsü.
 * Görseller `public/projects/<slug>/` altında durur; ilk eleman kartın kapak görselidir.
 * Projeyi lokalde çalıştırıp demo veriyle çekildi (Aralık 2026).
 */
export type GalleryImage = {
  src: string;
  /** Ekranda ne göründüğünü anlatan kısa Türkçe açıklama (alt metin ve altyazı) */
  alt: string;
};

export const galleries: Record<string, GalleryImage[]> = {};
