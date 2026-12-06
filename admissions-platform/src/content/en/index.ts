import { site } from "./site";
import { home } from "./home";
import { foundersContent } from "./founders";
import { pricing } from "./pricing";
import { pages } from "./pages";
import { services } from "./services";

export const en = {
  site,
  home,
  founders: foundersContent,
  pricing,
  pages,
  services,
};

export type Dictionary = typeof en;
