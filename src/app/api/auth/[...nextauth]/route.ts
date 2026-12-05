import NextAuth, { NextAuthOptions } from "next-auth";
import DiscordProvider from "next-auth/providers/discord";
import { getAllowedTabs, resolveRankFromRoles, StaffRank, SidebarTab } from "@/lib/rbac";

async function fetchDiscordRoles(discordId: string): Promise<string[]> {
  const botUrl = process.env.AUTH_BOT_URL ?? "http://discord-auth-bot:8766";
  const secret = process.env.BOT_AUTH_SECRET ?? "change-me";
  try {
    const res = await fetch(`${botUrl}/roles/${discordId}`, {
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { roles?: string[] };
    return data.roles ?? [];
  } catch {
    return [];
  }
}

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: "/",
    error: "/auth/error",
  },
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID ?? "",
      clientSecret: process.env.DISCORD_CLIENT_SECRET ?? "",
      issuer: "https://discord.com",
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account?.providerAccountId) {
        token.discordId = account.providerAccountId;
      }
      if (token.discordId) {
        const roles = await fetchDiscordRoles(String(token.discordId));
        const rank = resolveRankFromRoles(roles);
        token.rank = rank;
        token.allowedTabs = getAllowedTabs(rank);
      }
      return token;
    },
    async session({ session, token }) {
      return {
        ...session,
        rank: (token.rank as StaffRank) ?? "NONE",
        allowedTabs: (token.allowedTabs as SidebarTab[]) ?? [],
      };
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
