export type TypeId = "battle" | "astro" | "building" | "striker" | "breacher" | "assembler";
export type Variant = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export type Droid = {
  id: string;
  name: string;
  type: TypeId;
  variant: Variant;
  rarity: Rarity;
  condition: number;
  duty: "floor" | "job" | "down";
  jobId: string | null;
};

export type ShopOffer = {
  id: string;
  type: TypeId;
  variant: Variant;
  rarity: Rarity;
  price: number;
};

export type GameState = {
  version: number;
  company: string;
  seed: number;
  rng: number;
  serial: number;
  seenIntro: boolean;
  credits: number;
  shards: number;
  archive: number;
  rebirth: number;
  tick: number;
  speed: 0 | 1 | 3;
  sound: boolean;
  droids: Droid[];
  shop: { offers: ShopOffer[]; nextRefresh: number };
  build: { type: TypeId; variant: Variant; rarity: Rarity; name: string; left: number; total: number } | null;
  builds: { type: TypeId; variant: Variant; rarity: Rarity; name: string; left: number; total: number }[];
  upgrades: { tap: number; money: number; shop: number; slots: number };
  seen: string[];
  daily: { day: string; done: boolean; streak: number };
  jobs: { id: string; title: string; left: number; pay: number; assigned: string[] }[];
  goals: { id: string; text: string; met: boolean }[];
  offlineCap: number;
  lastWall: number;
  lesson: number;
};
