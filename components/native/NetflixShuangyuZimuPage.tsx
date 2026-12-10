import { PageBody, Closing } from "./PageParts";
import { PageShell } from "./PageShell";
import type { PageProps } from "./PageShell";
import { uiStringsFor } from "../../lib/ui-strings";

// /netflix-shuangyu-zimu/ — the Netflix guide. Install steps, the Netflix
// support matrix and phone-side limits from content; ends back at the home tool.

export function NetflixShuangyuZimuPage(props: PageProps) {
  const strings = uiStringsFor(props.config.language);
  return (
    <PageShell {...props}>
      <PageBody content={props.content} faqHeading={strings.faqHeading} />
      <Closing href="/#calculator" label={strings.toolClose} text={strings.toolCloseBody} />
    </PageShell>
  );
}
