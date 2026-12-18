import type { ComponentType } from "react";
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
}

// The single list of main pages. Its order is the navigation order.
export const sitePages: SitePage[] = [
  { path: "/", label: "Home", component: Home },
  { path: "/collections", label: "Collections", component: Collections },
  { path: "/experimental", label: "Experimental", component: Experimental },
  { path: "/journal", label: "Journal", component: Journal },
  { path: "/provenance", label: "Provenance", component: Provenance },
  { path: "/about", label: "About", component: About },
];
