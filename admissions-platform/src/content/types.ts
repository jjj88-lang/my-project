/** Content blocks used by interior pages. Pages are authored as data so every locale shares one layout. */
export interface Item {
  title: string;
  body: string;
  meta?: string;
}
export type Block =
  | { kind: "prose"; eyebrow?: string; title: string; paragraphs: string[]; tone?: Tone }
  | { kind: "points"; eyebrow?: string; title: string; body?: string; items: Item[]; style: "numbered" | "check" | "columns"; tone?: Tone }
  | { kind: "steps"; eyebrow?: string; title: string; body?: string; items: Item[]; tone?: Tone }
  | { kind: "note"; title: string; body: string; tone?: Tone }
  | { kind: "faq"; eyebrow?: string; title: string; items: { q: string; a: string }[]; tone?: Tone };
export type Tone = "paper" | "paper-2" | "night";

export interface PageContent {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  body: string;
  blocks: Block[];
}
