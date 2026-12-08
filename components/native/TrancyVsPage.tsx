import { PageBody, Closing } from "./PageParts";
import { PageShell } from "./PageShell";
import type { PageProps } from "./PageShell";
import { uiStringsFor } from "../../lib/ui-strings";

// /trancy-vs-language-reactor/ — the two-way comparison. The h1 carries the
// owner's keyword; tables come from content; ends back at the home tool.

export function TrancyVsPage(props: PageProps) {
  const strings = uiStringsFor(props.config.language);
  return (
    <PageShell {...props}>
      <PageBody content={props.content} faqHeading={strings.faqHeading} />
      <Closing href="/#calculator" label={strings.toolClose} text={strings.toolCloseBody} />
    </PageShell>
  );
}
