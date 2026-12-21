import { useEffect, useId, useRef } from "react";
import { SKILLS, flairColor, type SkillId } from "@/lib/projects";

/** Small plum card laid over the book's spread, describing one flair skill. */
export default function FlairCard({ id, onClose }: { id: SkillId; onClose: () => void }) {
  const skill = SKILLS[id];
  const titleId = useId();
  const descId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onCloseRef.current();
    };
    const onDown = (e: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const color = flairColor(skill.layer);

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="absolute left-1/2 top-1/2 z-30 w-[min(90%,16rem)] -translate-x-1/2 -translate-y-1/2 border-2 border-[#f4ecd8] bg-[#1b1626] p-2.5 font-pixel-sans text-[#f4ecd8] shadow-[0_4px_0_#2a1a10]"
    >
      <div className="flex items-start gap-2">
        <span
          className="flair-shard mt-1"
          style={{ "--shard": color } as React.CSSProperties}
          aria-hidden
        />
        <h3 id={titleId} className="min-w-0 flex-1 text-lg leading-tight">
          {skill.label}
        </h3>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="px-1 leading-none text-[#f4ecd8]/80 hover:text-[#f4ecd8]"
        >
          ✕
        </button>
      </div>
      <p id={descId} className="mt-1 text-base leading-tight opacity-90">{skill.description}</p>
    </div>
  );
}
