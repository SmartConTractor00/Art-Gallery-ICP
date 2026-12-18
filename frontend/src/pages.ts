import type { ComponentType } from "react";
import { matchPath } from "react-router";
import type { BackgroundLook } from "./components/Background.tsx";
import { About } from "./pages/About.tsx";
import { Collections } from "./pages/Collections.tsx";
import { Experimental } from "./pages/Experimental.tsx";
import { Home } from "./pages/Home.tsx";
import { Journal } from "./pages/Journal.tsx";
import { Provenance } from "./pages/Provenance.tsx";

export interface SitePage {
  path: string;
  label: string;
  component: ComponentType;
  background: BackgroundLook;
}

// The single list of main pages. Its order is the navigation order.
export const sitePages: SitePage[] = [
  {
    path: "/",
    label: "Home",
    component: Home,
    background: { saturation: 1, blur: 0, veil: 0 },
  },
  {
    path: "/collections",
    label: "Collections",
    component: Collections,
    background: { saturation: 0.15, blur: 32, veil: 0.5, veilColor: "white" },
  },
  {
    path: "/experimental",
    label: "Experimental",
    component: Experimental,
    background: { saturation: 0.15, blur: 3, veil: 0.3 },
  },
  {
    path: "/journal",
    label: "Journal",
    component: Journal,
    background: { saturation: 0.15, blur: 12, veil: 0.3 },
  },
  {
    path: "/provenance",
    label: "Provenance",
    component: Provenance,
    background: { saturation: 0.15, blur: 32, veil: 0.3 },
  },
  {
    path: "/about",
    label: "About",
    component: About,
    background: { saturation: 0.6, blur: 0, veil: 0.15 },
  },
];

/**
 * Position of a main page in the navigation order, or -1 for unknown pages.
 * Pages below a main page, such as a collection, count as that page.
 */
export function findPageIndex(pathname: string) {
  return sitePages.findIndex(({ path }) =>
    matchPath({ path, end: path === "/" }, pathname)
  );
}

export const defaultBackground: BackgroundLook = {
  saturation: 0.15,
  blur: 12,
  veil: 0.3,
};
