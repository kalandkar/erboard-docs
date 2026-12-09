"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, Github, Sun, Moon, Menu, X } from "lucide-react";
import { SearchModal, loadPagefind } from "./SearchModal";
import { DOCS_NAV, slugToHref } from "@/lib/navigation";

export function Navbar() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("erboard-theme");
    const initial = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  // Open search automatically if user lands on /docs?s=... (just like Ghostty)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("s")) {
      setSearchOpen(true);
    }
  }, []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Warm Pagefind runtime and Wasm metadata during idle time after hydration
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(
        () => {
          void loadPagefind();
        },
        { timeout: 2500 }
      );
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => {
      void loadPagefind();
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem("erboard-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  const isDocs = pathname?.startsWith("/docs");

  return (
    <>
      <header
        data-pagefind-ignore
        className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0b1120]/85"
      >
        <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
              <img
                src="/erboard-icon.svg"
                alt="ERBoard"
                width={30}
                height={30}
                className="rounded-lg"
              />
              <span className="text-base font-bold text-slate-900 dark:text-slate-50">
                ERBoard
              </span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              <Link
                href="/docs/"
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  isDocs
                    ? "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                Docs
              </Link>
              <Link
                href="/docs/installation/"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                Install
              </Link>
              <Link
                href="/docs/providers-and-models/"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                Providers
              </Link>
              <Link
                href="/docs/benchmarks/"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                Benchmarks
              </Link>
              <Link
                href="/docs/faqs/"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                FAQs
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              onMouseEnter={() => void loadPagefind()}
              onFocus={() => void loadPagefind()}
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-500 transition hover:border-sky-400/60 hover:text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-400 dark:hover:border-sky-500/60 dark:hover:text-slate-200"
              aria-label="Search documentation"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search docs</span>
              <kbd className="hidden rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 sm:inline">
                Ctrl K
              </kbd>
            </button>

            <a
              href="https://github.com/kalandkar/erboard"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
              aria-label="GitHub Repository"
              title="GitHub Repository"
            >
              <Github className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
              aria-label="Toggle color theme"
              title="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/docs/installation/"
              className="hidden rounded-lg bg-sky-500 px-3.5 py-1.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 sm:inline-flex"
            >
              Get Started
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 md:hidden dark:border-slate-800 dark:text-slate-300"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-[#0b1120]">
            <div className="space-y-4">
              {DOCS_NAV.map((group) => (
                <div key={group.title}>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {group.title}
                  </p>
                  <ul className="space-y-1">
                    {group.items.map((item) => {
                      const href = slugToHref(item.slug);
                      return (
                        <li key={href}>
                          <Link
                            href={href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block rounded-md px-2.5 py-1.5 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70"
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
          </div>
        )}
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
