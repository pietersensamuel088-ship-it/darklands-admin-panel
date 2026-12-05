"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { ShieldAlert, LogIn, ArrowLeft } from "lucide-react";

function ErrorContent() {
  const params = useSearchParams();
  const error = params.get("error") ?? "AccessDenied";

  const messages: Record<string, string> = {
    OAuthCallback: "Discord OAuth2 callback failed. Check your Redirect URL and Client Secret.",
    OAuthSignin: "Could not start Discord login. Check your Discord Client ID.",
    AccessDenied: "Access denied. Your Discord account does not have a staff role.",
    Configuration: "Server auth configuration error. Check NEXTAUTH_SECRET and NEXTAUTH_URL.",
  };

  return (
    <div className="min-h-screen bg-[#09090d] text-zinc-100 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(249,115,22,0.12),transparent_50%)]" />
      <div className="relative z-10 max-w-md w-full bg-[#111218] border border-orange-500/30 rounded-2xl p-8 space-y-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold tracking-widest text-orange-500 uppercase">
              DarkLands Staff Auth
            </div>
            <h1 className="text-xl font-black uppercase tracking-tight">Authentication Error</h1>
          </div>
        </div>

        <p className="text-sm text-zinc-300 leading-relaxed">
          {messages[error] ?? `Authentication failed (${error}).`}
        </p>

        <div className="flex gap-3 pt-2">
          <button
            onClick={() => signIn("discord", { callbackUrl: "/" })}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-zinc-950 font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            <LogIn className="w-4 h-4" /> Try Again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-300"
          >
            <ArrowLeft className="w-4 h-4" /> Home
          </a>
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090d]" />}>
      <ErrorContent />
    </Suspense>
  );
}
