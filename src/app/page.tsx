"use client";

import React, { useEffect, useState } from "react";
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
} from "lucide-react";

type Tab = "overview" | "players" | "printers" | "give_items" | "console" | "audit";

interface PlayerInfo {
  uuid: string;
  name: string;
  level: number;
  money: number;
  dirtyCash: number;
  printers: number;
  moneyPerMin: number;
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
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-5">
          <h1 className="text-2xl font-bold tracking-tight">DarkLands Admin Panel</h1>
          <p className="text-sm text-zinc-400">
            Sign in with Discord. Your staff role automatically unlocks your dashboard permissions.
          </p>
          <a
            href="/api/auth/signin/discord"
            className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-medium transition"
          >
            <LogIn className="w-4 h-4" /> Sign in with Discord
          </a>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-300 flex items-center justify-center">
        {error ? `Bridge status: ${error}` : "Loading DarkLands telemetry..."}
      </div>
    );
  }

  const totalMoneyPerMin = data.players.reduce((acc, p) => acc + p.moneyPerMin, 0);
  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <Activity className="w-4 h-4" /> },
    { id: "players", label: "Players", icon: <Users className="w-4 h-4" /> },
    { id: "printers", label: "Printers", icon: <Cpu className="w-4 h-4" /> },
    { id: "give_items", label: "Give Items", icon: <Gift className="w-4 h-4" /> },
    { id: "console", label: "Console", icon: <Terminal className="w-4 h-4" /> },
    { id: "audit", label: "Audit Log", icon: <ShieldAlert className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      <aside className="w-64 bg-zinc-900 border-r border-zinc-800 p-4 flex flex-col justify-between">
        <div className="space-y-6">
          <div>
            <div className="text-lg font-bold text-amber-400">DarkLands SMP</div>
            <div className="text-xs text-zinc-400">
              {data.user} · <span className="text-indigo-400 font-semibold">{data.rank}</span>
            </div>
          </div>
          <nav className="space-y-1">
            {navItems
              .filter((n) => data.allowedTabs.includes(n.id))
              .map((n) => (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    tab === n.id
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                  }`}
                >
                  {n.icon}
                  {n.label}
                </button>
              ))}
          </nav>
        </div>
        <a
          href="/api/auth/signout"
          className="flex items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200 px-3 py-2"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </a>
      </aside>

      <main className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold capitalize">{tab.replace("_", " ")}</h2>
          <div className="flex items-center gap-3">
            {statusMsg && <span className="text-xs text-emerald-400">{statusMsg}</span>}
            <button
              onClick={loadData}
              className="inline-flex items-center gap-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
        </div>

        {tab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="text-xs text-zinc-400">Online Players</div>
              <div className="text-2xl font-bold mt-1">
                {data.health.online} / {data.health.maxPlayers}
              </div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="text-xs text-zinc-400">Active Printers</div>
              <div className="text-2xl font-bold mt-1 text-amber-400">{data.health.activePrinters}</div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="text-xs text-zinc-400">Server Printer Output</div>
              <div className="text-2xl font-bold mt-1 text-emerald-400">
                ${totalMoneyPerMin.toLocaleString(undefined, { maximumFractionDigits: 0 })}/min
              </div>
            </div>
          </div>
        )}

        {tab === "players" && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-800/60 text-zinc-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Player</th>
                  <th className="px-4 py-3">Level</th>
                  <th className="px-4 py-3">Cash ($)</th>
                  <th className="px-4 py-3">Dirty Cash</th>
                  <th className="px-4 py-3">Printers</th>
                  <th className="px-4 py-3">$/min</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {data.players.map((p) => (
                  <tr
                    key={p.uuid}
                    onClick={() => setSelectedPlayer(p)}
                    className="hover:bg-zinc-800/40 cursor-pointer"
                  >
                    <td className="px-4 py-3 font-medium text-amber-300">{p.name}</td>
                    <td className="px-4 py-3">{p.level}</td>
                    <td className="px-4 py-3 text-emerald-400">${p.money.toLocaleString()}</td>
                    <td className="px-4 py-3 text-orange-400">{p.dirtyCash} DC</td>
                    <td className="px-4 py-3">{p.printers}</td>
                    <td className="px-4 py-3">${p.moneyPerMin.toFixed(0)}/m</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "printers" && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-800/60 text-zinc-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Stored</th>
                  <th className="px-4 py-3">$/min</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {data.printers.map((pr) => (
                  <tr key={pr.id} className="hover:bg-zinc-800/30">
                    <td className="px-4 py-3 font-medium">{pr.ownerName}</td>
                    <td className="px-4 py-3 uppercase text-amber-400">{pr.tier}</td>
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
          <div className="max-w-lg bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <h3 className="font-semibold">Dynamic Item Giver (Synced with DarkRP-Core)</h3>
            <div>
              <label className="text-xs text-zinc-400">Player Name</label>
              <input
                value={givePlayer}
                onChange={(e) => setGivePlayer(e.target.value)}
                placeholder="Username"
                className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400">Item</label>
              <select
                value={giveItemId}
                onChange={(e) => setGiveItemId(e.target.value)}
                className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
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
                className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button
              onClick={() =>
                setConfirmAction({
                  title: `Give ${giveAmount}x ${giveItemId} to ${givePlayer}?`,
                  payload: { type: "give_item", player: givePlayer, itemId: giveItemId, amount: giveAmount },
                })
              }
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold rounded-lg text-sm"
            >
              Give Item
            </button>
          </div>
        )}

        {tab === "console" && (
          <div className="max-w-xl bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <h3 className="font-semibold">Execute Console Command</h3>
            <input
              value={consoleCmd}
              onChange={(e) => setConsoleCmd(e.target.value)}
              placeholder="e.g. lp user Steve parent addtemp vip 7d"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm font-mono"
            />
            <button
              onClick={() =>
                setConfirmAction({
                  title: `Run console command: /${consoleCmd}?`,
                  payload: { type: "run_command", command: consoleCmd },
                })
              }
              className="py-2 px-4 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg text-sm"
            >
              Execute Command
            </button>
          </div>
        )}

        {tab === "audit" && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-800/60 text-zinc-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {data.auditLog.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-2 text-xs text-zinc-400">{a.timestamp}</td>
                    <td className="px-4 py-2 font-medium">{a.adminName} ({a.adminRank})</td>
                    <td className="px-4 py-2 text-amber-400">{a.action}</td>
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
        <div className="fixed inset-0 bg-black/60 flex justify-end z-40">
          <div className="w-full max-w-md bg-zinc-900 border-l border-zinc-800 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-amber-400">{selectedPlayer.name}</h3>
              <button onClick={() => setSelectedPlayer(null)}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-zinc-950 p-3 rounded-lg">Level: {selectedPlayer.level}</div>
              <div className="bg-zinc-950 p-3 rounded-lg">$/min: ${selectedPlayer.moneyPerMin.toFixed(0)}</div>
              <div className="bg-zinc-950 p-3 rounded-lg">Cash: ${selectedPlayer.money.toLocaleString()}</div>
              <div className="bg-zinc-950 p-3 rounded-lg">Dirty Cash: {selectedPlayer.dirtyCash}</div>
            </div>
            {data.allowedTabs.includes("give_items") && (
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <div className="text-xs text-zinc-400 uppercase">Quick Actions</div>
                <button
                  onClick={() =>
                    setConfirmAction({
                      title: `Give $50,000 to ${selectedPlayer.name}?`,
                      payload: { type: "give_money", player: selectedPlayer.name, amount: 50000 },
                    })
                  }
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium"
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
                  className="w-full py-2 bg-orange-600 hover:bg-orange-500 rounded-lg text-sm font-medium"
                >
                  Give 10 Dirty Cash
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 max-w-sm w-full space-y-4">
            <h4 className="font-semibold text-base">Confirm Admin Action</h4>
            <p className="text-sm text-zinc-300">{confirmAction.title}</p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 text-sm bg-zinc-800 hover:bg-zinc-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={executeConfirmedAction}
                className="px-4 py-2 text-sm bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold rounded-lg"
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
