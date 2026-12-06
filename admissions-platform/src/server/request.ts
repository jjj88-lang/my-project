import "server-only";
import { headers } from "next/headers";
import { keyedHash } from "./crypto";
import { env } from "./env";

/**
 * The caller's address as seen by our own infrastructure.
 *
 * X-Forwarded-For is a list that each proxy appends to. Anything on the left can
 * be typed by the caller, so we count from the right: with one proxy in front of
 * the app (the default, TRUSTED_PROXY_HOPS=1) the last entry is the address that
 * proxy saw. Hosts that overwrite the header with a single address work the same way.
 */
export function clientIp(forwardedFor: string | null, realIp: string | null, hops = 1): string {
  const chain = (forwardedFor ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (chain.length) return chain[Math.max(0, chain.length - hops)];
  return realIp?.trim() || "unknown";
}

/** Hash of the caller's IP address, used for rate limiting and audit logs. The raw address is never stored. */
export async function ipHash(): Promise<string> {
  const h = await headers();
  return keyedHash(clientIp(h.get("x-forwarded-for"), h.get("x-real-ip"), env.trustedProxyHops));
}

export async function userAgent(): Promise<string> {
  return ((await headers()).get("user-agent") ?? "").slice(0, 200);
}
