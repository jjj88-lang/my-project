"use client";
import { useEffect } from "react";
import { FailureView } from "@/components/site/SystemStrings";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = typeof error === "object" && error && "digest" in error ? String((error as { digest?: unknown }).digest ?? "") : "";
  return <FailureView retry={retry} digest={digest || undefined} />;
}
