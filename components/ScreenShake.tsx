"use client"

import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useRef } from "react";

export default function ScreenShake({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathName = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    ref.current?.animate(
      [
        { transform: "translate(0, 0)" },
        { transform: "translate(-4px, 2px) rotate(-0.3deg)" },
        { transform: "translate(4px, -2px) rotate(0.3deg)" },
        { transform: "translate(-3px, 1px)" },
        { transform: "translate(2px, -1px)" },
        { transform: "translate(0, 0)" },
      ],
      { duration: 300, easing: "ease-out", delay: 400 }
    );
  }, [pathName]);

  return (
    <div ref={ref} className="flex min-h-0 flex-1 h-full w-full">
      {children}
    </div>
  )
}