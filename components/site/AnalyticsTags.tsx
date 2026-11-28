// The site's own measurement. One component renders every analytics tag the
// owner's settings carry (lib/site-config.json's analyticsTags, kept current
// by Shipsite) into the document head, so an id the owner changes needs no
// code change and no page ever renders a second copy. It renders on the
// production build only (NEXT_PUBLIC_BUILD_ENV=production): previews, the dev
// Worker and QA's copies are built with the preview env and must never carry
// measurement tags. Each tag family renders only when its key is present.
//
// Everything renders as plain JSX children and attributes — authored code
// carries no raw-HTML injection. React renders text children of a <script>
// verbatim (checked against this repo's react-dom 19: text escaping touches
// only & < >, quotes pass through), so Google's and Clarity's own snippets
// work as children; neither snippet contains &, < or >. Every id is validated
// to its vendor's shape before it is interpolated, so a malformed config
// value is skipped rather than rendered, and a valid one cannot break out of
// its string literal.
import { isPreviewDeployment, siteConfig } from "../../lib/site-config";

// The id shapes the four analytics families accept. A value that fails its
// family's shape is skipped rather than interpolated: the vendor would
// reject it, and the shapes are what keep an id from breaking out of its
// string literal.
const GA4_ID = /^[A-Za-z0-9._-]{4,64}$/;
const CLARITY_PROJECT_ID = /^[A-Za-z0-9_-]{8,64}$/;
const CLOUDFLARE_TOKEN = /^[A-Za-z0-9]{16,64}$/;
const PLAUSIBLE_DOMAIN = /^[A-Za-z0-9.-]+\.[A-Za-z]{2,63}$/;
// A Plausible src must be a plain https URL on one line, no spaces or markup.
const PLAUSIBLE_SRC = /^https:\/\/[A-Za-z0-9.-]+(:\d{2,5})?(\/[^\s"<>]*)?$/;

function forJsString(value: string): string {
  // The id shapes above cannot contain quotes or backslashes; the escape
  // keeps a later config edit from turning the snippet into a syntax break.
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

export function AnalyticsTags() {
  if (isPreviewDeployment()) return null;
  const tags = siteConfig.analyticsTags;
  if (!tags) return null;
  const ga4 = typeof tags.ga4 === "string" ? tags.ga4.trim() : "";
  const clarity = typeof tags.clarity === "string" ? tags.clarity.trim() : "";
  const cloudflare =
    typeof tags.cloudflare === "string" ? tags.cloudflare.trim() : "";
  const plausible =
    tags.plausible &&
    typeof tags.plausible.src === "string" &&
    typeof tags.plausible.domain === "string"
      ? { src: tags.plausible.src.trim(), domain: tags.plausible.domain.trim() }
      : null;
  // Google's own gtag snippet, as JSX children.
  const gtagBootstrap =
    "window.dataLayer = window.dataLayer || [];\n" +
    "function gtag(){dataLayer.push(arguments);}\n" +
    "gtag('js', new Date());\n" +
    `gtag('config', '${forJsString(ga4)}');`;
  // Microsoft Clarity's own snippet, as JSX children.
  const clarityBootstrap =
    '(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};' +
    't=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;' +
    'y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);' +
    '})(window, document, "clarity", "script", "' +
    forJsString(clarity) +
    '");';
  return (
    <>
      {GA4_ID.test(ga4) ? (
        <>
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`}
          />
          <script>{gtagBootstrap}</script>
        </>
      ) : null}
      {CLARITY_PROJECT_ID.test(clarity) ? (
        <script>{clarityBootstrap}</script>
      ) : null}
      {CLOUDFLARE_TOKEN.test(cloudflare) ? (
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: cloudflare })}
        />
      ) : null}
      {plausible &&
      PLAUSIBLE_DOMAIN.test(plausible.domain) &&
      PLAUSIBLE_SRC.test(plausible.src) ? (
        <script defer data-domain={plausible.domain} src={plausible.src} />
      ) : null}
    </>
  );
}
