import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";
import TuijianPage from "./TuijianPage";
import TrancyVsLanguageReactorPage from "./TrancyVsLanguageReactorPage";
import AboutPage from "./AboutPage";
import MethodologyPage from "./MethodologyPage";
import UpdatesPage from "./UpdatesPage";
import KuozhanPage from "./KuozhanPage";
import YouTubeShuangyuZimuPage from "./YouTubeShuangyuZimuPage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/tuijian/": TuijianPage,
  "/trancy-vs-language-reactor/": TrancyVsLanguageReactorPage,
  "/about/": AboutPage,
  "/methodology/": MethodologyPage,
  "/updates/": UpdatesPage,
  "/kuozhan/": KuozhanPage,
  "/youtube-shuangyu-zimu/": YouTubeShuangyuZimuPage,
};

