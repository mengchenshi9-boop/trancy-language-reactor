import { PageBody, Closing } from "./PageParts";
import { PageShell } from "./PageShell";
import type { PageProps } from "./PageShell";
import { uiStringsFor } from "../../lib/ui-strings";

// /trancy-mianfei-edu/ — the Trancy free-tier guide. The tool lives on the
// home page; this page links to it by name and ends on that link.

export function TrancyMianfeiEduPage(props: PageProps) {
  const strings = uiStringsFor(props.config.language);
  return (
    <PageShell {...props}>
      <PageBody content={props.content} faqHeading={strings.faqHeading} />
      <Closing href="/#calculator" label={strings.toolClose} />
    </PageShell>
  );
}
