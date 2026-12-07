"use client";

import { useId, useState } from "react";
import { COLORS, ZONE_NAMES } from "@/lib/mapTheme";

type ZoneKey = Exclude<keyof typeof ZONE_NAMES, "unexplored">;

// Drawn in this order. Add a key here when you add a zone.
const ZONE_ORDER: ZoneKey[] = ["citadel", "market", "workshop", "wilds"];

function ZoneSwatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      className="inline-block h-3.5 w-3.5 shrink-0 rounded-[2px] border"
      style={{ backgroundColor: `${color}55`, borderColor: color }}
    />
  );
}

function LineSwatch({ color, dashed = false }: { color: string; dashed?: boolean }) {
  return (
    <svg aria-hidden width="22" height="10" viewBox="0 0 22 10" className="shrink-0">
      <path
        d="M1 7 Q 6 1, 11 5 T 21 3"
        fill="none"
        stroke={color}
        strokeWidth={dashed ? 1.75 : 2.25}
        strokeDasharray={dashed ? "3 2" : undefined}
        strokeLinecap="round"
      />
    </svg>
  );
}

function StartSwatch() {
  return (
    <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className="shrink-0">
      <path
        d="M7 1 L8.6 5.2 L13 5.4 L9.6 8.2 L10.8 12.6 L7 10.1 L3.2 12.6 L4.4 8.2 L1 5.4 L5.4 5.2 Z"
        fill={COLORS.start}
        stroke={COLORS.ink}
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FogSwatch() {
  return (
    <span
      aria-hidden
      className="inline-block h-3.5 w-3.5 shrink-0 rounded-[2px]"
      style={{
        backgroundColor: COLORS.unexplored,
        opacity: 0.75,
        backgroundImage:
          "repeating-linear-gradient(45deg, transparent 0 2px, rgba(244,236,216,0.25) 2px 3px)",
      }}
    />
  );
}

function Row({ swatch, label }: { swatch: React.ReactNode; label: string }) {
  return (
    <li className="flex items-center gap-2">
      {swatch}
      <span>{label}</span>
    </li>
  );
}

export default function MapLegend({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(true);
  const panelId = useId();

  return (
    <aside
      aria-label="Map key"
      className={`pointer-events-auto w-56 rounded-md border-2 shadow-[0_2px_8px_rgba(60,40,20,0.35)] ${className}`}
      style={{
        backgroundColor: COLORS.halo,
        borderColor: COLORS.coastline,
        color: COLORS.ink,
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-semibold tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ outlineColor: COLORS.ink }}
      >
        <span>Map Key</span>
        <span aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="border-t px-3 pb-3 pt-2 text-xs"
        style={{ borderColor: `${COLORS.coastline}66` }}
      >
        <h3 className="mb-1.5 text-[0.65rem] font-semibold uppercase tracking-widest opacity-70">
          Regions
        </h3>
        <ul className="mb-3 space-y-1.5">
          {ZONE_ORDER.map((key) => (
            <Row key={key} swatch={<ZoneSwatch color={COLORS[key]} />} label={ZONE_NAMES[key]} />
          ))}
          <Row swatch={<FogSwatch />} label={ZONE_NAMES.unexplored} />
        </ul>

        <h3 className="mb-1.5 text-[0.65rem] font-semibold uppercase tracking-widest opacity-70">
          Landmarks
        </h3>
        <ul className="space-y-1.5">
          <Row swatch={<StartSwatch />} label="Start here" />
          <Row swatch={<LineSwatch color={COLORS.road} dashed />} label="Road" />
          <Row swatch={<LineSwatch color={COLORS.river} />} label="River" />
        </ul>
      </div>
    </aside>
  );
}