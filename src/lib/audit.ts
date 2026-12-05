import fs from "fs";
import path from "path";

export interface AuditEntry {
  id: string;
  timestamp: string;
  adminName: string;
  adminRank: string;
  action: string;
  target: string;
  details: string;
}

const AUDIT_FILE = path.join(process.cwd(), "data", "audit-log.json");

export function readAuditLog(): AuditEntry[] {
  try {
    if (!fs.existsSync(AUDIT_FILE)) return [];
    const raw = fs.readFileSync(AUDIT_FILE, "utf-8");
    return JSON.parse(raw) as AuditEntry[];
  } catch {
    return [];
  }
}

export function appendAuditLog(entry: Omit<AuditEntry, "id" | "timestamp">): AuditEntry {
  const full: AuditEntry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ...entry,
  };
  const list = [full, ...readAuditLog()].slice(0, 200);
  fs.mkdirSync(path.dirname(AUDIT_FILE), { recursive: true });
  fs.writeFileSync(AUDIT_FILE, JSON.stringify(list, null, 2), "utf-8");
  return full;
}
