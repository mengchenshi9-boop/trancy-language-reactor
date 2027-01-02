import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import { HomePage } from "./HomePage";
import { InterSubPage } from "./InterSubPage";
import { AboutPage } from "./AboutPage";
import { ContactPage } from "./ContactPage";
import { KuozhanPage } from "./KuozhanPage";
import { MethodologyPage } from "./MethodologyPage";
import { PrivacyPage } from "./PrivacyPage";
import { TermsPage } from "./TermsPage";
import { TrancyVsPage } from "./TrancyVsPage";
import { TuijianPage } from "./TuijianPage";
import { UpdatesPage } from "./UpdatesPage";
import { TrancyMianfeiEduPage } from "./TrancyMianfeiEduPage";
import { YoutubeGuidePage } from "./YoutubeGuidePage";
import { NetflixShuangyuZimuPage } from "./NetflixShuangyuZimuPage";
import { TrancyZhpgPage } from "./TrancyZhpgPage";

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
  "/about/": AboutPage,
  "/contact/": ContactPage,
  "/kuozhan/": KuozhanPage,
  "/kuozhan/intersub/": InterSubPage,
  "/kuozhan/trancy/": TrancyZhpgPage,
  "/methodology/": MethodologyPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/trancy-vs-language-reactor/": TrancyVsPage,
  "/tuijian/": TuijianPage,
  "/updates/": UpdatesPage,
  "/trancy-mianfei-edu/": TrancyMianfeiEduPage,
  "/youtube-shuangyu-zimu/": YoutubeGuidePage,
  "/netflix-shuangyu-zimu/": NetflixShuangyuZimuPage,
};

