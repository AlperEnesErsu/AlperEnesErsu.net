"use client";

import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectProgress } from "@/components/sections/ProjectProgress";
import {
  ACADEMIC,
  projects,
  projectCategories,
  type Project,
  type ProjectCategory,
  type ProjectStatus,
} from "@/content/projects";
import { type RepoStats } from "@/lib/github";
import { ProjectSimulator } from "@/components/sections/ProjectSimulator";
import { ProjectArchitecturePanel } from "@/components/sections/ProjectArchitecturePanel";
import {
  CardMedia,
  ProjectLightbox,
  type OpenLightbox,
} from "@/components/sections/ProjectGallery";

/**
 * Kartın açabileceği pencereler: simülatörü olan projede "Deneyimle", mimari içeriği olan projede
 * "Mimari". İkisi de varsa iki düğme yan yana durur.
 */
type PanelMode = "simulate" | "architecture";

function panelModesOf(project: Project): PanelMode[] {
  const modes: PanelMode[] = [];
  if (project.simulate) modes.push("simulate");
  if (project.architecture) modes.push("architecture");
  return modes;
}

const modeLabel: Record<PanelMode, string> = {
  simulate: "Deneyimle",
  architecture: "Mimari",
};

type OpenPanel = (project: Project, mode: PanelMode) => void;

function ArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const statusLabel: Record<ProjectStatus, string> = {
  live: "Canlıda",
  "demo-soon": "Canlı demo yakında",
  "open-source": "Açık kaynak",
  private: "Özel proje",
  "in-dev": "Geliştiriliyor",
  concept: "Fikir aşaması",
};

function formatDate(iso: string) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
    </svg>
  );
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const live = status === "live";
  const pulse = live || status === "demo-soon";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
        live
          ? "bg-accent-strong/10 text-[#2a8a70] ring-accent-strong/40"
          : status === "demo-soon"
            ? "bg-accent/10 text-accent ring-accent/30"
            : "bg-surface text-muted ring-border"
      }`}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 motion-reduce:animate-none ${
              live ? "bg-accent-strong" : "bg-accent"
            }`}
          />
          <span
            className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
              live ? "bg-accent-strong" : "bg-accent"
            }`}
          />
        </span>
      )}
      {statusLabel[status]}
    </span>
  );
}

function Stats({ stats }: { stats: RepoStats | null }) {
  if (!stats) return null;
  const updated = formatDate(stats.pushedAt);
  return (
    <span className="inline-flex items-center gap-3 text-xs text-muted">
      <span className="inline-flex items-center gap-1">
        <StarIcon />
        {stats.stars}
      </span>
      {updated && <span>Güncellendi: {updated}</span>}
    </span>
  );
}

function FeaturedProject({
  project,
  stats,
  flip,
  onOpen,
  onOpenLightbox,
}: {
  project: Project;
  stats: RepoStats | null;
  flip: boolean;
  onOpen: OpenPanel;
  onOpenLightbox: OpenLightbox;
}) {
  const modes = panelModesOf(project);
  // Telefonda kart kısa kalsın: ilk paragraf birkaç satırla, kalanı "Devamını oku" ile açılır.
  const [acik, setAcik] = useState(false);
  const fazlaEtiket = Math.max(0, project.tech.length - 4);
  return (
    <Reveal>
      <article className="group grid items-center gap-5 md:grid-cols-2 md:gap-12">
        <div
          className={`relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-surface card-elevated ${
            flip ? "md:order-2" : ""
          }`}
        >
          <CardMedia project={project} onOpenLightbox={onOpenLightbox} />
        </div>

        <div className={flip ? "md:order-1" : ""}>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
            {project.platforms?.map((p) => (
              <span
                key={p}
                className="rounded-full bg-surface px-3 py-1 text-xs text-muted ring-1 ring-inset ring-border"
              >
                {p}
              </span>
            ))}
          </div>

          <h3 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {project.title}
          </h3>
          <p className="mt-1 text-base font-medium text-accent">{project.tagline}</p>

          {project.progress && project.play && (
            <ProjectProgress
              storageKey={project.progress.storageKey}
              total={project.progress.totalLessons}
              href={project.play}
            />
          )}

          <div className="mt-4 space-y-3">
            {project.description.map((paragraph, i) => (
              <p
                key={i}
                className={`leading-relaxed text-muted ${
                  acik ? "" : i === 0 ? "line-clamp-4 md:line-clamp-none" : "hidden md:block"
                }`}
              >
                {paragraph}
              </p>
            ))}
            <button
              type="button"
              onClick={() => setAcik((v) => !v)}
              aria-expanded={acik}
              className="text-sm font-medium text-accent underline-offset-4 hover:underline md:hidden cursor-pointer"
            >
              {acik ? "Daha az göster" : "Devamını oku"}
            </button>
          </div>

          <ul className="mt-5 flex flex-wrap gap-2">
            {project.tech.map((t, i) => (
              <li
                key={t}
                className={`rounded-full border border-border bg-background px-3 py-1 text-xs text-muted ${
                  !acik && i >= 4 ? "hidden md:list-item" : ""
                }`}
              >
                {t}
              </li>
            ))}
            {!acik && fazlaEtiket > 0 && (
              <li className="rounded-full px-2 py-1 text-xs text-muted md:hidden">+{fazlaEtiket}</li>
            )}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {modes.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onOpen(project, mode)}
                aria-haspopup="dialog"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-accent/40 bg-accent/5 px-5 text-sm font-medium text-accent transition-colors hover:bg-accent/15 cursor-pointer"
              >
                <span>{modeLabel[mode]}</span>
                <ArrowIcon />
              </button>
            ))}

            {project.play && (
              <a
                href={project.play}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-on-accent transition-colors hover:bg-accent/90"
              >
                {project.playLabel ?? "Oyna"}
                <span aria-hidden>{project.playLabel ? "→" : "▶"}</span>
              </a>
            )}

            {project.apk && (
              <a
                href={project.apk}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-on-accent transition-colors hover:bg-accent/90"
              >
                APK indir
                <span aria-hidden>↓</span>
              </a>
            )}

            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-on-accent transition-colors hover:bg-accent/90"
              >
                Canlı siteyi aç
                <span aria-hidden>↗</span>
              </a>
            )}

            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface"
              >
                <GitHubIcon />
                GitHub
              </a>
            )}
            <Stats stats={stats} />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function ArchiveCard({
  project,
  stats,
  onOpen,
  onOpenLightbox,
}: {
  project: Project;
  stats: RepoStats | null;
  onOpen: OpenPanel;
  onOpenLightbox: OpenLightbox;
}) {
  const modes = panelModesOf(project);
  const gallery = project.gallery;
  const cover = gallery?.[0]?.src ?? project.image;
  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-surface card-elevated p-5 text-left transition-colors hover:border-accent/40">
      {cover && (
        <div className="relative -mx-5 -mt-5 mb-4 aspect-video overflow-hidden rounded-t-2xl border-b border-border bg-surface-2 w-[calc(100%+2.5rem)]">
          {gallery ? (
            <button
              type="button"
              onClick={() => onOpenLightbox(project, 0)}
              aria-haspopup="dialog"
              aria-label={`${project.title} görsellerini büyüt (${gallery.length} görsel)`}
              className="block h-full w-full cursor-zoom-in"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cover}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={`${project.title} görseli`}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
            />
          )}
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-background/80 px-2.5 py-1 text-xs text-muted backdrop-blur">
            {statusLabel[project.status]}
          </span>
          {gallery && gallery.length > 1 && (
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-foreground/70 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur"
            >
              1/{gallery.length}
            </span>
          )}
        </div>
      )}
      <div className="flex items-center justify-between gap-3 w-full">
        <h4 className="font-display text-base font-semibold text-foreground">
          {project.title}
        </h4>
        {project.github && (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-foreground transition-colors"
            aria-label={`${project.title} GitHub reposu`}
          >
            <GitHubIcon />
          </a>
        )}
      </div>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
        {project.tagline}
      </p>
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {project.tech.slice(0, 3).map((t) => (
          <li
            key={t}
            className="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs text-muted"
          >
            {t}
          </li>
        ))}
      </ul>
      {(modes.length > 0 || stats) && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 w-full">
          <span className="inline-flex flex-wrap items-center gap-2">
            {modes.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onOpen(project, mode)}
                aria-haspopup="dialog"
                aria-label={`${project.title}: ${modeLabel[mode]}`}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-accent/40 bg-accent/5 px-3 text-xs font-medium text-accent transition-colors hover:bg-accent/15 cursor-pointer"
              >
                {modeLabel[mode]}
                <ArrowIcon />
              </button>
            ))}
          </span>
          <Stats stats={stats} />
        </div>
      )}
    </article>
  );
}

type ProjectsClientProps = {
  statsBySlug: Record<string, RepoStats | null>;
};

export function ProjectsClient({ statsBySlug }: ProjectsClientProps) {
  const [active, setActive] = useState<{ project: Project; mode: PanelMode } | null>(null);
  const openPanel: OpenPanel = (project, mode) => setActive({ project, mode });
  const [lightbox, setLightbox] = useState<{ project: Project; index: number } | null>(null);
  const openLightbox: OpenLightbox = (project, index) => setLightbox({ project, index });
  // Pencereler body'ye taşınır: bölüm kapsayıcısının `relative z-10` yığın bağlamı içinde
  // kalınca sabit üst menü (z-50) pencerenin üstüne çıkıyordu. Sunucuda body yok.
  const onClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const [filter, setFilter] = useState<ProjectCategory | "Tümü">("Tümü");

  // Telefonda "Diğer projeler" listesinin ilk TELEFON_ILK kartı görünür, kalanı düğmeyle açılır.
  const TELEFON_ILK = 6;
  const [hepsi, setHepsi] = useState(false);

  const academic = projects.filter((p) => p.categories.includes(ACADEMIC));
  const featured = projects.filter((p) => p.featured && !p.categories.includes(ACADEMIC));
  const archive = projects.filter((p) => !p.featured && !p.categories.includes(ACADEMIC));
  const filtered =
    filter === "Tümü" ? archive : archive.filter((p) => p.categories.includes(filter));
  // Yalnızca diğer projelerde karşılığı olan kategoriler çip olarak görünür.
  const chips: (ProjectCategory | "Tümü")[] = [
    "Tümü",
    ...projectCategories.filter((c) => archive.some((p) => p.categories.includes(c))),
  ];

  return (
    <>
      {academic.length > 0 && (
        <div id="akademik" className="mb-20 scroll-mt-24 md:mb-28">
          <Reveal className="mb-8">
            <h3 className="font-display text-xl font-semibold text-foreground sm:text-2xl">
              Akademik
            </h3>
            <p className="mt-1 text-muted">
              Kendi kendime öğrenme yolculuğum: müfredatını kendim kurduğum, her gün çalıştığım projeler.
            </p>
          </Reveal>
          <div className="space-y-14 md:space-y-20">
            {academic.map((project, i) => (
              <FeaturedProject
                key={project.slug}
                project={project}
                stats={statsBySlug[project.slug] ?? null}
                flip={i % 2 === 1}
                onOpen={openPanel}
                onOpenLightbox={openLightbox}
              />
            ))}
          </div>
        </div>
      )}

      <div className="space-y-14 md:space-y-20">
        {featured.map((project, i) => (
          <FeaturedProject
            key={project.slug}
            project={project}
            stats={statsBySlug[project.slug] ?? null}
            flip={i % 2 === 1}
            onOpen={openPanel}
            onOpenLightbox={openLightbox}
          />
        ))}
      </div>


      {archive.length > 0 && (
        <>
          <Reveal className="mb-6 mt-24 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="font-display text-xl font-semibold text-foreground">
              Diğer projeler{" "}
              <span className="font-sans text-sm font-normal text-muted">
                ({filtered.length})
              </span>
            </h3>
            <LayoutGroup>
              <div role="group" aria-label="Projeleri filtrele" className="flex flex-wrap gap-2">
                {chips.map((chip) => {
                  const selected = chip === filter;
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setFilter(chip)}
                      aria-pressed={selected}
                      className={`relative h-9 rounded-full px-4 text-sm font-medium transition-colors cursor-pointer ${
                        selected
                          ? "text-on-accent"
                          : "text-muted ring-1 ring-inset ring-border hover:text-foreground"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="project-filter-pill"
                          className="absolute inset-0 rounded-full bg-accent"
                          transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
                        />
                      )}
                      <span className="relative">{chip}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </Reveal>
          <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {filtered.map((project, i) => (
                <motion.div
                  key={project.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25, ease: [0.21, 0.47, 0.32, 0.98] }}
                  className={`h-full ${!hepsi && i >= TELEFON_ILK ? "hidden sm:block" : ""}`}
                >
                  <ArchiveCard
                    project={project}
                    stats={statsBySlug[project.slug] ?? null}
                    onOpen={openPanel}
                    onOpenLightbox={openLightbox}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          {!hepsi && filtered.length > TELEFON_ILK && (
            <div className="mt-6 text-center sm:hidden">
              <button
                type="button"
                onClick={() => setHepsi(true)}
                className="inline-flex h-11 items-center rounded-full border border-border px-6 text-sm font-medium text-foreground transition-colors hover:bg-surface cursor-pointer"
              >
                Tümünü göster ({filtered.length})
              </button>
            </div>
          )}
        </>
      )}

      {onClient &&
        createPortal(
          <AnimatePresence>
            {active?.mode === "simulate" && (
              <ProjectSimulator
                key={active.project.slug}
                project={active.project}
                onClose={() => setActive(null)}
              />
            )}
            {active?.mode === "architecture" && active.project.architecture && (
              <ProjectArchitecturePanel
                key={active.project.slug}
                project={active.project}
                architecture={active.project.architecture}
                onClose={() => setActive(null)}
              />
            )}
            {lightbox?.project.gallery && (
              <ProjectLightbox
                key={`galeri-${lightbox.project.slug}`}
                project={lightbox.project}
                images={lightbox.project.gallery}
                startIndex={lightbox.index}
                onClose={() => setLightbox(null)}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
