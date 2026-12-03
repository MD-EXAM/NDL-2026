import { notFound } from "next/navigation";
import { inventionManifests } from "@/inventions/registry";
import { InventionRenderer } from "@/inventions/invention-renderer";

export function generateStaticParams() {
  return inventionManifests.map((invention) => ({ slug: invention.slug }));
}

export default async function InventionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const invention = inventionManifests.find((item) => item.slug === slug);

  if (!invention) notFound();

  return (
    <main className="page-shell py-12">
      <div className="mb-8">
        <p className="eyebrow">{invention.era} · {invention.category}</p>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{invention.title}</h1>
        <p className="muted mt-3 max-w-2xl leading-7">{invention.description}</p>
      </div>
      <InventionRenderer slug={slug} />
    </main>
  );
}
