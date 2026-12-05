import Link from "next/link";
import type { NavLink, CartPlacement } from "./navTypes";

type NavCartProps = {
  link: NavLink;
  placement: CartPlacement;
};

const placementClasses: Record<CartPlacement, string> = {
  shelf: "text-slate-950 bg-slate-600 hover:h-26 transition-all duration-300 ease-in-out",
  console: "-mt-8 text-xl text-slate-900 bg-slate-500 pointer-events-none",
};

export default function NavCart({ link, placement }: NavCartProps) {
  return (
    <Link
      href={link.href}
      aria-current={placement === "console" ? "page" : undefined}
      className={`h-24 w-48 px-3 py-3 rounded-t-xl rounded-b text-center relative overflow-hidden border-2 border-slate-900/50 ${placementClasses[placement]}`}
    >
      <img src="https://images.unsplash.com/photo-1650963310446-011fc6a28367?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" alt="" className="rounded-t-xl border border-slate-950/50" />
      <span className={`absolute top-6 left-0 w-48 text-center h-24 
        ${placement == "console" ? "bg-linear-to-b from-transparent via-transparent via-60% to-black/50 to-70%" : ""}
        `}>{link.label}</span>
    </Link>
  );
}