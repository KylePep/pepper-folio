import type { CSSProperties } from "react";
import NavCart from "./NavCart";
import type { NavLink } from "./navTypes";

type NavConsoleProps = {
  link?: NavLink;
};

export default function NavConsole({ link }: NavConsoleProps) {
  return (
    <div data-console-slot className="h-16 lg:h-24 w-32 lg:w-64 flex flex-1 flex-col gap-2 justify-between items-center bg-slate-900 border-t-4 border-x-8 lg:border-x-16 border-slate-950 rounded-t-lg">
      {/* data-console-seat: the home-page drag measures this box to know where a cart sits.
          Both spans must keep the same size and position. */}
      {link ? (
        <span data-console-seat className="flex items-end h-1/2 w-25 lg:w-50">
          <NavCart key={link.href} link={link} placement="console" />
        </span>
      ) : (
        <span data-console-seat className="flex items-end text-slate-500 h-1/2 border-b-8 border-slate-950 w-25 lg:w-50"></span>
      )}
      <div className="flex justify-center bg-slate-700 h-1/2 w-20 px-1 rounded-t-md border-x-2 border-slate-800 lg:border-x-4 lg:h-10 lg:w-40 lg:py-1 lg:rounded-t-xl">
        {/* Power symbol: one element = image + tint + mask share the exact same box.
            No cart = off (dark), cart = its accent color */}
        <div
          aria-hidden="true"
          className="console-power h-full w-full"
          style={{ "--power-color": link?.accentColor } as CSSProperties}
        />
      </div>
    </div>
  );
}