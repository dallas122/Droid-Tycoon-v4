import type { GameState, TypeId, Variant, Rarity, Droid, ShopOffer } from "./types";
import { ALL_DROIDS, findDroidDef, SHOP_ODDS, SHOP_OFFERS, SHOP_REFRESH_SECONDS, SHOP_REROLL_PRICE } from "./catalog";

export function createGame(seed: number, company = "Helix Yard"): GameState {
  const s: GameState = {
    version: 3,
    company,
    seed,
    rng: seed,
    serial: 1,
    seenIntro: false,
    credits: 200,
    shards: 0,
    archive: 0,
    tick: 0,
    speed: 1,
    sound: true,
    rebirth: 0,
    droids: [],
    shop: { offers: [], nextRefresh: SHOP_REFRESH_SECONDS },
    build: null,
    builds: [],
    upgrades: { tap: 0, money: 0, shop: 0, slots: 1 },
    seen: [],
    daily: { day: "", done: false, streak: 0 },
    jobs: [],
    goals: [
      { id: "g1", text: "Own 3 droids", met: false },
      { id: "g2", text: "Reach 500 credits", met: false },
      { id: "g3", text: "Fuse once", met: false },
    ],
    offlineCap: 4 * 3600,
    lesson: 0,
    lastWall: Date.now(),
  };
  pushDroid(s, "battle", 1);
  refreshShop(s);
  return s;
}

function nextRand(s: GameState) {
  s.rng = (s.rng * 1664525 + 1013904223) >>> 0;
  return s.rng / 2 ** 32;
}

function pushDroid(s: GameState, type: TypeId, variant: Variant, name?: string) {
  const def = findDroidDef(type, variant);
  const d: Droid = {
    id: `d${s.serial++}`,
    name: name ?? def?.name ?? "Frame",
    type,
    variant,
    rarity: def?.rarity ?? "common",
    condition: 100,
    duty: "floor",
    jobId: null,
  };
  s.droids.push(d);
}

export function lineRates(s: GameState) {
  let c = 0;
  for (const d of s.droids) {
    if (d.duty !== "floor") continue;
    const def = findDroidDef(d.type, d.variant);
    c += (def?.output ?? 1) * (0.5 + d.condition / 200);
  }
  c *= 1 + s.upgrades.money * 0.08;
  c *= 1 + s.archive * 0.04;
  return c;
}

function rollRarity(s: GameState): Rarity {
  const shopLevel = s.upgrades.shop;
  const adjusted = {
    common: Math.max(0.2, SHOP_ODDS.common - shopLevel * 0.05),
    uncommon: SHOP_ODDS.uncommon + shopLevel * 0.02,
    rare: SHOP_ODDS.rare + shopLevel * 0.015,
    epic: SHOP_ODDS.epic + shopLevel * 0.008,
    legendary: SHOP_ODDS.legendary + shopLevel * 0.002,
  };
  const total = Object.values(adjusted).reduce((a, b) => a + b, 0);
  let r = nextRand(s) * total;
  for (const [rarity, odds] of Object.entries(adjusted) as [Rarity, number][]) {
    r -= odds;
    if (r <= 0) return rarity;
  }
  return "common";
}

export function refreshShop(s: GameState) {
  s.shop.offers = [];
  for (let i = 0; i < SHOP_OFFERS; i++) {
    const rarity = rollRarity(s);
    const pool = ALL_DROIDS.filter((d) => d.rarity === rarity);
    const def = pool[Math.floor(nextRand(s) * pool.length)]!;
    s.shop.offers.push({ id: `o${s.serial++}`, type: def.type, variant: def.variant, rarity: def.rarity, price: def.price });
  }
  s.shop.nextRefresh = SHOP_REFRESH_SECONDS;
}

export function buyOffer(prev: GameState, offerId: string): GameState {
  const s = structuredClone(prev);
  const offer = s.shop.offers.find((o) => o.id === offerId);
  const slots = s.upgrades.slots;
  if (!offer || s.credits < offer.price || s.builds.length >= slots || s.droids.length + s.builds.length >= 12) return prev;
  s.credits -= offer.price;
  const def = findDroidDef(offer.type, offer.variant);
  const base = 8 + offer.variant * 4;
  const mul = { common: 1, uncommon: 1.3, rare: 1.8, epic: 2.5, legendary: 3.5 }[offer.rarity] ?? 1;
  s.builds.push({ type: offer.type, variant: offer.variant, rarity: offer.rarity, name: def?.name ?? "Frame", left: base * mul, total: base * mul });
  const key = `${offer.type}-${offer.variant}`;
  if (!s.seen.includes(key)) s.seen.push(key);
  s.shop.offers = s.shop.offers.filter((o) => o.id !== offerId);
  return s;
}

export function sellDroid(prev: GameState, id: string): GameState {
  const s = structuredClone(prev);
  const d = s.droids.find((x) => x.id === id);
  if (!d) return prev;
  const def = findDroidDef(d.type, d.variant);
  s.credits += Math.floor((def?.price ?? 50) * 0.4);
  s.droids = s.droids.filter((x) => x.id !== id);
  return s;
}

export function tapBuild(prev: GameState): GameState {
  const s = structuredClone(prev);
  if (s.builds.length === 0) return prev;
  const amount = 1.5 + s.upgrades.tap * 0.5;
  s.builds[0].left = Math.max(0, s.builds[0].left - amount);
  return s;
}

export function tapCredits(prev: GameState): GameState {
  const s = structuredClone(prev);
  const amount = 1 + Math.floor(s.droids.length * 0.5);
  s.credits += amount;
  return s;
}

export function buyUpgrade(prev: GameState, kind: "tap" | "money" | "shop"): GameState {
  const s = structuredClone(prev);
  const level = s.upgrades[kind];
  const cost = 3 + level * 4;
  if (s.shards < cost) return prev;
  s.shards -= cost;
  s.upgrades[kind] = level + 1;
  return s;
}

export function fuseDroids(prev: GameState, idA: string, idB: string): GameState {
  const s = structuredClone(prev);
  const a = s.droids.find((d) => d.id === idA);
  const b = s.droids.find((d) => d.id === idB);
  if (!a || !b || a.id === b.id || a.variant !== b.variant || a.variant >= 5) return prev;
  const nextVariant = (a.variant + 1) as Variant;
  let nextType = a.type;
  if (a.type !== b.type) {
    const map: Record<string, TypeId> = {
      "battle+astro": "striker",
      "battle+building": "breacher",
      "astro+building": "assembler",
    };
    const key = [a.type, b.type].sort().join("+");
    nextType = map[key] ?? a.type;
  }
  s.droids = s.droids.filter((d) => d.id !== a.id && d.id !== b.id);
  pushDroid(s, nextType, nextVariant);
  return s;
}

export function reforge(prev: GameState): GameState {
  if (prev.droids.length < 3 || lineRates(prev) < 50) return prev;
  const s = createGame(prev.seed, prev.company);
  s.rebirth = prev.rebirth + 1;
  s.archive = prev.archive;
  s.shards = prev.shards + Math.floor(5 + Math.sqrt(lineRates(prev) / 10));
  s.upgrades = prev.upgrades;
  s.seen = prev.seen;
  s.seenIntro = true;
  return s;
}

export function superRebirth(prev: GameState): GameState {
  if (prev.rebirth < 8) return prev;
  const s = createGame(prev.seed, prev.company);
  s.archive = prev.archive + 1;
  s.rebirth = 0;
  s.shards = prev.shards + 20 + prev.rebirth * 3;
  s.upgrades = prev.upgrades;
  s.seen = prev.seen;
  s.seenIntro = true;
  return s;
}

export function step(prev: GameState, dt: number): GameState {
  const s = structuredClone(prev);
  s.tick += dt;
  let rate = lineRates(s);
  const types = new Set(s.droids.filter((d) => d.duty === "floor").map((d) => d.type));
  if (types.size >= 2) rate *= 1.08;
  s.credits += rate * dt;
  s.shop.nextRefresh -= dt;
  if (s.shop.nextRefresh <= 0) refreshShop(s);
  for (const b of s.builds) {
    b.left -= dt;
    if (b.left <= 0) {
      pushDroid(s, b.type, b.variant, b.name);
    }
  }
  s.builds = s.builds.filter((b) => b.left > 0);
  for (const job of s.jobs) {
    job.left -= dt;
    if (job.left <= 0) {
      s.credits += job.pay;
      if (Math.random() < 0.3) s.shards += 1;
      for (const id of job.assigned) {
        const d = s.droids.find((x) => x.id === id);
        if (d) d.duty = "floor";
      }
    }
  }
  s.jobs = s.jobs.filter((j) => j.left > 0);
  // goals
  if (s.droids.length >= 3) s.goals.find((g) => g.id === "g1")!.met = true;
  if (s.credits >= 500) s.goals.find((g) => g.id === "g2")!.met = true;
  return s;
}

export function claimDaily(prev: GameState): GameState {
  const s = structuredClone(prev);
  const today = new Date().toISOString().slice(0, 10);
  if (s.daily.day === today && s.daily.done) return prev;
  if (s.daily.day !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    s.daily.streak = s.daily.day === yesterday ? s.daily.streak + 1 : 1;
    s.daily.day = today;
  }
  s.shards += 2 + s.daily.streak;
  s.daily.done = true;
  return s;
}

export function assignJob(prev: GameState, droidId: string): GameState {
  const s = structuredClone(prev);
  const d = s.droids.find((x) => x.id === droidId);
  if (!d || d.duty !== "floor" || s.jobs.length >= 2) return prev;
  d.duty = "job";
  s.jobs.push({
    id: `j${s.serial++}`,
    title: ["Salvage", "Delivery", "Repair"][Math.floor(Math.random() * 3)]!,
    left: 30 + Math.random() * 40,
    pay: 40 + Math.floor(Math.random() * 80),
    assigned: [droidId],
  });
  return s;
}

export function applyOffline(prev: GameState, seconds: number): GameState {
  const s = structuredClone(prev);
  const capped = Math.min(seconds, s.offlineCap);
  if (capped > 10) {
    s.credits += lineRates(s) * capped * 0.6;
  }
  s.lastWall = Date.now();
  return s;
}

export { SHOP_REROLL_PRICE };
