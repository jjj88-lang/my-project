"use client";
import Link from "next/link";
import { createContext, use, type ReactNode } from "react";
import { useParams } from "next/navigation";

interface Strings {
  notFound: { title: string; body: string; home: string; colleges: string; book: string };
  failure: { title: string; body: string; retry: string; contact: string };
}
const Ctx = createContext<Strings | null>(null);

/** Hands the 404 and error pages their text in the visitor's language. Those pages receive no locale of their own. */
export function SystemStrings({ value, children }: { value: Strings; children: ReactNode }) {
  return <Ctx value={value}>{children}</Ctx>;
}

const fallback: Strings = {
  notFound: { title: "This page isn't here.", body: "The link may be out of date, or the page may have moved.", home: "Back to the home page", colleges: "Explore colleges", book: "Book a free call" },
  failure: { title: "Something went wrong.", body: "The page couldn't load. Please try again.", retry: "Try again", contact: "Contact us" },
};
const pill = "inline-flex min-h-11 items-center rounded-full px-5 font-medium";

function useLocale() {
  const p = useParams<{ locale?: string }>();
  return p?.locale && ["en", "zh", "ko"].includes(p.locale) ? p.locale : "en";
}

export function NotFoundView() {
  const t = (use(Ctx) ?? fallback).notFound;
  const locale = useLocale();
  return (
    <div className="container-x flex min-h-[60vh] flex-col justify-center py-24">
      <p className="num text-sm text-pine-700">404</p>
      <h1 className="display mt-3 max-w-3xl text-5xl sm:text-7xl">{t.title}</h1>
      <p className="mt-5 max-w-xl text-lg text-muted">{t.body}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/${locale}`} className={`${pill} bg-pine-600 text-white hover:bg-pine-700`}>
          {t.home}
        </Link>
        <Link href={`/${locale}/colleges`} className={`${pill} border border-ink/25 hover:border-ink`}>
          {t.colleges}
        </Link>
        <Link href={`/${locale}/book`} className={`${pill} border border-ink/25 hover:border-ink`}>
          {t.book}
        </Link>
      </div>
    </div>
  );
}

export function FailureView({ retry, digest }: { retry: () => void; digest?: string }) {
  const t = (use(Ctx) ?? fallback).failure;
  const locale = useLocale();
  return (
    <div className="container-x flex min-h-[60vh] flex-col justify-center py-24" role="alert">
      <h1 className="display max-w-3xl text-5xl sm:text-7xl">{t.title}</h1>
      <p className="mt-5 max-w-xl text-lg text-muted">{t.body}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={retry} className={`${pill} bg-pine-600 text-white hover:bg-pine-700`}>
          {t.retry}
        </button>
        <Link href={`/${locale}/contact`} className={`${pill} border border-ink/25 hover:border-ink`}>
          {t.contact}
        </Link>
      </div>
      {digest ? <p className="num mt-8 text-xs text-muted">Ref: {digest}</p> : null}
    </div>
  );
}
