export type InventionEra = "past" | "present" | "future";

export type InventionManifest = {
  slug: string;
  title: string;
  description: string;
  category: string;
  era: InventionEra;
  author: string;
  cover?: string;
};
