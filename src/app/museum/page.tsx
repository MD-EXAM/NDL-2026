import Link from "next/link";
import { MuseumScene } from "@/components/museum/museum-scene";

export default function MuseumPage() {
  return (
    <main className="page-shell py-16">
      <p className="eyebrow">Visite immersive</p>
      <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Bienvenue dans le musée</h1>
      <p className="muted mt-4 max-w-2xl leading-7">
        Cette scène est un point de départ visuel. Elle pourra évoluer vers un parcours 3D, des salles thématiques et des objets interactifs.
      </p>
      <div className="mt-10"><MuseumScene /></div>
      <Link href="/inventions" className="button-primary mt-8">Découvrir les inventions</Link>
    </main>
  );
}
