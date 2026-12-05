export async function bridgeFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const base = process.env.MC_BRIDGE_URL ?? "http://196.210.177.94:8765";
  const secret = process.env.MC_BRIDGE_SECRET ?? "";
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${secret}`,
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Bridge ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}
