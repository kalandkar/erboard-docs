import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDocBySlug } from "@/lib/docs";
import { DocView } from "@/components/DocView";

export const metadata: Metadata = {
  title: "",
  description: "End-user documentation for ERBoard (Engineering Review Board).",
};

export default async function DocsIndexPage() {
  const doc = await getDocBySlug("");
  if (!doc) notFound();
  return <DocView doc={doc} />;
}
