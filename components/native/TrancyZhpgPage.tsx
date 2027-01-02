import { PageBody, Closing } from "./PageParts";
import { PageShell } from "./PageShell";
import type { PageProps } from "./PageShell";
import { uiStringsFor } from "../../lib/ui-strings";

// /kuozhan/trancy/ — the "is Trancy worth installing" verdict page. All copy
// and inline links come from content/trancy-zhpg.json; the body ends back at
// the home calculator.

export function TrancyZhpgPage(props: PageProps) {
  const strings = uiStringsFor(props.config.language);
  return (
    <PageShell {...props}>
      <PageBody content={props.content} faqHeading={strings.faqHeading} />
      <Closing href="/#calculator" label={strings.toolClose} text={strings.toolCloseBody} />
    </PageShell>
  );
}
