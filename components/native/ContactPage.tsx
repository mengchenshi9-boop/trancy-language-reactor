import { PageBody } from "./PageParts";
import { ContactForm } from "./ContactForm";
import { PageShell } from "./PageShell";
import type { PageProps } from "./PageShell";
import { uiStringsFor } from "../../lib/ui-strings";

// /contact/ — corrections and questions. The form is the page's first
// object, right under the hero.

export function ContactPage(props: PageProps) {
  const strings = uiStringsFor(props.config.language);
  return (
    <PageShell {...props}>
      <PageBody content={props.content} faqHeading={strings.faqHeading} before={(section) =>
        section.id === "what-to-write" ? <ContactForm strings={strings.contact} /> : null
      } />
    </PageShell>
  );
}
