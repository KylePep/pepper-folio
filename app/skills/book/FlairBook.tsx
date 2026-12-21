import { useEffect, useRef, useState } from "react";
import {
  SKILLS,
  flairColor,
  getFlairPalette,
  getProjectFlair,
  type Project,
  type SkillId,
  type StackLayer,
} from "@/lib/projects";
import SpellBook from "./SpellBook";
import FlairCard from "./FlairCard";
import { paginateFlair, spreadOfPage, type FlairRow } from "./flairPages";

const palette = getFlairPalette();
const { pages, starts } = paginateFlair(palette);
const TOTAL_PAGES = pages.length + 1; // + contents
const LAST_SPREAD = spreadOfPage(TOTAL_PAGES - 1);

/** Flair spellbook: a contents page, then paged skill lists. Tapping a flair opens its card. */
export default function FlairBook({ active }: { active?: Project }) {
  const [spread, setSpread] = useState(0);
  const [openId, setOpenId] = useState<SkillId | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const pulled = new Set<SkillId>(active ? getProjectFlair(active) : []);

  const leftPage = spread * 2;
  const rightPage = leftPage + 1;
  const hasRight = rightPage < TOTAL_PAGES;

  const openCard = (id: SkillId, el: HTMLElement) => {
    opener.current = el;
    setOpenId(id);
  };
  const closeCard = () => {
    setOpenId(null);
    opener.current?.focus();
    opener.current = null;
  };
  // After a contents jump, focus the target category heading once its spread has rendered.
  const [jump, setJump] = useState<{ layer: StackLayer } | null>(null);
  useEffect(() => {
    if (jump) document.querySelector<HTMLElement>(`[data-layer-heading="${jump.layer}"]`)?.focus();
  }, [jump]);
  /** Every spread change closes the card. */
  const goTo = (update: (s: number) => number) => {
    setOpenId(null);
    opener.current = null;
    setSpread((s) => Math.min(LAST_SPREAD, Math.max(0, update(s))));
  };

  const renderPage = (page: number) => {
    if (page >= TOTAL_PAGES) return null;
    if (page === 0) return <Contents
        onGo={(p, layer) => {
          setJump({ layer });
          goTo(() => spreadOfPage(p));
        }}
      />;
    return (
      <FlairPage rows={pages[page - 1]} pulled={pulled} onOpen={openCard} />
    );
  };

  return (
    <SpellBook
      title="Flair book"
      turnIndex={spread}
      left={renderPage(leftPage)}
      right={renderPage(rightPage)}
      footer={{
        label: spread === 0 ? "Contents · 1" : hasRight ? `${leftPage} · ${rightPage}` : `${leftPage}`,
        canBack: spread > 0,
        canForward: spread < LAST_SPREAD,
        onTurn: (d) => goTo((s) => s + d),
      }}
    >
      {openId && <FlairCard key={openId} id={openId} onClose={closeCard} />}
    </SpellBook>
  );
}

function Contents({ onGo }: { onGo: (page: number, layer: StackLayer) => void }) {
  return (
    <div>
      <h3 className="mb-1 font-pixel-mono text-[8px] uppercase">Contents</h3>
      <ul className="flex flex-col">
        {palette.map((g) => {
          const start = starts[g.layer];
          if (start === undefined) return null;
          return (
            <li key={g.layer}>
              <button
                type="button"
                onClick={() => onGo(start, g.layer)}
                aria-label={`${g.label}, page ${start}`}
                className="flex w-full items-baseline gap-1 py-px text-left md:py-0.5 text-base leading-tight hover:underline"
              >
                <span className="truncate">{g.label}</span>
                <span aria-hidden className="min-w-2 flex-1 translate-y-[-3px] border-b border-dotted border-[#3f3222]/60" />
                <span>{start}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function FlairPage({
  rows,
  pulled,
  onOpen,
}: {
  rows: FlairRow[];
  pulled: ReadonlySet<SkillId>;
  onOpen: (id: SkillId, el: HTMLElement) => void;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      {rows.map((row) =>
        row.kind === "header" ? (
          <h3 key={`h-${row.layer}`} data-layer-heading={row.layer} tabIndex={-1} className="mb-0.5 font-pixel-mono text-[8px] uppercase leading-tight">
            {row.label}
          </h3>
        ) : (
          <button
            key={row.id}
            type="button"
            data-pulled={pulled.has(row.id) ? "" : undefined}
            onClick={(e) => onOpen(row.id, e.currentTarget)}
            className={`flex items-center gap-1.5 py-0.5 text-left text-base leading-tight hover:underline ${
              pulled.has(row.id) ? "opacity-30" : ""
            }`}
          >
            <span className="flair-shard" style={{ "--shard": flairColor(row.layer) } as React.CSSProperties} aria-hidden />
            <span className="min-w-0">{SKILLS[row.id].label}</span>
          </button>
        ),
      )}
    </div>
  );
}
