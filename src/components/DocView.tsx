import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { DocPage } from "@/lib/docs";
import { getPrevNext, slugToHref } from "@/lib/navigation";
import { TableOfContents } from "./TableOfContents";
import { CodeCopyEnhancer } from "./CodeCopyEnhancer";

export function DocView({ doc }: { doc: DocPage }) {
  const { prev, next } = getPrevNext(doc.slug);

  return (
    <div className="flex w-full justify-between gap-8">
      <article
        data-pagefind-body
        className="min-w-0 flex-1 py-8 md:pl-8 lg:pl-12"
      >
        <div className="mb-8 border-b border-slate-200/80 pb-6 dark:border-slate-800/80">
          <p
            data-pagefind-ignore
            className="mb-2 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400"
          >
            {doc.section}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {doc.title}
          </h1>
          {doc.description && (
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
              {doc.description}
            </p>
          )}
        </div>

        <div
          className="doc-prose prose prose-slate max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-headings:font-bold prose-a:text-sky-600 dark:prose-a:text-sky-400 prose-a:no-underline hover:prose-a:underline"
          dangerouslySetInnerHTML={{ __html: doc.html }}
        />

        <CodeCopyEnhancer />

        {/* Prev / Next Navigation */}
        <nav
          data-pagefind-ignore
          className="mt-14 grid gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2 dark:border-slate-800"
        >
          {prev ? (
            <Link
              href={slugToHref(prev.slug)}
              className="group flex flex-col rounded-xl border border-slate-200 p-4 transition hover:border-sky-500/60 dark:border-slate-800"
            >
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </span>
              <span className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-sky-600 dark:text-slate-100 dark:group-hover:text-sky-400">
                {prev.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {next ? (
            <Link
              href={slugToHref(next.slug)}
              className="group flex flex-col items-end rounded-xl border border-slate-200 p-4 text-right transition hover:border-sky-500/60 dark:border-slate-800"
            >
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-sky-600 dark:text-slate-100 dark:group-hover:text-sky-400">
                {next.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
        </nav>
      </article>

      <TableOfContents headings={doc.headings} />
    </div>
  );
}
