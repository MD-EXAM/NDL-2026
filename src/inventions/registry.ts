import type { InventionManifest } from "./types";

import timeMachineManifest from "./time-machine/manifest";
import flyingCarManifest from "./flying-car/manifest";
import casinoManifest from "./casino/manifest";
/**
 * Registre des métadonnées utilisé par le catalogue et les routes.
 * Ajouter ici le manifeste de chaque nouvelle invention.
 */
export const inventionManifests: InventionManifest[] = [
  timeMachineManifest,
  flyingCarManifest,
  casinoManifest,
];

/**
 * Chargeurs de composants utilisés côté client.
 * La clé doit correspondre exactement au slug du manifeste.
 */
export const inventionLoaders = {
  "time-machine": () => import("./time-machine"),
  "flying-car": () => import("./flying-car"),
  casino: () => import("./casino"),
} as const;

export type InventionSlug = keyof typeof inventionLoaders;
