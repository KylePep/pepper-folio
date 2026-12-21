"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type ModalProps = {
  open: boolean;
  /** Called on the ✕ button, Esc, and a click on the backdrop. */
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Width and spacing of the dialog box. */
  className?: string;
};

/**
 * Pixel-bubble modal on the native <dialog>: focus trapping, Esc and focus
 * return come from the browser. The parent owns `open`.
 */
export default function Modal({
  open,
  onClose,
  title,
  children,
  className = "w-[min(90vw,22rem)]",
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Keep the native <dialog> in sync with `open` and lock page scroll while open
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
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Fires on Esc and on dialog.close()
      onClose={onClose}
      // Clicking the backdrop (the dialog element itself, outside the panel) closes it
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`m-auto bg-transparent p-3 text-white backdrop:bg-black/70 ${className}`}
    >
      <div className="font-pixel-mono pixel-bubble">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-lg">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer px-2 text-lg leading-none hover:opacity-70"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
