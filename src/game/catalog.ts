import type { TypeId, Variant, Rarity } from "./types";

export type DroidDef = {
  name: string;
  type: TypeId;
  variant: Variant;
  rarity: Rarity;
  price: number;
  output: number;
};

export const TYPES: Record<TypeId, { name: string }> = {
  battle: { name: "Battle" },
  astro: { name: "Astromech" },
  building: { name: "Worker" },
  striker: { name: "Striker" },
  breacher: { name: "Breacher" },
  assembler: { name: "Assembler" },
};

export const VARIANT_LABELS = ["", "Default", "Quartz", "Gold", "Sapphire", "Diamond", "Rainbow", "Obsidian"];

export const ALL_DROIDS: DroidDef[] = [
  // Battle commons
  { name: "B1 Scout", type: "battle", variant: 1, rarity: "common", price: 80, output: 8 },
  { name: "B1 Trooper", type: "battle", variant: 1, rarity: "common", price: 140, output: 22 },
  { name: "B1 Spotter", type: "battle", variant: 1, rarity: "common", price: 200, output: 40 },
  { name: "B1 Guard", type: "battle", variant: 1, rarity: "common", price: 280, output: 70 },
  // Battle uncommons
  { name: "B2 Heavy", type: "battle", variant: 2, rarity: "uncommon", price: 700, output: 240 },
  { name: "BX Commando", type: "battle", variant: 2, rarity: "uncommon", price: 1200, output: 380 },
  // Battle rares
  { name: "Super Battle", type: "battle", variant: 3, rarity: "rare", price: 4000, output: 900 },
  { name: "MagnaGuard", type: "battle", variant: 3, rarity: "rare", price: 6000, output: 1300 },
  // Battle epics
  { name: "IG Assassin", type: "battle", variant: 4, rarity: "epic", price: 16000, output: 2500 },
  // Battle legendaries
  { name: "Grievous Frame", type: "battle", variant: 5, rarity: "legendary", price: 70000, output: 9000 },
  // Astromech
  { name: "R2 Unit", type: "astro", variant: 1, rarity: "common", price: 100, output: 12 },
  { name: "R3 Pilot", type: "astro", variant: 1, rarity: "common", price: 180, output: 30 },
  { name: "R4 Navigator", type: "astro", variant: 2, rarity: "uncommon", price: 800, output: 260 },
  { name: "BB Pathfinder", type: "astro", variant: 3, rarity: "rare", price: 4500, output: 1000 },
  { name: "R2 Super", type: "astro", variant: 4, rarity: "epic", price: 18000, output: 3200 },
  { name: "R2 Master", type: "astro", variant: 5, rarity: "legendary", price: 80000, output: 12000 },
  // Worker
  { name: "Gonk", type: "building", variant: 1, rarity: "common", price: 50, output: 6 },
  { name: "Pit Droid", type: "building", variant: 1, rarity: "common", price: 120, output: 20 },
  { name: "Loadlifter", type: "building", variant: 2, rarity: "uncommon", price: 650, output: 220 },
  { name: "Foreman", type: "building", variant: 3, rarity: "rare", price: 3800, output: 850 },
  { name: "Master Builder", type: "building", variant: 4, rarity: "epic", price: 15000, output: 2400 },
  { name: "Titan Prime", type: "building", variant: 5, rarity: "legendary", price: 65000, output: 8000 },
  // Hybrids
  { name: "Spark", type: "striker", variant: 1, rarity: "common", price: 160, output: 18 },
  { name: "Blaze", type: "striker", variant: 2, rarity: "uncommon", price: 900, output: 280 },
  { name: "Pulse", type: "striker", variant: 3, rarity: "rare", price: 4200, output: 950 },
  { name: "Ram", type: "breacher", variant: 1, rarity: "common", price: 140, output: 14 },
  { name: "Siege", type: "breacher", variant: 2, rarity: "uncommon", price: 850, output: 250 },
  { name: "Bastion", type: "breacher", variant: 3, rarity: "rare", price: 3900, output: 880 },
  { name: "Joiner", type: "assembler", variant: 1, rarity: "common", price: 110, output: 10 },
  { name: "Weaver", type: "assembler", variant: 2, rarity: "uncommon", price: 750, output: 230 },
  { name: "Orbit", type: "assembler", variant: 3, rarity: "rare", price: 3600, output: 800 },
];

export function findDroidDef(type: TypeId, variant: Variant): DroidDef | undefined {
  return ALL_DROIDS.find((d) => d.type === type && d.variant === variant);
}

export const SHOP_ODDS: Record<Rarity, number> = {
  common: 0.62,
  uncommon: 0.24,
  rare: 0.09,
  epic: 0.04,
  legendary: 0.01,
};

export const SHOP_OFFERS = 4;
export const SHOP_REFRESH_SECONDS = 60;
export const SHOP_REROLL_PRICE = 25;
