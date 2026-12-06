import type { Dictionary } from "@/content/en";
import type { DeepPartial } from "@/i18n/dictionaries";
import { site } from "./site";
import { home } from "./home";
import { founders } from "./founders";
import { pricing } from "./pricing";
import { pages } from "./pages";
import { services } from "./services";
import { colleges } from "./colleges";
import { tools } from "./tools";
import { resources } from "./resources";
import { legal } from "./legal";
import { app } from "./app";

/** Simplified Chinese (zh-Hans). Layered over English: anything missing here falls back to the English text. */
export const zh: DeepPartial<Dictionary> = { site, home, founders, pricing, pages, services, colleges, tools, resources, legal, app };
