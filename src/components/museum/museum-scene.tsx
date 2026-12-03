"use client";

import dynamic from "next/dynamic";

const MuseumSceneCanvas = dynamic(() => import("./museum-scene-canvas"), {
  ssr: false,
  loading: () => (
    <div className="panel flex aspect-[4/3] items-center justify-center text-sm text-slate-400">
      Préparation de la galerie…
    </div>
  ),
});

export function MuseumScene() {
  return <MuseumSceneCanvas />;
}
