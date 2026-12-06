"use client";
import Link from "next/link";
import { useSignedIn } from "@/lib/use-signed-in";

export function AccountLink({ signIn, dashboard, className }: { signIn: { href: string; label: string }; dashboard: { href: string; label: string }; className?: string }) {
  const it = useSignedIn() ? dashboard : signIn;
  return (
    <Link href={it.href} className={className}>
      {it.label}
    </Link>
  );
}
