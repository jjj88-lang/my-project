/**
 * The interactive parts of the site, bundled for the offline preview. The preview file has no
 * Next.js runtime, so the shell calls mount() after it shows a page, and each element that the
 * site marked with data-island (see src/components/site/Island.tsx) gets its real component.
 */
import { createElement } from "react";
import type { ComponentType } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Explorer } from "@/components/colleges/Explorer";
import { CollegeMap } from "@/components/home/CollegeMap";
import { CostExplorer } from "@/components/home/CostExplorer";
import { FirstSessionPicker } from "@/components/home/FirstSessionPicker";
import { HeroGallery } from "@/components/home/HeroGallery";
import { Journey } from "@/components/home/Journey";
import { ServiceTabs } from "@/components/home/ServiceTabs";
import { ContactMenu } from "@/components/site/ContactMenu";
import { MobileNav } from "@/components/site/MobileNav";
import { Checklist } from "@/components/tools/Checklist";
import { Readiness } from "@/components/tools/Readiness";
import { ScorePlanner } from "@/components/tools/ScorePlanner";
import { Timeline } from "@/components/tools/Timeline";
import usMap from "@/data/us-map.generated.json";

type Any = ComponentType<Record<string, unknown>>;

function MapIsland(props: Record<string, unknown>) {
  const Map = CollegeMap as unknown as Any;
  return (
    <Map {...props}>
      <path d={usMap.nation} fill="#e9f0e6" />
      <path d={usMap.borders} fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </Map>
  );
}

const registry: Record<string, Any> = {
  Checklist: Checklist as unknown as Any,
  CollegeMap: MapIsland,
  ContactMenu: ContactMenu as unknown as Any,
  CostExplorer: CostExplorer as unknown as Any,
  Explorer: Explorer as unknown as Any,
  FirstSessionPicker: FirstSessionPicker as unknown as Any,
  HeroGallery: HeroGallery as unknown as Any,
  Journey: Journey as unknown as Any,
  MobileNav: MobileNav as unknown as Any,
  Readiness: Readiness as unknown as Any,
  ScorePlanner: ScorePlanner as unknown as Any,
  ServiceTabs: ServiceTabs as unknown as Any,
  Timeline: Timeline as unknown as Any,
};

let roots: Root[] = [];

const api = {
  unmount() {
    for (const r of roots) r.unmount();
    roots = [];
  },
  mount(container: HTMLElement) {
    api.unmount();
    container.querySelectorAll<HTMLElement>("[data-island]").forEach((el) => {
      const component = registry[el.dataset.island ?? ""];
      if (!component) return;
      let props: Record<string, unknown>;
      try {
        props = JSON.parse(el.dataset.props ?? "{}");
      } catch {
        return;
      }
      const root = createRoot(el);
      root.render(createElement(component, props));
      roots.push(root);
    });
  },
};

(window as unknown as { __pvIslands: typeof api }).__pvIslands = api;
