import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { bridgeFetch } from "@/lib/bridge";
import { SidebarTab } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const session = (await getServerSession(authOptions)) as {
    allowedTabs?: SidebarTab[];
  } | null;

  if (!session || !session.allowedTabs?.includes("players")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const uuid = req.nextUrl.searchParams.get("uuid") ?? "";
  const data = await bridgeFetch(`/api/player?uuid=${encodeURIComponent(uuid)}`);
  return NextResponse.json(data);
}
