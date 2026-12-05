"use client";

import React, { useEffect, useState } from "react";
import { signIn, signOut } from "next-auth/react";
import {
  Activity,
  Users,
  Cpu,
  Gift,
  Terminal,
  ShieldAlert,
  RefreshCw,
  LogIn,
  LogOut,
  X,
  Zap,
  Shield,
  Radio,
} from "lucide-react";

type Tab = "overview" | "players" | "printers" | "give_items" | "console" | "audit";

interface PlayerInfo {
  uuid: string;
  name: string;
  online?: boolean;
  level: number;
  money: number;
  dirtyCash: number;
  printers: number;
  moneyPerMin: number;
  firstPlayed?: number;
  lastSeen?: number;
}

interface PlayerCardDetail {
  uuid: string;
  name: string;
  online: boolean;
  level: number;
  money: number;
  dirtyCash: number;
  firstPlayed: number;
  lastSeen: number;
  lastLocation: { world: string; x: number; y: number; z: number } | null;
  homes: { name: string; world: string; x: number; y: number; z: number }[];
  discordLinked: boolean;
  discordId: string;
}

interface PrinterInfo {
  id: string;
  ownerUuid: string;
  ownerName: string;
  tier: string;
  world: string;
  x: number;
  y: number;
  z: number;
  storedMoney: number;
  moneyPerMin: number;
}

interface RegistryItem {
  id: string;
  name: string;
  category: string;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  adminName: string;
  adminRank: string;
  action: string;
  target: string;
  details: string;
}

interface PanelData {
  rank: string;
  allowedTabs: Tab[];
  user: string;
  health: { online: number; maxPlayers: number; activePrinters: number; version: string };
  players: PlayerInfo[];
  printers: PrinterInfo[];
  registry: { items: RegistryItem[] };
  auditLog: AuditEntry[];
}

export default function AdminPanelPage() {
  const [data, setData] = useState<PanelData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerInfo | null>(null);
  const [playerCard, setPlayerCard] = useState<PlayerCardDetail | null>(null);
  const [playerSearch, setPlayerSearch] = useState("");

  const [givePlayer, setGivePlayer] = useState("");
  const [giveItemId, setGiveItemId] = useState("printer:stone");
  const [giveAmount, setGiveAmount] = useState(1);
  const [consoleCmd, setConsoleCmd] = useState("");
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    payload: Record<string, unknown>;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const res = await fetch("/api/panel/data", { cache: "no-store" });
      if (res.status === 403 || res.status === 401) {
        setError("UNAUTH");
        return;
      }
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setError(j.error ?? `Error ${res.status}`);
        return;
      }
      const json = (await res.json()) as PanelData;
      setData(json);
      setError(null);
      if (json.players.length > 0 && !givePlayer) {
        setGivePlayer(json.players[0].name);
      }
    } catch {
      setError("Failed to reach server");
    }
  };

  useEffect(() => {
    loadData();
    const id = setInterval(loadData, 5000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openPlayerCard = async (p: PlayerInfo) => {
    setSelectedPlayer(p);
    setPlayerCard(null);
    try {
      const res = await fetch(`/api/panel/player?uuid=${encodeURIComponent(p.uuid)}`, { cache: "no-store" });
      if (res.ok) {
        setPlayerCard((await res.json()) as PlayerCardDetail);
      }
    } catch {
      // ignore
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction) return;
    const res = await fetch("/api/panel/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(confirmAction.payload),
    });
    const j = await res.json().catch(() => ({}));
    setConfirmAction(null);
    setStatusMsg(res.ok ? "Action executed & logged." : j.error ?? "Action failed.");
    loadData();
  };

  if (error === "UNAUTH") {
    return (
      <div className="min-h-screen bg-[#09090d] text-zinc-100 flex flex-col justify-between relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(234,179,8,0.14),transparent_48%),radial-gradient(circle_at_20%_80%,rgba(250,204,21,0.07),transparent_45%)]" />
        <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
          <div className="flex items-center gap-2 font-black tracking-wider text-lg">
            <span className="text-white">DARKLANDS</span>
            <span className="text-yellow-400">SMP</span>
          </div>
          <button
            onClick={() => signIn("discord")}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-yellow-500 to-amber-400 hover:from-orange-500 hover:to-amber-400 text-zinc-950 font-bold text-xs uppercase tracking-wider cursor-pointer transition"
          >
            Staff Login
          </button>
        </header>

        <main className="relative z-10 max-w-6xl w-full mx-auto px-8 py-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="text-xs font-bold tracking-[0.2em] text-yellow-400 uppercase">
              DarkLands Staff Command
            </div>
            <h1 className="text-5xl sm:text-6xl font-black tracking-tight leading-[0.95] uppercase">
              <span className="block text-white">Monitor.</span>
              <span className="block text-white">Manage.</span>
              <span className="block bg-gradient-to-r from-yellow-400 to-amber-300 bg-clip-text text-transparent">
                Control The Grid.
              </span>
            </h1>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              Live Minecraft server telemetry, printer radar &amp; coordinates, player economy
              profiles, and instant item/command dispatch synced with Discord roles.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold tracking-wider text-zinc-300">
                <Radio className="w-3 h-3 text-yellow-400" /> LIVE TELEMETRY
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold tracking-wider text-zinc-300">
                <Zap className="w-3 h-3 text-amber-400" /> INSTANT DISPATCH
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold tracking-wider text-zinc-300">
                <Shield className="w-3 h-3 text-emerald-400" /> DISCORD SYNCED
              </span>
            </div>
          </div>

          <div className="bg-[#111218]/90 border border-white/10 rounded-2xl p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
                Staff Authentication
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-yellow-500/15 text-yellow-400 border border-yellow-500/30">
                DISCORD OAUTH2
              </span>
            </div>
            <p className="text-sm text-zinc-400">
              Sign in with your Discord account. Your staff rank automatically unlocks your
              command center permissions.
            </p>
            <button
              onClick={() => signIn("discord")}
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-400 hover:from-orange-500 hover:to-amber-400 text-zinc-950 font-bold text-sm uppercase tracking-wider transition cursor-pointer shadow-lg shadow-yellow-500/20"
            >
              <LogIn className="w-4 h-4" /> Sign in with Discord →
            </button>
          </div>
        </main>
        <div className="relative z-10 px-8 py-4 text-xs text-zinc-600 border-t border-white/5">
          DarkLands SMP • Staff Command Center
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#09090d] text-zinc-300 flex items-center justify-center">
        {error ? `Bridge status: ${error}` : "Connecting to DarkLands Bridge..."}
      </div>
    );
  }

  const totalMoneyPerMin = data.players.reduce((acc, p) => acc + p.moneyPerMin, 0);
  const groups: { title: string; items: { id: Tab; label: string; icon: React.ReactNode }[] }[] = [
    {
      title: "OVERVIEW",
      items: [
        { id: "overview", label: "Dashboard", icon: <Activity className="w-4 h-4" /> },
        { id: "players", label: "Player Database", icon: <Users className="w-4 h-4" /> },
      ],
    },
    {
      title: "OPERATIONS",
      items: [
        { id: "printers", label: "Printer Radar", icon: <Cpu className="w-4 h-4" /> },
        { id: "give_items", label: "Item Giver", icon: <Gift className="w-4 h-4" /> },
      ],
    },
    {
      title: "ADMINISTRATION",
      items: [
        { id: "console", label: "Console", icon: <Terminal className="w-4 h-4" /> },
        { id: "audit", label: "Audit Log", icon: <ShieldAlert className="w-4 h-4" /> },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090d] text-zinc-100 flex relative">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(234,179,8,0.08),transparent_45%)]" />

      <aside className="relative z-10 w-64 bg-[#0d0e14] border-r border-white/5 p-4 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="px-2 pt-1">
            <div className="flex items-center gap-2 font-black tracking-wider text-base">
              <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-br from-yellow-400 to-amber-300" />
              <span className="text-white">DARKLANDS</span>
              <span className="text-yellow-400">SMP</span>
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5 uppercase tracking-widest">
              Staff Command
            </div>
          </div>

          <div className="space-y-5">
            {groups.map((g) => {
              const visible = g.items.filter((i) => data.allowedTabs.includes(i.id));
              if (visible.length === 0) return null;
              return (
                <div key={g.title} className="space-y-1">
                  <div className="px-3 text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
                    {g.title}
                  </div>
                  {visible.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => setTab(n.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                        tab === n.id
                          ? "bg-yellow-500/15 text-yellow-400 border border-yellow-500/35 shadow-sm"
                          : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                      }`}
                    >
                      {n.icon}
                      {n.label}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/5 pt-4 space-y-3">
          <div className="px-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {data.user}
            </div>
            <div className="text-[11px] text-yellow-400 font-bold tracking-wider uppercase pl-4">
              {data.rank}
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200 px-2 py-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      <main className="relative z-10 flex-1 p-7 space-y-6 overflow-y-auto animate-panel-in">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div>
            <div className="text-[11px] font-bold tracking-widest text-yellow-400 uppercase">
              Staff System
            </div>
            <h2 className="text-2xl font-black tracking-tight uppercase">
              {tab.replace("_", " ")}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {statusMsg && <span className="text-xs text-emerald-400">{statusMsg}</span>}
            <button
              onClick={loadData}
              className="inline-flex items-center gap-1.5 text-xs bg-[#14161f] hover:bg-white/10 border border-white/10 px-3.5 py-2 rounded-lg cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-yellow-400" /> Refresh
            </button>
          </div>
        </div>

        {tab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#111218] border border-white/10 rounded-xl p-5">
              <div className="text-3xl font-black text-yellow-400">
                {data.health.online} <span className="text-sm text-zinc-500 font-normal">/ {data.health.maxPlayers}</span>
              </div>
              <div className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase mt-1">
                Online Players
              </div>
            </div>
            <div className="bg-[#111218] border border-white/10 rounded-xl p-5">
              <div className="text-3xl font-black text-amber-400">{data.health.activePrinters}</div>
              <div className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase mt-1">
                Active Printers
              </div>
            </div>
            <div className="bg-[#111218] border border-white/10 rounded-xl p-5">
              <div className="text-3xl font-black text-emerald-400">
                ${totalMoneyPerMin.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <div className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase mt-1">
                Server Output / Min
              </div>
            </div>
          </div>
        )}

        {tab === "players" && (
          <div className="space-y-4">
            <input
              value={playerSearch}
              onChange={(e) => setPlayerSearch(e.target.value)}
              placeholder="Search all players by name or UUID..."
              className="w-full max-w-md bg-[#111218] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-yellow-500/50"
            />
            <div className="bg-[#111218] border border-white/10 rounded-xl overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/[0.03] text-zinc-400 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Player</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3">Cash ($)</th>
                    <th className="px-4 py-3">Dirty Cash</th>
                    <th className="px-4 py-3">Printers</th>
                    <th className="px-4 py-3">$/min</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.players
                    .filter(
                      (p) =>
                        p.name.toLowerCase().includes(playerSearch.toLowerCase()) ||
                        p.uuid.toLowerCase().includes(playerSearch.toLowerCase())
                    )
                    .map((p) => (
                      <tr
                        key={p.uuid}
                        onClick={() => openPlayerCard(p)}
                        className="hover:bg-yellow-500/5 cursor-pointer transition"
                      >
                        <td className="px-4 py-3 font-semibold text-yellow-300">{p.name}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 text-xs ${p.online ? "text-emerald-400" : "text-zinc-500"}`}>
                            <span className={`w-2 h-2 rounded-full ${p.online ? "bg-emerald-400" : "bg-zinc-600"}`} />
                            {p.online ? "Online" : "Offline"}
                          </span>
                        </td>
                        <td className="px-4 py-3">{p.level}</td>
                        <td className="px-4 py-3 text-emerald-400">${p.money.toLocaleString()}</td>
                        <td className="px-4 py-3 text-amber-400">{p.dirtyCash} DC</td>
                        <td className="px-4 py-3">{p.printers}</td>
                        <td className="px-4 py-3">${p.moneyPerMin.toFixed(0)}/m</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "printers" && (
          <div className="bg-[#111218] border border-white/10 rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-white/[0.03] text-zinc-400 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Stored</th>
                  <th className="px-4 py-3">$/min</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.printers.map((pr) => (
                  <tr key={pr.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-medium">{pr.ownerName}</td>
                    <td className="px-4 py-3 uppercase text-yellow-400 font-semibold">{pr.tier}</td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-300">
                      {pr.world} ({pr.x}, {pr.y}, {pr.z})
                    </td>
                    <td className="px-4 py-3 text-emerald-400">${pr.storedMoney.toLocaleString()}</td>
                    <td className="px-4 py-3">${pr.moneyPerMin.toFixed(0)}/m</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "give_items" && (
          <div className="max-w-lg bg-[#111218] border border-white/10 rounded-xl p-6 space-y-4">
            <h3 className="font-bold uppercase tracking-wide text-sm text-yellow-400">
              Dynamic Item Giver (Synced with DarkRP-Core)
            </h3>
            <div>
              <label className="text-xs text-zinc-400">Player Name</label>
              <input
                value={givePlayer}
                onChange={(e) => setGivePlayer(e.target.value)}
                placeholder="Username"
                className="w-full mt-1 bg-[#09090d] border border-white/10 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Item</label>
              <select
                value={giveItemId}
                onChange={(e) => setGiveItemId(e.target.value)}
                className="w-full mt-1 bg-[#09090d] border border-white/10 rounded-lg px-3 py-2 text-sm"
              >
                {data.registry.items.map((it) => (
                  <option key={it.id} value={it.id}>
                    [{it.category}] {it.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-400">Amount</label>
              <input
                type="number"
                min={1}
                value={giveAmount}
                onChange={(e) => setGiveAmount(Number(e.target.value))}
                className="w-full mt-1 bg-[#09090d] border border-white/10 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button
              onClick={() =>
                setConfirmAction({
                  title: `Give ${giveAmount}x ${giveItemId} to ${givePlayer}?`,
                  payload: { type: "give_item", player: givePlayer, itemId: giveItemId, amount: giveAmount },
                })
              }
              className="w-full py-2.5 bg-gradient-to-r from-yellow-500 to-amber-400 hover:from-orange-500 hover:to-amber-400 text-zinc-950 font-bold rounded-lg text-sm uppercase tracking-wider cursor-pointer"
            >
              Give Item
            </button>
          </div>
        )}

        {tab === "console" && (
          <div className="max-w-xl bg-[#111218] border border-white/10 rounded-xl p-6 space-y-4">
            <h3 className="font-bold uppercase tracking-wide text-sm text-yellow-400">
              Execute Console Command
            </h3>
            <input
              value={consoleCmd}
              onChange={(e) => setConsoleCmd(e.target.value)}
              placeholder="e.g. lp user Steve parent addtemp vip 7d"
              className="w-full bg-[#09090d] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono"
            />
            <button
              onClick={() =>
                setConfirmAction({
                  title: `Run console command: /${consoleCmd}?`,
                  payload: { type: "run_command", command: consoleCmd },
                })
              }
              className="py-2.5 px-5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs uppercase tracking-wider cursor-pointer"
            >
              Execute Command
            </button>
          </div>
        )}

        {tab === "audit" && (
          <div className="bg-[#111218] border border-white/10 rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-white/[0.03] text-zinc-400 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.auditLog.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-2 text-xs text-zinc-400">{a.timestamp}</td>
                    <td className="px-4 py-2 font-medium">{a.adminName} ({a.adminRank})</td>
                    <td className="px-4 py-2 text-yellow-400">{a.action}</td>
                    <td className="px-4 py-2">{a.target}</td>
                    <td className="px-4 py-2 font-mono text-xs">{a.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {selectedPlayer && (
        <div className="fixed inset-0 bg-black/75 flex justify-end z-40">
          <div className="w-full max-w-lg bg-[#111218] border-l border-white/10 p-6 space-y-5 overflow-y-auto animate-panel-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-yellow-400 uppercase">{selectedPlayer.name}</h3>
                <div className="text-[11px] font-mono text-zinc-500">{selectedPlayer.uuid}</div>
              </div>
              <button onClick={() => setSelectedPlayer(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${selectedPlayer.online ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : "bg-zinc-800 text-zinc-400"}`}>
                {selectedPlayer.online ? "ONLINE" : "OFFLINE"}
              </span>
              {playerCard && (
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${playerCard.discordLinked ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30" : "bg-red-500/15 text-red-400 border border-red-500/30"}`}>
                  {playerCard.discordLinked ? `DISCORD LINKED (${playerCard.discordId})` : "NOT LINKED"}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-[#09090d] border border-white/5 p-3 rounded-lg">Level: <span className="font-bold text-yellow-300">{selectedPlayer.level}</span></div>
              <div className="bg-[#09090d] border border-white/5 p-3 rounded-lg">$/min: <span className="font-bold text-emerald-400">${selectedPlayer.moneyPerMin.toFixed(0)}</span></div>
              <div className="bg-[#09090d] border border-white/5 p-3 rounded-lg">Cash: <span className="font-bold text-emerald-400">${selectedPlayer.money.toLocaleString()}</span></div>
              <div className="bg-[#09090d] border border-white/5 p-3 rounded-lg">Dirty Cash: <span className="font-bold text-amber-400">{selectedPlayer.dirtyCash}</span></div>
            </div>

            {playerCard && (
              <div className="space-y-3 text-xs">
                <div className="bg-[#09090d] border border-white/5 p-3 rounded-lg space-y-1">
                  <div className="text-zinc-400">First Join: <span className="text-zinc-200">{playerCard.firstPlayed ? new Date(playerCard.firstPlayed).toLocaleString() : "Unknown"}</span></div>
                  <div className="text-zinc-400">Last Seen: <span className="text-zinc-200">{playerCard.lastSeen ? new Date(playerCard.lastSeen).toLocaleString() : "Online Now"}</span></div>
                  <div className="text-zinc-400">
                    Position:{" "}
                    <span className="font-mono text-zinc-200">
                      {playerCard.lastLocation ? `${playerCard.lastLocation.world} (${playerCard.lastLocation.x}, ${playerCard.lastLocation.y}, ${playerCard.lastLocation.z})` : "Unknown"}
                    </span>
                  </div>
                </div>

                <div className="bg-[#09090d] border border-white/5 p-3 rounded-lg space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Homes ({playerCard.homes.length})</div>
                  {playerCard.homes.length === 0 ? (
                    <div className="text-zinc-500">No homes set</div>
                  ) : (
                    playerCard.homes.map((h) => (
                      <div key={h.name} className="flex justify-between font-mono text-zinc-300">
                        <span className="text-yellow-400">{h.name}</span>
                        <span>{h.world} ({h.x}, {h.y}, {h.z})</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
            {data.allowedTabs.includes("give_items") && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="text-[11px] text-zinc-400 uppercase tracking-wider font-bold">Quick Actions</div>
                <button
                  onClick={() =>
                    setConfirmAction({
                      title: `Give $50,000 to ${selectedPlayer.name}?`,
                      payload: { type: "give_money", player: selectedPlayer.name, amount: 50000 },
                    })
                  }
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Give $50,000
                </button>
                <button
                  onClick={() =>
                    setConfirmAction({
                      title: `Give 10 Dirty Cash to ${selectedPlayer.name}?`,
                      payload: { type: "give_dirty_cash", player: selectedPlayer.name, amount: 10 },
                    })
                  }
                  className="w-full py-2.5 bg-gradient-to-r from-yellow-500 to-amber-400 hover:from-orange-500 hover:to-amber-400 text-zinc-950 font-bold rounded-lg text-sm cursor-pointer"
                >
                  Give 10 Dirty Cash
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4">
          <div className="bg-[#111218] border border-yellow-500/30 rounded-xl p-6 max-w-sm w-full space-y-4">
            <h4 className="font-bold text-base text-yellow-400 uppercase">Confirm Admin Action</h4>
            <p className="text-sm text-zinc-300">{confirmAction.title}</p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 text-sm bg-white/5 hover:bg-white/10 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={executeConfirmedAction}
                className="px-4 py-2 text-sm bg-gradient-to-r from-yellow-500 to-amber-400 text-zinc-950 font-bold rounded-lg cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
