"use client";

import { useState } from "react";
import Modal from "./Modal";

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
  const [open, setOpen] = useState(false);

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

      <Modal open={open} onClose={() => setOpen(false)} title="Contact">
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
      </Modal>
    </>
  );
}
