import type { ReactNode } from "react";

// The approved copy carries markdown-style links ("[Trancy 定价页](https://…)",
// "详见[隐私政策](/privacy/)"). Render them as real anchors: the outbound ones
// are the page's visible citations, the internal ones its way back.
const MARKDOWN_LINK = /\[([^\]]{1,120})\]\(([^)\s]{1,400})\)/g;

export function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = new RegExp(MARKDOWN_LINK.source, "g");
  let index = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > index) nodes.push(text.slice(index, match.index));
    const [, label, href] = match;
    const external = /^https?:\/\//i.test(href);
    nodes.push(
      external ? (
        <a key={`${match.index}-${href}`} href={href} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      ) : (
        <a key={`${match.index}-${href}`} href={href}>
          {label}
        </a>
      ),
    );
    index = match.index + match[0].length;
  }
  if (index < text.length) nodes.push(text.slice(index));
  return nodes;
}
