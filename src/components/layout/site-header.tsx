import Link from "next/link";
import { Landmark } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090d16]/85 backdrop-blur-xl">
      <nav className="page-shell flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Landmark className="text-teal-200" size={20} />
          <span>Musée des possibles</span>
        </Link>
        <div className="flex items-center gap-5 text-sm text-slate-300">
          <Link className="transition hover:text-white" href="/museum">Le musée</Link>
          <Link className="transition hover:text-white" href="/inventions">Inventions</Link>
        </div>
      </nav>
    </header>
  );
}
