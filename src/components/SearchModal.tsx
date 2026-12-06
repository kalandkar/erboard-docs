"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, FileText, Hash, X } from "lucide-react";
import { FLAT_NAV, slugToHref } from "@/lib/navigation";

interface PagefindSubResult {
  title: string;
  url: string;
  excerpt: string;
}

interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: {
    title?: string;
  };
  sub_results?: PagefindSubResult[];
}

interface PagefindSearchHit {
  id: string;
  data: () => Promise<PagefindResultData>;
}

interface PagefindModule {
  init?: () => Promise<void>;
  search: (query: string) => Promise<{ results: PagefindSearchHit[] }>;
}

interface DisplayHit {
  id: string;
  kind: "PAGE" | "SECTION";
  title: string;
  url: string;
  excerptHtml: string;
  breadcrumb: string;
}

function normalizeUrl(rawUrl: string): string {
  // Pagefind outputs URLs relative to `out/` such as `/docs/installation/index.html#option-a`
  const [pathPart, hashPart] = rawUrl.split("#");
  let cleanPath = pathPart.replace(/index\.html$/, "");
  if (!cleanPath.startsWith("/")) cleanPath = `/${cleanPath}`;
  if (cleanPath.length > 1 && !cleanPath.endsWith("/")) cleanPath = `${cleanPath}/`;
  return hashPart ? `${cleanPath}#${hashPart}` : cleanPath;
}

function formatBreadcrumb(url: string): string {
  const clean = url.split("#")[0].replace(/^\/|\/$/g, "");
  if (!clean) return "Home";
  return clean
    .split("/")
    .map((part) => part.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))
    .join(" / ");
}

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const pagefindRef = useRef<PagefindModule | null>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<DisplayHit[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  // Sync initial ?s= parameter when modal opens
  useEffect(() => {
    if (!open) return;
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("s") ?? "";
    if (initial && !query) {
      setQuery(initial);
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Lazily load static Pagefind Wasm runtime from /pagefind/pagefind.js
  useEffect(() => {
    if (!open || pagefindRef.current) return;
    let cancelled = false;
    (async () => {
      try {
        // Dynamic import bypasses webpack/Turbopack static analysis so `next build`
        // succeeds cleanly before `npx pagefind --site out` generates `/pagefind/pagefind.js`.
        const importer = new Function("p", "return import(p)");
        const mod = (await importer("/pagefind/pagefind.js")) as PagefindModule;
        if (mod.init) await mod.init();
        if (!cancelled) {
          pagefindRef.current = mod;
          setUsingFallback(false);
        }
      } catch {
        // In `next dev` before running `npm run build:search-dev`, fall back cleanly to nav metadata
        if (!cancelled) setUsingFallback(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  // Sync URL query param (?s=...) via History API without reloading (Ghostty pattern)
  useEffect(() => {
    if (!open) return;
    const url = new URL(window.location.href);
    if (query.trim()) {
      url.searchParams.set("s", query.trim());
    } else {
      url.searchParams.delete("s");
    }
    window.history.replaceState({}, "", url.toString());
  }, [query, open]);

  // Execute search on query change
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setHits([]);
      setActiveIndex(0);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const run = async () => {
      if (pagefindRef.current) {
        try {
          const res = await pagefindRef.current.search(trimmed);
          const loaded = await Promise.all(res.results.slice(0, 8).map((r) => r.data()));
          if (cancelled) return;

          const items: DisplayHit[] = [];
          for (const page of loaded) {
            const subResults = page.sub_results ?? [];
            if (subResults.length > 0) {
              for (const sub of subResults.slice(0, 3)) {
                const url = normalizeUrl(sub.url);
                items.push({
                  id: `${url}::${sub.title}`,
                  kind: url.includes("#") ? "SECTION" : "PAGE",
                  title: sub.title || page.meta.title || "Documentation",
                  url,
                  excerptHtml: sub.excerpt,
                  breadcrumb: formatBreadcrumb(url),
                });
              }
            } else {
              const url = normalizeUrl(page.url);
              items.push({
                id: url,
                kind: "PAGE",
                title: page.meta.title || "Documentation",
                url,
                excerptHtml: page.excerpt,
                breadcrumb: formatBreadcrumb(url),
              });
            }
          }
          setHits(items.slice(0, 12));
          setActiveIndex(0);
          setLoading(false);
          return;
        } catch {
          // Fall through to metadata fallback
        }
      }

      // Lightweight local fallback when running `next dev` without a built Pagefind index
      const lower = trimmed.toLowerCase();
      const fallbackHits: DisplayHit[] = FLAT_NAV.filter(
        (item) =>
          item.title.toLowerCase().includes(lower) ||
          item.description.toLowerCase().includes(lower) ||
          item.slug.toLowerCase().includes(lower)
      ).map((item) => {
        const url = slugToHref(item.slug);
        return {
          id: url,
          kind: "PAGE",
          title: item.title,
          url,
          excerptHtml: item.description,
          breadcrumb: formatBreadcrumb(url),
        };
      });

      if (!cancelled) {
        setHits(fallbackHits);
        setActiveIndex(0);
        setLoading(false);
      }
    };

    const debounce = window.setTimeout(run, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(debounce);
    };
  }, [query, open]);

  const closeAndClearUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("s");
    window.history.replaceState({}, "", url.toString());
    onClose();
  };

  const navigateTo = (url: string) => {
    closeAndClearUrl();
    router.push(url);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeAndClearUrl();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (hits.length ? (i + 1) % hits.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (hits.length ? (i - 1 + hits.length) % hits.length : 0));
      } else if (e.key === "Enter" && hits[activeIndex]) {
        e.preventDefault();
        navigateTo(hits[activeIndex].url);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, hits, activeIndex]);

  if (!open) return null;

  return (
    <div
      data-pagefind-ignore
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 px-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={closeAndClearUrl}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-[#0f172a]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-sky-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search docs, CLI flags, providers, agents..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-slate-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd
            onClick={closeAndClearUrl}
            className="cursor-pointer rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400"
          >
            Esc
          </kbd>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-2">
          {!query.trim() ? (
            <div className="p-3">
              <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Quick Links
              </p>
              <div className="space-y-1">
                {FLAT_NAV.slice(0, 6).map((item) => {
                  const href = slugToHref(item.slug);
                  return (
                    <button
                      key={href}
                      type="button"
                      onClick={() => navigateTo(href)}
                      className="flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800/70"
                    >
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {item.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : loading ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Searching static index...
            </div>
          ) : hits.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No results for <span className="font-semibold text-slate-800 dark:text-slate-200">&ldquo;{query}&rdquo;</span>
            </div>
          ) : (
            <ul className="space-y-1">
              {hits.map((hit, idx) => {
                const active = idx === activeIndex;
                return (
                  <li key={hit.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(hit.url)}
                      className={`block w-full rounded-lg px-3 py-2.5 text-left transition ${
                        active
                          ? "bg-sky-500/12 ring-1 ring-sky-500/40"
                          : "hover:bg-slate-100 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide ${
                            hit.kind === "SECTION"
                              ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          }`}
                        >
                          {hit.kind === "SECTION" ? (
                            <Hash className="h-2.5 w-2.5" />
                          ) : (
                            <FileText className="h-2.5 w-2.5" />
                          )}
                          {hit.kind}
                        </span>
                        <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {hit.title}
                        </span>
                      </div>
                      <p
                        className="pagefind-excerpt mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400"
                        dangerouslySetInnerHTML={{ __html: hit.excerptHtml }}
                      />
                      <div className="mt-1 font-mono text-[11px] text-slate-400 dark:text-slate-500">
                        {hit.breadcrumb}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>
            {usingFallback
              ? "Dev fallback mode · run npm run build for full Pagefind Wasm search"
              : "Powered by Pagefind WebAssembly · 100% static client-side search"}
          </span>
          <span className="hidden sm:inline">↑↓ Navigate · ↵ Open · Esc Close</span>
        </div>
      </div>
    </div>
  );
}
