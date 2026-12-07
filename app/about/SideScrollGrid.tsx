import { ReactNode } from "react";

type SideScrollGridProps = {
  cols?: number;
  rows?: number;
  colWidth?: string;
  showGrid?: boolean;
  className?: string;
  children?: ReactNode;
};

export default function SideScrollGrid({
  cols = 3,
  rows = 3,
  colWidth = "20rem",
  showGrid = false,
  className = "",
  children,
}: SideScrollGridProps) {
  return (
    <section
      className={`grid h-full shrink-0 [--col-w:7rem] lg:[--col-w:20rem] ${className}`}
      style={{
        gridTemplateColumns: `repeat(${cols}, var(--col-w))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
      }}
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