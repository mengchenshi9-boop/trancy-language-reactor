import type { ReactNode } from "react";
import type { Route, SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { SiteEvents } from "../SiteEvents";
import { VisitReporter } from "../site/VisitReporter";
import { uiStringsFor } from "../../lib/ui-strings";

// One shared shell for every route: header (with the skip link), main,
// footer. Pages compose their body inside it.

export type PageProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export function PageShell({ route, config, children }: PageProps & { children: ReactNode }) {
  const strings = uiStringsFor(config.language);
  return (
    <div className="ss-shell ss-page">
      <SiteHeader config={config} strings={strings} currentPath={route.path} />
      <main id="main" className="ss-main">
        <div className="ss-container">{children}</div>
      </main>
      <SiteFooter config={config} strings={strings} routePath={route.path} />
      {/* The measurement kit's watcher: page_view (entrance on a visit's first
          page) and export, on every native page — the platform Layout mounts
          it for kit pages, but no native page ever did, so the site recorded
          no visit anywhere. The calculator reports its own task steps, and the
          kit's own-report dedupe keeps those single. */}
      <SiteEvents />
      <VisitReporter />
    </div>
  );
}
