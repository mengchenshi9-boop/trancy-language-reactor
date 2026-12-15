import { PageBody, Closing } from "./PageParts";
import { PageShell } from "./PageShell";
import type { PageProps } from "./PageShell";
import { uiStringsFor } from "../../lib/ui-strings";

// /kuozhan/intersub/ — the InterSub entity page: what its free tier really
// is, its quotas, its verified shortcomings and who it suits.

export function InterSubPage(props: PageProps) {
  const strings = uiStringsFor(props.config.language);
  return (
    <PageShell {...props}>
      <PageBody content={props.content} faqHeading={strings.faqHeading} />
      <Closing href="/#calculator" label={strings.toolClose} />
    </PageShell>
  );
}
