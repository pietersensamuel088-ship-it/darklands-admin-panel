import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { bridgeFetch } from "@/lib/bridge";
import { readAuditLog } from "@/lib/audit";
import { SidebarTab, StaffRank } from "@/lib/rbac";

export async function GET() {
  const session = (await getServerSession(authOptions)) as {
    user?: { name?: string };
    rank?: StaffRank;
    allowedTabs?: SidebarTab[];
  } | null;

  if (!session || !session.allowedTabs || session.allowedTabs.length === 0) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const [health, players, printers, registry] = await Promise.all([
      bridgeFetch("/api/health"),
      bridgeFetch("/api/players"),
      bridgeFetch("/api/printers"),
      bridgeFetch("/api/registry"),
    ]);

    return NextResponse.json({
      rank: session.rank,
      allowedTabs: session.allowedTabs,
      user: session.user?.name ?? "Staff",
      health,
      players,
      printers,
      registry,
      auditLog: session.allowedTabs.includes("audit") ? readAuditLog() : [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bridge offline" },
      { status: 502 }
    );
  }
}
