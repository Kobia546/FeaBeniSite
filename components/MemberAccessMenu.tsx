"use client";

import { useEffect, useRef, useState } from "react";

export default function MemberAccessMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div className="mc-member-access" ref={root}>
      <button className="mc-login mc-member-login mc-member-access-trigger" type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(value => !value)}>
        <span aria-hidden="true">♟</span> Connexion <span aria-hidden="true">⌄</span>
      </button>
      {open && (
        <div className="mc-member-access-menu" role="menu">
          <a href="/connexion" role="menuitem" onClick={() => setOpen(false)}>
            <strong>Espace connexion</strong>
            <span>Je suis déjà membre</span>
          </a>
          <a href="/inscription" role="menuitem" onClick={() => setOpen(false)}>
            <strong>Devenir membre</strong>
            <span>Je souhaite rejoindre MC2G</span>
          </a>
        </div>
      )}
    </div>
  );
}
