import { notFound } from "next/navigation";
import { findWork, works } from "@/lib/catalog";
import Reader from "@/components/Reader";
import { Suspense } from "react";
export function generateStaticParams() {
  return works.map((w) => ({ id: w.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return { title: findWork(id)?.title || "Text not found" };
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const work = findWork(id);
  if (!work) notFound();
  return (
    <Suspense
      fallback={
        <main id="main" className="loading">
          Opening the reader…
        </main>
      }
    >
      <Reader work={work} />
    </Suspense>
  );
}
