import { site } from "./site";
import { home } from "./home";
import { foundersContent } from "./founders";
import { pricing } from "./pricing";
import { pages } from "./pages";
import { services } from "./services";
import { collegesContent } from "./colleges";
import { tools } from "./tools";
import { resources } from "./resources";
import { legal } from "./legal";
import { app } from "./app";

export const en = {
  site,
  home,
  founders: foundersContent,
  pricing,
  pages,
  services,
  colleges: collegesContent,
  tools,
  resources,
  legal,
  app,
};

export type Dictionary = typeof en;
