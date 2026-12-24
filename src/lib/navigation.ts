export interface NavItem {
  title: string;
  slug: string; // "" for /docs, "installation" for /docs/installation
  description: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const DOCS_NAV: NavGroup[] = [
  {
    title: "Getting Started",
    items: [
      {
        title: "Overview",
        slug: "",
        description: "What ERBoard is and how its two isolated workflows operate.",
      },
      {
        title: "Installation",
        slug: "installation",
        description: "One-line installers, PyPI (uv tool / pipx), uvx, and uninstall.",
      },
      {
        title: "Quick Start",
        slug: "quick-start",
        description: "Configure credentials and run your first audit in minutes.",
      },
    ],
  },
  {
    title: "Core Usage",
    items: [
      {
        title: "CLI Reference & Gates",
        slug: "cli-reference",
        description: "Commands, erboard logs, review flags, --thinking-level, offline pre-flight validation, autocomplete, priorities, exit codes.",
      },
      {
        title: "Providers, Models & Privacy",
        slug: "providers-and-models",
        description: "Gemini, Vertex AI, OpenRouter (--zdr), Ollama, --thinking-level, model selection, and privacy controls.",
      },
      {
        title: "Vertex AI ZDR Guide",
        slug: "vertex-ai-zdr",
        description: "5-step Google Cloud project setup for Zero Data Retention.",
      },
      {
        title: "Configuration & Env Vars",
        slug: "configuration",
        description: "3-tier .env precedence, erboard setup, and ERB_* variables.",
      },
    ],
  },
  {
    title: "Workflows",
    items: [
      {
        title: "Agents & Review Profiles",
        slug: "agents-and-profiles",
        description: "24 defect agents, --profile auto, and custom agent_config.json.",
      },
      {
        title: "Hiring Signals",
        slug: "hiring-signals",
        description: "Full-repo 18-dimension craft evaluation and stakeholder dossiers.",
      },
      {
        title: "HTML Dashboards",
        slug: "dashboards",
        description: "Offline HTML5 reports, --lan QR sharing, triage, chunk telemetry, 2-option PDF export, and --refresh-ui.",
      },
      {
        title: "CI/CD Integration",
        slug: "ci-cd",
        description: "GitHub Actions quality gate recipes and best practices.",
      },
    ],
  },
  {
    title: "Reference",
    items: [
      {
        title: "Benchmarks & Performance",
        slug: "benchmarks",
        description: "25 cloud & local models, self-audit precision, scaling curves, cost, latency, Peak RSS.",
      },
      {
        title: "FAQs",
        slug: "faqs",
        description: "Design rationale, tradeoffs, determinism, and privacy answers.",
      },
    ],
  },
];

export const FLAT_NAV: NavItem[] = DOCS_NAV.flatMap((group) => group.items);

export function slugToHref(slug: string): string {
  return slug ? `/docs/${slug}/` : "/docs/";
}

export function getPrevNext(slug: string): { prev: NavItem | null; next: NavItem | null } {
  const idx = FLAT_NAV.findIndex((item) => item.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? FLAT_NAV[idx - 1] : null,
    next: idx < FLAT_NAV.length - 1 ? FLAT_NAV[idx + 1] : null,
  };
}
