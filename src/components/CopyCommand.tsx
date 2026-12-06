"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

const TABS = [
  {
    id: "uvx",
    label: "Try (uvx)",
    cmd: "uvx --python 3.13 erboard review .",
  },
  {
    id: "unix",
    label: "Linux / macOS",
    cmd: "curl -fsSL https://raw.githubusercontent.com/kalandkar/erboard/main/install.sh | bash",
  },
  {
    id: "win",
    label: "Windows",
    cmd: 'powershell -ExecutionPolicy ByPass -c "irm https://raw.githubusercontent.com/kalandkar/erboard/main/install.ps1 | iex"',
  },
  {
    id: "uv",
    label: "uv tool",
    cmd: "uv tool install --python 3.13 erboard",
  },
];

export function CopyCommand() {
  const [active, setActive] = useState(TABS[0].id);
  const [copied, setCopied] = useState(false);

  const current = TABS.find((t) => t.id === active) ?? TABS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.cmd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="mx-auto mt-8 w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-slate-950 shadow-xl dark:border-slate-800">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3 py-2">
        <div className="flex items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActive(tab.id);
                setCopied(false);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                active === tab.id
                  ? "bg-sky-500/15 text-sky-400"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-sky-500/60 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
      <div className="flex items-center gap-2.5 overflow-x-auto px-4 py-3.5 font-mono text-xs text-slate-100 sm:text-sm">
        <Terminal className="h-4 w-4 shrink-0 text-emerald-400" />
        <code className="whitespace-nowrap">{current.cmd}</code>
      </div>
    </div>
  );
}
