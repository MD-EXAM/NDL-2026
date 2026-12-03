import Link from "next/link";
import { inventionManifests } from "@/inventions/registry";

export default function InventionsPage() {
  return (
    <main className="page-shell py-16">
      <p className="eyebrow">La collection</p>
      <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Toutes les inventions</h1>
      <p className="muted mt-4 max-w-2xl">Parcourez les modules imaginés par l&apos;équipe. Chaque carte ouvre une expérience indépendante au sein du musée.</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {inventionManifests.map((item) => (
          <Link key={item.slug} href={`/inventions/${item.slug}`} className="panel group overflow-hidden p-6 transition hover:-translate-y-1 hover:border-teal-200/40">
            <div className="mb-8 flex items-center justify-between">
              <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-teal-200">{item.era}</span>
              <span className="text-xs text-slate-400">{item.category}</span>
            </div>
            <h2 className="text-xl font-semibold group-hover:text-teal-200">{item.title}</h2>
            <p className="muted mt-3 min-h-14 text-sm leading-6">{item.description}</p>
            <p className="mt-6 text-sm font-semibold text-teal-200">Explorer l&apos;invention →</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
