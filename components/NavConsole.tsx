import NavCart from "./NavCart";
import type { NavLink } from "./navTypes";

type NavConsoleProps = {
  link?: NavLink;
};

export default function NavConsole({ link }: NavConsoleProps) {
  return (
    <div data-console-slot className="h-12 lg:h-24 w-32 lg:w-64 flex flex-1 flex-col justify-between items-center bg-slate-900 border-t-4 border-x-8 lg:border-x-16 border-slate-950 rounded-t-lg">
      {link ? (
        <NavCart key={link.href} link={link} placement="console" />
      ) : (
        <span className="flex items-end text-slate-500 h-full border-b-8 border-slate-950 w-25 lg:w-50 my-3"></span>
      )}
      <div className="bg-slate-700 w-20 lg:w-40 lg:py-1 rounded-t-xl text-center">
        <span className="text-xs lg:text-auto">-K---</span>

      </div>
    </div>
  );
}