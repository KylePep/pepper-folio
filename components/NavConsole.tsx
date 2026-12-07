import NavCart from "./NavCart";
import type { NavLink } from "./navTypes";

type NavConsoleProps = {
  link?: NavLink;
};

export default function NavConsole({ link }: NavConsoleProps) {
  return (
    <div className="h-24 w-64 flex flex-1 flex-col justify-between items-center bg-slate-900 border-t-4 border-x-16 border-slate-950 rounded-t-lg">
      {link ? (
        <NavCart key={link.href} link={link} placement="console" />
      ) : (
        <span className="flex items-end text-slate-500 h-full border-b-8 border-slate-950 w-50 my-3"></span>
      )}
      <div className="bg-slate-700 w-40 py-1 rounded-t-xl text-center">
        -K----
      </div>
    </div>
  );
}