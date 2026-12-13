import React, { useState } from "react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { TYPES, VARIANT_LABELS, findDroidDef } from "@/game/catalog";
import { assignJob, buyOffer, buyUpgrade, claimDaily, fuseDroids, reforge, sellDroid, superRebirth, tapBuild, tapCredits } from "@/game/sim";
import { commit, getGame, subscribe } from "@/game/store";
import type { GameState } from "@/game/types";

const VARIANT_COLORS: Record<number, string> = {
  1: "#b7b6ae",
  2: "#f3f1ec",
  3: "#e2a14a",
  4: "#60a5fa",
  5: "#67e8f9",
  6: "#e879f9",
  7: "#a1a1aa",
};

const TYPE_ICONS: Record<string, string> = {
  battle: "/droids/battle.jpg",
  astro: "/droids/astro.jpg",
  building: "/droids/building.jpg",
  striker: "/droids/battle.jpg",
  breacher: "/droids/building.jpg",
  assembler: "/droids/astro.jpg",
};

function VariantTag({ v }: { v: number }) {
  return <span style={{ color: VARIANT_COLORS[v] ?? "#b7b6ae" }}>{VARIANT_LABELS[v] ?? `v${v}`}</span>;
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-sm bg-panel p-4">
      <h2 className="mb-3 text-sm uppercase tracking-wider text-mute">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

export function GameApp() {
  const game = useSyncExternalStore(subscribe, getGame);
  const [tab, setTab] = useState<"yard" | "shop" | "fuse" | "book">("yard");

  if (!game || !game.shop || !game.builds || !game.jobs || !game.goals || !game.daily) {
    return <div className="flex h-dvh items-center justify-center bg-ink text-paper">Loading...</div>;
  }

  return (
    <div className="flex h-dvh flex-col bg-ink text-paper">
      <header className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="font-display text-lg">{game.company}</span>
        <span className="tabular text-sm">{Math.floor(game.credits)} · {game.shards}</span>
      </header>
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {tab === "yard" && <Yard game={game} onShop={() => setTab("shop")} />}
        {tab === "shop" && <Shop game={game} />}
        {tab === "fuse" && <Fuse game={game} />}
        {tab === "book" && <Book game={game} />}
      </main>
      <nav className="fixed bottom-0 left-0 right-0 flex border-t border-line bg-panel">
        {(["yard", "shop", "fuse", "book"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 py-4 text-sm capitalize ${tab === t ? "text-steel" : "text-mute"}`}
          >
            {t}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Yard({ game, onShop }: { game: GameState; onShop: () => void }) {
  return (
    <Card title="Yard">
      <p className="text-sm text-mute">Droids earn while on the floor. Tap to speed builds.</p>
      {game.builds.length > 0 && (
        <button type="button" onClick={() => commit(tapBuild(getGame()))} className="rounded-sm bg-raised p-3 text-left">
          <p className="text-sm">Building {game.builds[0].name} ({game.builds.length} slot{game.builds.length > 1 ? "s" : ""})</p>
          <p className="text-xs text-mute">
            {TYPES[game.builds[0].type].name} · <VariantTag v={game.builds[0].variant} />
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink">
            <div className="h-full bg-steel" style={{ width: `${Math.max(0, 100 - (game.builds[0].left / game.builds[0].total) * 100)}%` }} />
          </div>
          <p className="mt-1 text-xs text-faint">Tap to speed · {Math.ceil(game.builds[0].left)}s</p>
        </button>
      )}
      <div className="flex gap-2">
        <Button variant="primary" onClick={() => commit(tapCredits(getGame()))}>Tap · earn</Button>
        <Button variant="quiet" onClick={onShop}>Open shop</Button>
      </div>
      {game.jobs.length > 0 && (
        <div className="flex flex-col gap-1">
          {game.jobs.map((j) => (
            <div key={j.id} className="rounded-sm bg-raised px-3 py-2 text-sm">
              {j.title} · {Math.ceil(j.left)}s · {j.pay}
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-2">
        {game.droids.map((d) => {
          const def = findDroidDef(d.type, d.variant);
          return (
            <div key={d.id} className="flex items-center justify-between rounded-sm bg-raised px-3 py-4 text-sm" style={{ boxShadow: d.rarity === "legendary" ? "0 0 8px #e2a14a" : d.rarity === "epic" ? "0 0 6px #e879f9" : undefined }}>
              <span className="flex items-center gap-2">
                <img src={TYPE_ICONS[d.type] || "/droids/battle.jpg"} alt="" className="h-8 w-8 rounded-sm object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                <span>{d.name} · <VariantTag v={d.variant} /> · {d.rarity}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="text-xs text-faint">{def?.output ?? 0}/s</span>
                {d.duty === "floor" && <button type="button" className="text-xs text-steel" onClick={() => commit(assignJob(getGame(), d.id))}>job</button>}
                <button type="button" className="text-xs text-rust" onClick={() => commit(sellDroid(getGame(), d.id))}>sell</button>
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function Shop({ game }: { game: GameState }) {
  const variantBg: Record<number, string> = {
    1: "rgba(183,182,174,0.08)",
    2: "rgba(243,241,236,0.08)",
    3: "rgba(226,161,74,0.12)",
    4: "rgba(96,165,250,0.12)",
    5: "rgba(103,232,249,0.12)",
    6: "rgba(232,121,249,0.12)",
    7: "rgba(161,161,170,0.1)",
  };
  const variantBorder: Record<number, string> = {
    1: "#b7b6ae", 2: "#f3f1ec", 3: "#e2a14a", 4: "#60a5fa", 5: "#67e8f9", 6: "#e879f9", 7: "#a1a1aa",
  };
  return (
    <Card title="Shop">
      <p className="text-sm text-mute">Belt refreshes in {Math.ceil(game.shop.nextRefresh)}s</p>
      <div className="relative overflow-hidden">
        <div className="flex gap-3 pb-2" style={{ animation: "belt 20s linear infinite" }}>
          {[...game.shop.offers, ...game.shop.offers].map((offer, i) => {
            const def = findDroidDef(offer.type, offer.variant);
            return (
              <div
                key={`${offer.id}-${i}`}
                className="flex min-w-[160px] shrink-0 flex-col gap-2 rounded-sm p-3"
                style={{
                  background: variantBg[offer.variant] ?? "rgba(255,255,255,0.05)",
                  borderLeft: `4px solid ${variantBorder[offer.variant] ?? "#b7b6ae"}`,
                }}
              >
                <img src={TYPE_ICONS[offer.type] || "/droids/battle.jpg"} alt="" className="h-12 w-12 rounded-sm object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                <span className="text-sm">{def?.name}</span>
                <span className="text-xs"><VariantTag v={offer.variant} /> · {offer.rarity}</span>
                <Button size="sm" disabled={game.credits < offer.price || game.builds.length >= game.upgrades.slots} onClick={() => commit(buyOffer(getGame(), offer.id))}>
                  {offer.price}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
      <style>{`@keyframes belt { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }`}</style>
    </Card>
  );
}
function Fuse({ game }: { game: GameState }) {
  const [a, setA] = useState<string | null>(null);
  return (
    <Card title="Fuse">
      <p className="text-sm text-mute">Pick two of the same variant. Same type upgrades it. Mixed types make a hybrid.</p>
      <div className="flex flex-col gap-2">
        {game.droids.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              if (!a) setA(d.id);
              else if (a !== d.id) {
                commit(fuseDroids(getGame(), a, d.id));
                setA(null);
              }
            }}
            className={`rounded-sm px-3 py-2 text-left text-sm ${a === d.id ? "bg-steel text-ink" : "bg-raised"}`}
          >
            {d.name} · <VariantTag v={d.variant} /> · {d.rarity}
          </button>
        ))}
      </div>
    </Card>
  );
}

function Book({ game }: { game: GameState }) {
  return (
    <Card title="Book">
      <p className="text-sm text-mute">{game.shards} shards · streak {game.daily.streak} · rebirth {game.rebirth}</p>
      <Button size="sm" disabled={game.daily.done} onClick={() => commit(claimDaily(getGame()))}>
        Daily · {2 + game.daily.streak} shards
      </Button>
      <div className="flex flex-col gap-1">
        {game.goals.map((g) => (
          <p key={g.id} className={`text-sm ${g.met ? "text-steel" : "text-mute"}`}>{g.met ? "✓" : "○"} {g.text}</p>
        ))}
      </div>
      {(["tap", "money", "shop", "slots"] as const).map((kind) => {
        const level = game.upgrades[kind];
        const cost = 3 + level * 4;
        return (
          <Button key={kind} size="sm" disabled={game.shards < cost} onClick={() => commit(buyUpgrade(getGame(), kind))}>
            {kind} lv{level} · {cost} shards
          </Button>
        );
      })}
      <Button variant="danger" onClick={() => commit(reforge(getGame()))}>Rebirth</Button>
      <Button variant="danger" disabled={game.rebirth < 8} onClick={() => commit(superRebirth(getGame()))}>Super Rebirth</Button>
    </Card>
  );
}
