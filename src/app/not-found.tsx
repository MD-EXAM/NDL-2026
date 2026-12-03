import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell py-28 text-center">
      <p className="eyebrow">404 · Salle introuvable</p>
      <h1 className="mt-4 text-4xl font-semibold">Cette invention n&apos;existe pas (encore).</h1>
      <p className="muted mt-4">Elle a peut-être voyagé dans une autre époque.</p>
      <Link href="/inventions" className="button-primary mt-8">Retour au catalogue</Link>
    </main>
  );
}
