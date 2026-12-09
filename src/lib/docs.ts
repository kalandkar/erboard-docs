import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeShiki from "@shikijs/rehype";
import rehypeStringify from "rehype-stringify";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface DocPage {
  slug: string;
  title: string;
  description: string;
  section: string;
  html: string;
  headings: TocHeading[];
}

const DOCS_DIR = path.join(process.cwd(), "content", "docs");

/**
 * Convert GitHub-style alert blockquotes (`> [!NOTE]`, `> [!IMPORTANT]`,
 * `> [!TIP]`, `> [!CAUTION]`, `> [!WARNING]`) into styled semantic HTML callouts.
 */
function transformGitHubAlerts(html: string): string {
  const alertTypes: Record<string, { label: string; cls: string }> = {
    NOTE: { label: "Note", cls: "callout-note" },
    TIP: { label: "Tip", cls: "callout-tip" },
    IMPORTANT: { label: "Important", cls: "callout-important" },
    WARNING: { label: "Warning", cls: "callout-warning" },
    CAUTION: { label: "Caution", cls: "callout-caution" },
  };

  return html.replace(
    /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:<br\s*\/?>|\s)*([\s\S]*?)<\/blockquote>/g,
    (_match, type: string, rest: string) => {
      const cfg = alertTypes[type] ?? alertTypes.NOTE;
      return `<div class="callout ${cfg.cls}" role="note"><div class="callout-title">${cfg.label}</div><div class="callout-body"><p>${rest}</div></div>`;
    }
  );
}

/**
 * Extract H2 and H3 headings with their generated IDs for the right-hand TOC.
 */
function extractHeadings(html: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const regex = /<h([23])\s+[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const level = Number(match[1]) as 2 | 3;
    const id = match[2];
    const text = match[3]
      .replace(/<a[^>]*class="[^"]*heading-anchor[^"]*"[^>]*>[\s\S]*?<\/a>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&#x([0-9a-fA-F]+);/g, (entity, hex: string) => {
        const cp = Number.parseInt(hex, 16);
        return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : entity;
      })
      .replace(/&#(\d+);/g, (entity, dec: string) => {
        const cp = Number.parseInt(dec, 10);
        return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : entity;
      })
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .trim();
    if (text) {
      headings.push({ id, text, level });
    }
  }
  return headings;
}

export function getAllDocSlugs(): string[] {
  const entries = fs.readdirSync(DOCS_DIR, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name.replace(/\.md$/, ""))
    .filter((slug) => slug !== "index");
}

export async function getDocBySlug(slug: string): Promise<DocPage | null> {
  const filename = slug ? `${slug}.md` : "index.md";
  const filePath = path.join(DOCS_DIR, filename);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  const processed = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: "append",
      properties: {
        className: ["heading-anchor"],
        ariaLabel: "Link to section",
      },
      content: {
        type: "text",
        value: "#",
      },
    })
    .use(rehypeShiki, {
      themes: {
        light: "github-light",
        dark: "github-dark-dimmed",
      },
      defaultColor: false,
    })
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(content);

  const html = transformGitHubAlerts(String(processed));
  const headings = extractHeadings(html);

  return {
    slug,
    title: String(data.title ?? "ERBoard Documentation"),
    description: String(data.description ?? ""),
    section: String(data.section ?? "Documentation"),
    html,
    headings,
  };
}
