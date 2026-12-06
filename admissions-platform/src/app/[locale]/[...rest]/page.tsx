import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

/** Any address under a language that matches no page: answer with a real 404 inside the normal layout. */
export default function CatchAll() {
  notFound();
}
