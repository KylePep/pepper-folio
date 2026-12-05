import NavCart from "./NavCart";
import type { NavLink } from "./navTypes";

type NavConsoleProps = {
  link?: NavLink;
};

export default function NavConsole({ link }: NavConsoleProps) {
  return (
    <div className="h-24 w-64 flex justify-center bg-slate-900 border-2 border-slate-950 rounded-t-lg">
      {link ? (
        <NavCart key={link.href} link={link} placement="console" />
      ) : (
        <span className="self-center text-slate-500">NO CART</span>
      )}
    </div>
  );
}