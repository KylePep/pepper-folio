import Link from "next/link";
import type { NavLink, CartPlacement } from "./navTypes";
import { MouseEvent, useState } from "react";
import { useRouter } from "next/navigation";

type NavCartProps = {
  link: NavLink;
  placement: CartPlacement;
  returning?: boolean;
};

const LIFT_MS = 300;

const placementClasses: Record<CartPlacement, string> = {
  shelf: "text-slate-950 bg-slate-600 hover:h-26 transition-all duration-300 ease-in-out",
  console: "cart-insert -mt-8 text-slate-900 bg-slate-500 pointer-events-none",
};

export default function NavCart({ link, placement, returning = false }: NavCartProps) {
  const router = useRouter();
  const [lifting, setLifting] = useState(false);

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    if (placement !== "shelf") return;
    // Let Ctrl/Cmd/Shift-click open a new tab like a normal link
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    // Skip the animation if the user prefers reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    e.preventDefault();
    if (lifting) return;

    setLifting(true);
    setTimeout(() => router.push(link.href), LIFT_MS);
  }
  return (
    <Link
      href={link.href}
      onClick={handleClick}
      aria-current={placement === "console" ? "page" : undefined}
      className={`h-24 w-48 px-3 py-3 rounded-t-xl rounded-b text-center relative overflow-hidden border-2 border-slate-900/50 ${placementClasses[placement]} ${lifting ? "-translate-y-8 h-26" : ""} ${returning ? "cart-return" : ""}`}
    >
      <img src="https://images.unsplash.com/photo-1650963310446-011fc6a28367?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" alt="" className="rounded-t-xl border border-slate-950/50" />
      <span className={`absolute top-6 left-0 w-48 text-center h-24 
        ${placement == "console" ? "bg-linear-to-b from-transparent via-transparent via-60% to-black/50 to-70%" : ""}
        `}>{link.label}</span>
    </Link>
  );
}