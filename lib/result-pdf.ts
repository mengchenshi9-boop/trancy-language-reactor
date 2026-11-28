// The calculator's conclusion as a one-page PDF, produced entirely in the
// browser (the tool's privacy note stays true: nothing is uploaded). The
// conclusion is drawn on a canvas — the visitor's own system fonts render
// the Chinese — and wrapped in a minimal, hand-written PDF: one page, one
// JPEG XObject, a real %PDF file any viewer opens. No dependency, no font
// download.

export type ResultPdfRow = {
  name: string;
  verdict: string;
  cost: string;
};

export type ResultPdfData = {
  filename: string;
  title: string;
  meta: string;
  summary: string;
  rows: ResultPdfRow[];
  footer: string;
};

const INK = "#101e1c";
const MUTED = "#46605b";
const ACCENT = "#0a5f55";
const SOFT = "#f3f7f5";
const FONT_STACK = "'Noto Sans SC', 'Noto Sans CJK SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

function fontOf(size: number, weight?: string): string {
  return `${weight ? `${weight} ` : ""}${size}px ${FONT_STACK}`;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const ch of Array.from(text)) {
    if (line && ctx.measureText(line + ch).width > maxWidth) {
      lines.push(line);
      line = ch;
    } else {
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function bytesOfBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function downloadResultPdf(data: ResultPdfData): void {
  const scale = 2;
  const width = 720;
  const pad = 48;
  const contentW = width - pad * 2;

  const measure = document.createElement("canvas").getContext("2d");
  if (!measure) return;

  measure.font = fontOf(17, "700");
  const summaryLines = wrapText(measure, data.summary, contentW - 32);
  measure.font = fontOf(13);
  const footerLines = wrapText(measure, data.footer, contentW);

  const titleH = 34;
  const metaH = 24;
  const gap = 18;
  const bandH = summaryLines.length * 29 + 30;
  const rowH = 48;
  const footerH = footerLines.length * 22;
  const height = Math.ceil(pad + titleH + metaH + gap + bandH + gap + 4 + data.rows.length * rowH + gap + footerH + pad);

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.textBaseline = "top";

  let y = pad;
  ctx.fillStyle = INK;
  ctx.font = fontOf(26, "700");
  ctx.fillText(data.title, pad, y);
  y += titleH;
  ctx.fillStyle = MUTED;
  ctx.font = fontOf(13);
  ctx.fillText(data.meta, pad, y);
  y += metaH + gap;

  ctx.fillStyle = SOFT;
  ctx.fillRect(pad, y, contentW, bandH);
  ctx.fillStyle = ACCENT;
  ctx.font = fontOf(17, "700");
  let lineY = y + 15;
  for (const line of summaryLines) {
    ctx.fillText(line, pad + 16, lineY);
    lineY += 29;
  }
  y += bandH + gap + 4;

  for (const row of data.rows) {
    ctx.fillStyle = INK;
    ctx.font = fontOf(16, "700");
    ctx.fillText(row.name, pad, y);
    ctx.font = fontOf(15);
    ctx.fillStyle = MUTED;
    ctx.fillText(row.cost, pad + contentW - ctx.measureText(row.cost).width, y);
    ctx.font = fontOf(14);
    ctx.fillText(row.verdict, pad, y + 24);
    y += rowH;
  }

  y += gap;
  ctx.fillStyle = MUTED;
  ctx.font = fontOf(13);
  for (const line of footerLines) {
    ctx.fillText(line, pad, y);
    y += 22;
  }

  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
  const jpeg = bytesOfBase64(dataUrl.slice(dataUrl.indexOf(",") + 1));
  const pageW = 596;
  const pageH = Math.round((pageW * canvas.height) / canvas.width);
  const content = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im0 Do Q`;

  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [];
  let pos = 0;
  const push = (text: string) => {
    const bytes = encoder.encode(text);
    parts.push(bytes);
    pos += bytes.length;
  };
  const pushBytes = (bytes: Uint8Array) => {
    parts.push(bytes);
    pos += bytes.length;
  };

  const at: number[] = [];
  push("%PDF-1.4\n");
  at[1] = pos;
  push("1 0 obj\n<</Type /Catalog /Pages 2 0 R>>\nendobj\n");
  at[2] = pos;
  push("2 0 obj\n<</Type /Pages /Kids [3 0 R] /Count 1>>\nendobj\n");
  at[3] = pos;
  push(`3 0 obj\n<</Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources <</XObject <</Im0 4 0 R>>>> /Contents 5 0 R>>\nendobj\n`);
  at[4] = pos;
  push(`4 0 obj\n<</Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length}>>\nstream\n`);
  pushBytes(jpeg);
  push("\nendstream\nendobj\n");
  at[5] = pos;
  push(`5 0 obj\n<</Length ${content.length}>>\nstream\n${content}\nendstream\nendobj\n`);

  const xref = pos;
  let table = "xref\n0 6\n0000000000 65535 f \n";
  for (let i = 1; i <= 5; i += 1) table += `${String(at[i]).padStart(10, "0")} 00000 n \n`;
  push(table);
  push(`trailer\n<</Size 6 /Root 1 0 R>>\nstartxref\n${xref}\n%%EOF\n`);

  const blob = new Blob(parts as BlobPart[], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = data.filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
