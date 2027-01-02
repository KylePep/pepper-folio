"use client";

import { useState } from "react";
import Modal from "./Modal";
import { useShare } from "./useShare";
import { CONTACT as LINKS } from "@/lib/contact";

const linkClass =
  "flex items-center justify-between border-2 border-white/40 px-4 py-3 text-sm transition hover:border-white hover:bg-white/10 focus-visible:border-white focus-visible:outline-none";

type ContactModalProps = {
  /** Classes for the "Contact" trigger button so it matches the other nav items */
  triggerClassName?: string;
};

export function ContactModal({ triggerClassName = "" }: ContactModalProps) {
  const [open, setOpen] = useState(false);
  const { share, status } = useShare();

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
            <a href={LINKS.email} className={linkClass}>
              Email <span aria-hidden>→</span>
            </a>
          </li>
          {/* Resume only shows here below lg. At lg and up it's in the nav instead. */}
          <li className="lg:hidden">
            <a href={LINKS.resume} target="_blank" rel="noopener" className={linkClass}>
              Resume <span aria-hidden>→</span>
            </a>
          </li>
          <li>
            <button type="button" onClick={share} className={`${linkClass} w-full`}>
              <span aria-live="polite">
                {status === "copied" ? "Link copied!" : status === "failed" ? "Couldn't share" : "Share"}
              </span>
              <span className="hn hn-share" aria-hidden />
            </button>
          </li>
        </ul>
      </Modal>
    </>
  );
}
