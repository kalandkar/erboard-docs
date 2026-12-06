"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOCS_NAV, slugToHref } from "@/lib/navigation";

export function DocsSidebar() {
  const pathname = usePathname() || "/docs/";
  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;

  return (
    <aside
      data-pagefind-ignore
      className="hidden w-64 shrink-0 border-r border-slate-200/80 py-8 pr-6 md:block dark:border-slate-800/80"
    >
      <div className="sticky top-24 max-h-[calc(100vh-7rem)] space-y-6 overflow-y-auto pr-2">
        {DOCS_NAV.map((group) => (
          <div key={group.title}>
            <h3 className="mb-2 px-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {group.title}
            </h3>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const href = slugToHref(item.slug);
                const active = normalizedPath === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={`block rounded-lg px-2.5 py-1.5 text-sm transition ${
                        active
                          ? "bg-sky-500/12 font-semibold text-sky-600 dark:text-sky-400"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
                      }`}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
