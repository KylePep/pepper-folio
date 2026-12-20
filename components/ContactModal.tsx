"use client";

import { useEffect, useRef, useState } from "react";

// TODO: swap in your real URLs
const LINKS = {
  github: "https://github.com/KylePep",
  linkedin: "https://www.linkedin.com/in/kyle-peppersack/",
  email: "kylepcodes@gmail.com",
  resume: "/resume.pdf",
};

const linkClass =
  "flex items-center justify-between border-2 border-white/40 px-4 py-3 text-sm transition hover:border-white hover:bg-white/10 focus-visible:border-white focus-visible:outline-none";

type ContactModalProps = {
  /** Classes for the "Contact" trigger button so it matches the other nav items */
  triggerClassName?: string;
};

export function ContactModal({ triggerClassName = "" }: ContactModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // Keep the native <dialog> in sync with state and lock page scroll while open
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();

    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={triggerClassName}
      >
        Contact
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="contact-title"
        // Fires on Esc and on dialog.close()
        onClose={() => setOpen(false)}
        // Clicking the backdrop (the dialog element itself, outside the panel) closes it
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        className="m-auto w-[min(90vw,22rem)] bg-transparent p-3 text-white backdrop:bg-black/70"
      >
        <div className="font-pixel-mono pixel-bubble">
          <div className="mb-6 flex items-center justify-between">
            <h2 id="contact-title" className="text-lg">
              Contact
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="cursor-pointer px-2 text-lg leading-none hover:opacity-70"
            >
              ✕
            </button>
          </div>

          <ul className="flex flex-col gap-3">
            <li>
              <a href={LINKS.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
                GitHub <span aria-hidden>→</span>
              </a>
            </li>
            <li>
              <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
                LinkedIn <span aria-hidden>→</span>
              </a>
            </li>
            <li>
              <a href={LINKS.email} target="_blank" rel="noopener noreferrer" className={linkClass}>
                Email <span aria-hidden>→</span>
              </a>
            </li>
            {/* Resume only shows here below lg. At lg and up it's in the nav instead. */}
            <li className="lg:hidden">
              <a href={LINKS.resume} target="_blank" rel="noopener" className={linkClass}>
                Resume <span aria-hidden>→</span>
              </a>
            </li>
          </ul>
        </div>
      </dialog>
    </>
  );
}