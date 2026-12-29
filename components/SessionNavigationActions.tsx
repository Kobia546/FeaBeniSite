"use client";

import { usePathname } from "next/navigation";

export default function SessionNavigationActions({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const inAdministration = pathname === "/administration" || pathname.startsWith("/administration/");
  return (
    <>
      {isAdmin && !inAdministration && (
        <a className="mc-login mc-member-login mc-session-return" href="/administration">← Retour à l’espace administration</a>
      )}
      <form action="/auth/signout" method="post" className="mc-header-signout">
        <button className="mc-login mc-member-login" type="submit">↪ Déconnexion</button>
      </form>
    </>
  );
}
