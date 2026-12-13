import type { Achievement } from "../../projectDetails";

export function Achievements({ items }: { items: Achievement[] }) {
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {items.map((a, i) => (
        <li
          key={a.id}
          className="qv-pop flex items-center gap-3 rounded-md border border-amber-900/15 bg-white/45 px-3 py-2"
          style={{ animationDelay: `${450 + i * 90}ms` }}
        >
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[#f4ecd8] text-base text-[var(--accent)] shadow-[0_0_0_3px_rgb(244_236_216),0_0_0_4px_rgb(120_53_15/0.15)]"
          >
            {a.icon}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-tight">{a.title}</span>
            <span className="block text-xs text-stone-500">{a.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
