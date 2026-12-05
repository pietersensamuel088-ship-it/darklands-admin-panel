export type SidebarTab =
  | "overview"
  | "players"
  | "printers"
  | "give_items"
  | "console"
  | "audit";

export type StaffRank = "OWNER" | "ADMIN" | "MOD" | "HELPER" | "NONE";

const RANK_TABS: Record<StaffRank, SidebarTab[]> = {
  OWNER: ["overview", "players", "printers", "give_items", "console", "audit"],
  ADMIN: ["overview", "players", "printers", "give_items", "audit"],
  MOD: ["overview", "players", "printers", "audit"],
  HELPER: ["overview", "players"],
  NONE: [],
};

export function resolveRankFromRoles(roleIds: string[]): StaffRank {
  const set = new Set(roleIds);
  if (process.env.ROLE_OWNER_ID && set.has(process.env.ROLE_OWNER_ID)) return "OWNER";
  if (process.env.ROLE_ADMIN_ID && set.has(process.env.ROLE_ADMIN_ID)) return "ADMIN";
  if (process.env.ROLE_MOD_ID && set.has(process.env.ROLE_MOD_ID)) return "MOD";
  if (process.env.ROLE_HELPER_ID && set.has(process.env.ROLE_HELPER_ID)) return "HELPER";
  return "NONE";
}

export function getAllowedTabs(rank: StaffRank): SidebarTab[] {
  return RANK_TABS[rank] ?? [];
}
