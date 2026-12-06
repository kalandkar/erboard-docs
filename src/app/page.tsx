import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Cpu,
  FileCheck2,
  GitBranch,
  Lock,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { CopyCommand } from "@/components/CopyCommand";

const PERSONAS = [
  {
    title: "Technical Recruiters & Hiring Managers",
    body: "Turn candidate repositories and take-home assignments into structured hiring dossiers across 18 craft dimensions, 4 evidence states, and 3 stakeholder lenses.",
  },
  {
    title: "Tech Leads & Staff Architects",
    body: "Uncover cross-module coupling and architectural decay that shallow diff-only bots miss using up to 24 domain-specialized agents with consensus provenance.",
  },
  {
    title: "Solo Founders & Startup Engineers",
    body: "Run an on-demand 24-discipline virtual engineering review board in your terminal—flagging critical security and reliability gaps before users hit them.",
  },
  {
    title: "DevOps & Platform Engineers",
    body: "Enforce reproducible CI/CD quality gates backed by verifiable repository evidence, validated JSON schemas, and deterministic exit codes.",
  },
  {
    title: "Privacy-First & Regulated Teams",
    body: "Keep complete control over source code—run 100% offline via Ollama, or use Vertex AI / OpenRouter Zero Data Retention (--zdr) with automatic secret exclusion.",
  },
  {
    title: "Software Engineers & Job Seekers",
    body: "Catch blind spots before code reviews or interviews and benchmark portfolio projects to close actionable polish gaps.",
  },
];

const PILLARS = [
  {
    icon: Cpu,
    title: "Dual Review Intents",
    body: "Separate Defect Reviews (24 specialists over scoped file slices) from Hiring Signals (100% full-repo chunked pass at 1x token cost).",
    href: "/docs/agents-and-profiles/",
  },
  {
    icon: FileCheck2,
    title: "Verifiable Evidence Grounding",
    body: "Every finding maps to registered ev-... evidence IDs, validated JSON schemas, and deterministic Severity × Confidence P0–P3 priorities.",
    href: "/docs/cli-reference/",
  },
  {
    icon: ShieldCheck,
    title: "Deterministic CI/CD Gates",
    body: "Fail builds cleanly on --fail-on thresholds with pure JSON stdout and strict exit codes (0 pass, 1 gate fail, 2 config error, 130 Ctrl+C).",
    href: "/docs/ci-cd/",
  },
  {
    icon: Lock,
    title: "Offline & Privacy-First",
    body: ".gitignore-aware secret exclusion, inline secret redaction (<REDACTED_SECRET:...>), interactive consent notices, local Ollama, Vertex AI ZDR, and zero-CDN dashboards.",
    href: "/docs/providers-and-models/",
  },
  {
    icon: GitBranch,
    title: "Resumable Checkpoints",
    body: "Incremental disk checkpoints let interrupted or rate-limited runs resume automatically without re-spending tokens on finished specialists.",
    href: "/docs/cli-reference/",
  },
  {
    icon: Sparkles,
    title: "Offline HTML5 Dashboards",
    body: "Interactive findings triage, delta diffs, --lan read-only standup sharing with terminal QR codes, AI fix prompts, hiring dossiers, and PDF export.",
    href: "/docs/dashboards/",
  },
];

export default function HomePage() {
  return (
    <main data-pagefind-ignore>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-white py-20 dark:border-slate-800/80 dark:from-[#0f172a] dark:via-[#0b1120] dark:to-[#0b1120] sm:py-28">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-6 flex justify-center">
            <img
              src="/erboard-icon.svg"
              alt="ERBoard"
              width={88}
              height={88}
              className="rounded-2xl shadow-lg shadow-sky-500/10"
            />
          </div>

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-600 dark:text-sky-400">
            <span>Open-Source MIT CLI</span>
            <span>·</span>
            <span>Python 3.13</span>
            <span>·</span>
            <span>Local &amp; CI/CD</span>
          </div>

          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
            Evidence-grounded,{" "}
            <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
              multi-agent
            </span>{" "}
            engineering reviews.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            Run holistic repository audits across up to 24 specialized disciplines, enforce
            deterministic CI quality gates, or generate 18-dimension engineering hiring dossiers—using
            Gemini, Vertex AI, OpenRouter ZDR, or 100% offline Ollama.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/docs/"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-sky-400"
            >
              <BookOpen className="h-4 w-4" />
              Read the Docs
            </Link>
            <Link
              href="/docs/quick-start/"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-sky-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              Quick Start
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <CopyCommand />
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Deterministic Guardrails Around Probabilistic AI
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            Built from scratch in Python without heavy third-party agent frameworks.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.title}
                href={pillar.href}
                className="group rounded-xl border border-slate-200 bg-white p-6 transition hover:border-sky-500/50 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-sky-600 dark:text-white dark:group-hover:text-sky-400">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {pillar.body}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How ERBoard Fits Alongside Other Tools */}
      <section className="border-y border-slate-200/80 bg-slate-50/70 py-16 dark:border-slate-800/80 dark:bg-slate-900/30">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            How ERBoard Fits Alongside Other Tools
          </h2>
          <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f172a]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80">
                  <th className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    Tool Category
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    Best Used For
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    Where ERBoard Complements It
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                    Linters &amp; SAST <span className="text-slate-500">(Ruff, ESLint, Semgrep)</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    Millisecond syntax, formatting, and deterministic AST rules on every save.
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    Catches cross-file architectural coupling, reliability gaps, and design issues AST rules cannot express.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                    PR-Diff Review Bots
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    Fast line-by-line feedback on small pull-request diffs inside GitHub/GitLab.
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    Audits the entire repository holistically across up to 24 disciplines—locally, offline, or in CI without SaaS lock-in.
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                    Ad-Hoc Frontier Chats
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    Interactive exploration and quick one-off code questions.
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    Enforces scoped evidence grounding (<code>ev-...</code>), validated JSON schemas, deduplicated P0–P3 priorities, checkpoints, and CI exit codes.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Who It&rsquo;s For
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PERSONAS.map((p) => (
            <div
              key={p.title}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/40"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 py-10 text-center text-sm text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        <div className="mx-auto max-w-5xl px-4">
          <p className="font-medium text-slate-700 dark:text-slate-300">
            Evidence first, humans in the loop.
          </p>
          <p className="mt-2">
            ERBoard is{" "}
            <a
              href="https://github.com/kalandkar/erboard/blob/main/LICENSE.txt"
              target="_blank"
              rel="noreferrer"
              className="text-sky-600 hover:underline dark:text-sky-400"
            >
              MIT licensed
            </a>{" "}
            ·{" "}
            <Link href="/docs/" className="text-sky-600 hover:underline dark:text-sky-400">
              Documentation
            </Link>{" "}
            ·{" "}
            <a
              href="https://github.com/kalandkar/erboard/discussions"
              target="_blank"
              rel="noreferrer"
              className="text-sky-600 hover:underline dark:text-sky-400"
            >
              GitHub Discussions
            </a>
          </p>
          <p className="mt-3 italic text-slate-400 dark:text-slate-500">Happy reviewing!</p>
        </div>
      </footer>
    </main>
  );
}
