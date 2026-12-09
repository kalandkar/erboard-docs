"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, FileText, Hash, X, Loader2 } from "lucide-react";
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

interface PagefindSearchResponse {
  results: PagefindSearchHit[];
}

interface PagefindInstance {
  init?: () => Promise<void>;
  preload?: (query: string, options?: Record<string, unknown>) => Promise<void>;
  search: (query: string, options?: Record<string, unknown>) => Promise<PagefindSearchResponse>;
  debouncedSearch?: (
    query: string,
    options?: Record<string, unknown>,
    debounceTimeoutMs?: number
  ) => Promise<PagefindSearchResponse | null>;
  destroy?: () => Promise<void>;
}

interface PagefindModule extends PagefindInstance {
  createInstance?: (options?: { noWorker?: boolean; basePath?: string }) => PagefindInstance;
}

export type PagefindStatus = "idle" | "loading" | "ready" | "fallback";

interface DisplayHit {
  id: string;
  kind: "PAGE" | "SECTION";
  title: string;
  url: string;
  excerptHtml: string;
  breadcrumb: string;
}

const PAGEFIND_LOAD_TIMEOUT_MS = 7000;
const PAGEFIND_SEARCH_TIMEOUT_MS = 7000;
const SEARCH_DEBOUNCE_MS = 150;

let cachedPagefind: PagefindInstance | null = null;
let pagefindLoadPromise: Promise<PagefindInstance | null> | null = null;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(`${label} timed out after ${ms}ms`));
    }, ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export function getCachedPagefind(): PagefindInstance | null {
  return cachedPagefind;
}

/**
 * Shared singleton loader for the static Pagefind Wasm runtime.
 * Safe to call repeatedly from Navbar hover/idle prefetch and SearchModal open.
 */
export function loadPagefind(): Promise<PagefindInstance | null> {
  if (typeof window === "undefined") {
    return Promise.resolve(null);
  }
  if (cachedPagefind) {
    return Promise.resolve(cachedPagefind);
  }
  if (pagefindLoadPromise) {
    return pagefindLoadPromise;
  }

  pagefindLoadPromise = (async () => {
    let instance: PagefindInstance | null = null;
    try {
      // Dynamic import bypasses webpack/Turbopack static analysis so `next build`
      // succeeds cleanly before `npx pagefind --site out` generates `/pagefind/pagefind.js`.
      const importer = new Function("p", "return import(p)") as (
        p: string
      ) => Promise<PagefindModule>;
      const mod = await withTimeout(
        importer("/pagefind/pagefind.js"),
        PAGEFIND_LOAD_TIMEOUT_MS,
        "Pagefind script load"
      );

      // Disable Pagefind's Web Worker (`pagefind-worker.js`, 42KB) via `noWorker: true`
      // so cold loads avoid the 5s worker init timeout cliff and duplicate runtime fetch.
      instance =
        typeof mod.createInstance === "function"
          ? mod.createInstance({ noWorker: true })
          : mod;

      if (instance.init) {
        await withTimeout(
          instance.init(),
          PAGEFIND_LOAD_TIMEOUT_MS,
          "Pagefind init"
        );
      }

      // `init()` returns before `loadEntry`/`loadMeta`/`loadWasm` finish; `preload("")`
      // awaits `getPtr()` so metadata + Wasm are genuinely ready (or fails fast in dev).
      if (instance.preload) {
        await withTimeout(
          instance.preload(""),
          PAGEFIND_LOAD_TIMEOUT_MS,
          "Pagefind warmup"
        );
      }

      cachedPagefind = instance;
      return instance;
    } catch {
      if (instance?.destroy) {
        instance.destroy().catch(() => {});
      }
      return null;
    } finally {
      pagefindLoadPromise = null;
    }
  })();

  return pagefindLoadPromise;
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

function mapPagefindResults(loaded: PagefindResultData[]): DisplayHit[] {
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
  return items.slice(0, 12);
}

function buildFallbackHits(trimmed: string): DisplayHit[] {
  const lower = trimmed.toLowerCase();
  return FLAT_NAV.filter(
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
}

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const skipInitialEmptyUrlSyncRef = useRef(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<DisplayHit[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pagefindStatus, setPagefindStatus] = useState<PagefindStatus>(() =>
    getCachedPagefind() ? "ready" : "idle"
  );
  const [retryNonce, setRetryNonce] = useState(0);

  // Sync initial ?s= parameter when modal opens and reset stale loading state on close
  useEffect(() => {
    if (!open) {
      requestIdRef.current += 1;
      setLoading(false);
      skipInitialEmptyUrlSyncRef.current = false;
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const initial = params.get("s") ?? "";
    if (initial) {
      skipInitialEmptyUrlSyncRef.current = true;
      setQuery(initial);
    }

    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Ensure the shared Pagefind singleton is loaded when the modal opens or retries
  useEffect(() => {
    if (!open) return;

    const cached = getCachedPagefind();
    if (cached) {
      setPagefindStatus("ready");
      return;
    }

    let cancelled = false;
    setPagefindStatus("loading");
    void loadPagefind().then((instance) => {
      if (cancelled) return;
      setPagefindStatus(instance ? "ready" : "fallback");
    });

    return () => {
      cancelled = true;
    };
  }, [open, retryNonce]);

  // Sync URL query param (?s=...) via History API without reloading (Ghostty pattern)
  useEffect(() => {
    if (!open) return;
    if (!query.trim() && skipInitialEmptyUrlSyncRef.current) {
      return;
    }
    skipInitialEmptyUrlSyncRef.current = false;

    const url = new URL(window.location.href);
    if (query.trim()) {
      url.searchParams.set("s", query.trim());
    } else {
      url.searchParams.delete("s");
    }
    window.history.replaceState({}, "", url.toString());
  }, [query, open]);

  // Execute search on query or Pagefind readiness change
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      requestIdRef.current += 1;
      setHits([]);
      setActiveIndex(0);
      setLoading(false);
      return;
    }

    if (pagefindStatus === "idle" || pagefindStatus === "loading") {
      setLoading(true);
      return;
    }

    const myRequestId = ++requestIdRef.current;
    let cancelled = false;
    let fallbackTimer: number | undefined;
    const isStale = () => cancelled || myRequestId !== requestIdRef.current;

    setLoading(true);

    const runPagefindSearch = async (instance: PagefindInstance) => {
      try {
        let res: PagefindSearchResponse | null = null;

        if (typeof instance.debouncedSearch === "function") {
          res = await withTimeout(
            instance.debouncedSearch(trimmed, {}, SEARCH_DEBOUNCE_MS),
            PAGEFIND_SEARCH_TIMEOUT_MS,
            "Pagefind debouncedSearch"
          );
          if (isStale() || res === null) {
            return;
          }
        } else {
          if (typeof instance.preload === "function") {
            void instance.preload(trimmed, {}).catch(() => {});
          }
          await new Promise<void>((resolve) => {
            fallbackTimer = window.setTimeout(resolve, SEARCH_DEBOUNCE_MS);
          });
          if (isStale()) return;

          res = await withTimeout(
            instance.search(trimmed),
            PAGEFIND_SEARCH_TIMEOUT_MS,
            "Pagefind search"
          );
          if (isStale()) return;
        }

        const loaded = await withTimeout(
          Promise.all(res.results.slice(0, 8).map((r) => r.data())),
          PAGEFIND_SEARCH_TIMEOUT_MS,
          "Pagefind fragment load"
        );
        if (isStale()) return;

        setHits(mapPagefindResults(loaded));
        setActiveIndex(0);
        setLoading(false);
      } catch {
        if (isStale()) return;
        setHits(buildFallbackHits(trimmed));
        setActiveIndex(0);
        setLoading(false);
        setPagefindStatus("fallback");
      }
    };

    const cached = pagefindStatus === "ready" ? getCachedPagefind() : null;
    if (cached) {
      void runPagefindSearch(cached);
    } else {
      setHits(buildFallbackHits(trimmed));
      setActiveIndex(0);
      setLoading(false);
    }

    return () => {
      cancelled = true;
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
    };
  }, [query, open, pagefindStatus, retryNonce]);

  const retryPagefind = () => {
    setRetryNonce((n) => n + 1);
  };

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

  const trimmedQuery = query.trim();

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
          {loading && trimmedQuery && (
            <Loader2
              className="h-4 w-4 shrink-0 animate-spin text-sky-500"
              aria-label="Searching"
            />
          )}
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
          {!trimmedQuery ? (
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
          ) : hits.length === 0 && loading ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Searching static index...
            </div>
          ) : hits.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No results for{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                &ldquo;{query}&rdquo;
              </span>
            </div>
          ) : (
            <ul
              className={`space-y-1 transition-opacity duration-150 ${
                loading ? "opacity-60" : "opacity-100"
              }`}
            >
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
          <span className="flex items-center gap-2">
            {pagefindStatus === "fallback" ? (
              <>
                <span>Quick nav fallback · Full search index unavailable</span>
                <button
                  type="button"
                  onClick={retryPagefind}
                  className="font-medium text-sky-600 hover:underline dark:text-sky-400"
                >
                  Retry
                </button>
              </>
            ) : pagefindStatus === "loading" ? (
              "Loading Pagefind WebAssembly index..."
            ) : (
              "Powered by Pagefind WebAssembly · 100% static client-side search"
            )}
          </span>
          <span className="hidden sm:inline">↑↓ Navigate · ↵ Open · Esc Close</span>
        </div>
      </div>
    </div>
  );
}
