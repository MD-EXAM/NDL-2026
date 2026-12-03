import Link from "next/link";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { MuseumScene } from "@/components/museum/museum-scene";
import { MotionIn } from "@/components/motion-in";

export default function HomePage() {
  return (
    <main>
      <section className="page-shell grid min-h-[78vh] items-center gap-10 py-16 lg:grid-cols-[1.05fr_.95fr]">
        <MotionIn>
          <p className="eyebrow mb-5">Une collection hors du temps</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
            Le musée des <span className="text-[var(--accent)]">possibles.</span>
          </h1>
          <p className="muted mt-6 max-w-xl text-lg leading-8">
            Explorez les inventions qui ont changé le monde, et celles qui pourraient le transformer demain.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="button-primary" href="/inventions">
              Explorer les inventions <ArrowRight className="ml-2" size={17} />
            </Link>
            <Link className="button-secondary" href="/museum">Entrer dans le musée</Link>
          </div>
          <p className="muted mt-12 flex items-center gap-2 text-sm"><Sparkles size={15} /> Un musée imaginé par huit explorateurs.</p>
        </MotionIn>
        <div className="relative">
          <div className="absolute -inset-8 rounded-full bg-teal-300/10 blur-3xl" />
          <MuseumScene />
        </div>
      </section>
      <section className="page-shell pb-24">
        <div className="panel flex flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="eyebrow">Le voyage commence ici</p>
            <h2 className="mt-3 text-2xl font-semibold">Du passé au futur, une invention à la fois.</h2>
            <p className="muted mt-2 max-w-2xl">Chaque salle du musée accueille une expérience imaginée et développée comme un module indépendant.</p>
          </div>
          <Link className="button-secondary shrink-0" href="/inventions">Voir la collection <ArrowDown className="ml-2" size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
