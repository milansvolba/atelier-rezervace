"use client";

import { usePathname } from "next/navigation";

// Odkaz "Přihlásit" v hlavičce se ukazuje jen mimo /admin — jakmile je člověk
// na admin stránce, přihlášení/odhlášení řeší rovnou ona sama, ať se to nezdvojuje.
export default function HeaderNav() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-0 font-display">
      {pathname !== "/" && (
        <a href="/" className="inline-flex items-center min-h-[44px] px-1 text-lg sm:text-base text-gray-700 hover:text-gray-900">
          Rezervace
        </a>
      )}
      {pathname !== "/kurzy" && (
        <a href="/kurzy" className="inline-flex items-center min-h-[44px] px-1 text-lg sm:text-base text-gray-700 hover:text-gray-900">
          Kurzy
        </a>
      )}
      <a href="/admin" className="inline-flex items-center min-h-[44px] px-1 text-lg sm:text-base text-gray-700 hover:text-gray-900">
        Přihlásit
      </a>
    </div>
  );
}
