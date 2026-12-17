import { CSSProperties, ReactNode } from "react";

type SideScrollGridProps = {
  cols?: number;
  rows?: number;
  showGrid?: boolean;
  className?: string;
  children?: ReactNode;
};

export default function SideScrollGrid({
  cols = 5,
  rows = 5,
  showGrid = false,
  className = "",
  children,
}: SideScrollGridProps) {
  return (
    <section
      // --per-screen: how many grids share one screen (1 on mobile, 2 on desktop)
      className={`grid h-full shrink-0 [--per-screen:1] lg:[--per-screen:2] ${className}`}
      style={
        {
          gridTemplateColumns: `repeat(${cols}, calc(100cqw / var(--per-screen) / ${cols}))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        } as CSSProperties
      }
    >
      {showGrid &&
        Array.from({ length: cols * rows }, (_, i) => {
          const col = (i % cols) + 1;
          const row = Math.floor(i / cols) + 1;
          return (
            <div
              key={`guide-${i}`}
              style={{ gridColumn: col, gridRow: row }}
              className="pointer-events-none border border-dashed border-white/40 p-1 text-xs text-white/70"
            >
              col {col}, row {row}
            </div>
          );
        })}
      {children}
    </section>
  );
}

// GridCell unchanged

type GridCellProps = {
  col: number;
  row: number;
  colSpan?: number;
  rowSpan?: number;
  className?: string;
  children?: ReactNode;
};

export function GridCell({
  col,
  row,
  colSpan = 1,
  rowSpan = 1,
  className = "",
  children,
}: GridCellProps) {
  return (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{
        gridColumn: `${col} / span ${colSpan}`,
        gridRow: `${row} / span ${rowSpan}`,
      }}
    >
      {children}
    </div>
  )
}