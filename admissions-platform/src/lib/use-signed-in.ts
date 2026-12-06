"use client";
import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

/** Name of the readable hint cookie set next to the HttpOnly session cookie. It carries no secret. */
export const SIGNED_IN_HINT = "signed_in";

const subscribe = () => () => {};
const read = () => document.cookie.split("; ").includes(`${SIGNED_IN_HINT}=1`);

/**
 * Whether this browser appears to be signed in. Public pages are static, so the header
 * cannot ask the server; it reads a hint cookie instead. The hint only changes which
 * link is shown. Every protected page still checks the real session on the server.
 */
export function useSignedIn(): boolean {
  usePathname(); // re-read after each navigation (signing in or out redirects)
  return useSyncExternalStore(subscribe, read, () => false);
}
