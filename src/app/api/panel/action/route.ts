import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { bridgeFetch } from "@/lib/bridge";
import { appendAuditLog } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rateLimit";
import { SidebarTab, StaffRank } from "@/lib/rbac";

export async function POST(req: NextRequest) {
  const session = (await getServerSession(authOptions)) as {
    user?: { name?: string };
    rank?: StaffRank;
    allowedTabs?: SidebarTab[];
  } | null;

  if (!session || !session.allowedTabs || session.allowedTabs.length === 0) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const actor = session.user?.name ?? "Unknown";
  if (!checkRateLimit(actor, 15, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded. Slow down." }, { status: 429 });
  }

  const body = (await req.json()) as {
    type: string;
    player?: string;
    itemId?: string;
    amount?: number;
    command?: string;
  };

  if (body.type === "run_command" && !session.allowedTabs.includes("console")) {
    return NextResponse.json({ error: "Console permission required" }, { status: 403 });
  }
  if (
    (body.type === "give_item" || body.type === "give_money" || body.type === "give_dirty_cash") &&
    !session.allowedTabs.includes("give_items")
  ) {
    return NextResponse.json({ error: "Give permission required" }, { status: 403 });
  }

  const result = await bridgeFetch("/api/action", {
    method: "POST",
    body: JSON.stringify(body),
  });

  appendAuditLog({
    adminName: session.user?.name ?? "Unknown",
    adminRank: session.rank ?? "NONE",
    action: body.type,
    target: body.player ?? "CONSOLE",
    details: body.itemId
      ? `${body.itemId} x${body.amount ?? 1}`
      : body.command ?? `amount=${body.amount ?? 0}`,
  });

  return NextResponse.json(result);
}
