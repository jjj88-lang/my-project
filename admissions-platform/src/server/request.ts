import "server-only";
import { headers } from "next/headers";
import { keyedHash } from "./crypto";

/** Hash of the caller's IP address, used for rate limiting and audit logs. The raw address is never stored. */
export async function ipHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return keyedHash(ip);
}

export async function userAgent(): Promise<string> {
  return ((await headers()).get("user-agent") ?? "").slice(0, 200);
}
