"use client";

import { useEffect, useRef, useState } from "react";

export default function MemberJoinMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, [open]);

  return (
    <div className="mc-member-join-wrap" ref={rootRef}>
      <button
        type="button"
        className="mc-login mc-become-member"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(value => !value)}
      >
        Devenir membre <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <div className="mc-member-join-menu" role="menu">
          <a role="menuitem" href="/partenariat" onClick={() => setOpen(false)}>
            Partenaire de FEA BENIDEDIEU MINISTRIES
          </a>
          <a role="menuitem" href="/inscription" onClick={() => setOpen(false)}>
            Membre de la Maison Charismatique de la 2nde Gloire
          </a>
        </div>
      )}
    </div>
  );
}
