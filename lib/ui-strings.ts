// The site's visitor-facing words, keyed — page code never writes a literal
// a visitor reads. Pages pass uiStringsFor(config.language) into client
// components as props; a client component never imports lib/site-config.

/** The 额度换算器 (quota-calculator) surface on the home page. */
export type ToolStrings = {
  videosLabel: string;
  minutesLabel: string;
  pdfLabel: string;
  videosPlaceholder: string;
  minutesPlaceholder: string;
  pdfPlaceholder: string;
  videosError: string;
  minutesError: string;
  pdfError: string;
  numberError: string;
  readyLabel: string;
  notReadyLabel: string;
  idleHint: string;
  resetLabel: string;
  exportLabel: string;
  pdfTitle: string;
  pdfMeta: string;
  pdfFooter: string;
  resultLabel: string;
  privacyNote: string;
  summaryTemplate: string;
  summaryNoPick: string;
  subtitlesInputNote: string;
  transVsSubtitles: string;
  resultSource: string;
  yearlyNote: string;
  freeOk: string;
  proOk: string;
  ultraOk: string;
  overUltra: string;
  trancyFreeBlocked: string;
  trancyPdfShort: string;
  unknownPrice: string;
  flatCover: string;
  linglassPlan: string;
  immersivePlan: string;
  costFree: string;
  usdPerMonth: string;
  usdPerYear: string;
  calcHeading: string;
  calcVideosStep: string;
  calcMinutesStep: string;
  calcPdfStep: string;
  rowsEndLabel: string;
};

/** The contact form on /contact/. */
export type ContactStrings = {
  formHeading: string;
  formLabel: string;
  emailLabel: string;
  emailPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  send: string;
  sending: string;
  sentOk: string;
  sentError: string;
  invalidEmail: string;
  emptyMessage: string;
};

export type SiteStrings = {
  skip: string;
  navLabel: string;
  menuLabel: string;
  footerNavLabel: string;
  brandName: string;
  brandShort: string;
  brandAlt: string;
  /** 常见问题的栏目标题：给内容文件里不带 faq 分节的页面用。 */
  faqHeading: string;
  /** 页尾回到首页工具的链接文字。 */
  toolClose: string;
  toolCloseBody: string;
  tool: ToolStrings;
  contact: ContactStrings;
};

const zh: SiteStrings = {
  skip: "跳到主要内容",
  navLabel: "站内导航",
  menuLabel: "菜单",
  footerNavLabel: "页脚导航",
  brandName: "双语字幕 流媒体学习扩展选型 Trancy Language Reactor",
  brandShort: "双语字幕选型",
  brandAlt: "站标",
  faqHeading: "常见问题",
  toolClose: "回首页，用额度换算器算一算我的成本",
  toolCloseBody: "选好扩展之后，回到首页的额度换算器，按你自己的用量算一算每月成本。",
  tool: {
    videosLabel: "每周要看几条无字幕视频",
    minutesLabel: "每条视频大约多少分钟",
    pdfLabel: "每月要翻译多少页 PDF",
    videosPlaceholder: "3",
    minutesPlaceholder: "20",
    pdfPlaceholder: "0",
    videosError: "请填每周要看几条无字幕视频",
    minutesError: "请填每条视频大约多少分钟",
    pdfError: "请填每月要翻译多少页 PDF",
    numberError: "请填 0 以上的数字",
    readyLabel: "算一算，对比我的额度",
    notReadyLabel: "填好三个数字再算",
    idleHint: "填好每周视频条数、每条时长和每月 PDF 页数，点「算一算」，各家免费额度折成你的每月成本，当场看到先撞墙的是哪一款。",
    resetLabel: "清空重算",
    exportLabel: "下载结论（PDF）",
    pdfTitle: "字幕额度对比结论",
    pdfMeta: "核验日期 2026-12-24 · 独立参考，本站不收费",
    pdfFooter: "双语字幕扩展选型 · 三个用量数字只在浏览器里参与计算，未上传、未保存 · Read Frog 价格以官网价格页 readfrog.app/en/pricing 为准，其余各档以各自官网当页为准",
    resultLabel: "换算结果",
    privacyNote: "三个数字只在这个浏览器里参与计算，不上传、不保存，刷新即清空。",
    // Fixed format: 「你每月约 {minutes} 分钟字幕时长（{videos} 条视频、{pdf} 页 PDF）。在已核实可覆盖的档位里，月付最省的是 {name}（{price}）；其他家转写额度未核实，以官网为准。」
    summaryTemplate: "你每月约 {minutes} 分钟字幕时长（{videos} 条视频、{pdf} 页 PDF）。在已核实可覆盖的档位里，月付最省的是 {name}（{price}）；其他家转写额度未核实，以官网为准。",
    summaryNoPick: "你每月约 {minutes} 分钟字幕时长（{videos} 条视频、{pdf} 页 PDF）。已核实额度的档位都不够覆盖，最省方案需查各官网，本站不承诺覆盖。",
    subtitlesInputNote: "只对无字幕视频计算：已有字幕的视频无需填入转写分钟",
    transVsSubtitles: "这里的分钟是无字幕视频的 AI 语音转写额度，与已有字幕翻译不是同一种额度",
    resultSource: "价格来源：Read Frog 官网价格页 readfrog.app/en/pricing，2026-12-24 核验，美元新订阅价；月付价 Pro 7 美元/月、Ultra 18 美元/月；年付总价 Pro 49 美元/年、Ultra 129 美元/年",
    yearlyNote: "（年付 {n} 美元）",
    freeOk: "免费档够用",
    proOk: "Pro 档够用（每月 300 分钟转写内）",
    ultraOk: "Ultra 档够用（每月 1000 分钟转写内）",
    overUltra: "超出 Ultra",
    trancyFreeBlocked: "免费档不含 AI 转写",
    trancyPdfShort: "免费档 PDF 额度不够",
    unknownPrice: "以官网为准",
    flatCover: "按订阅不分档",
    linglassPlan: "Premium 档",
    immersivePlan: "Pro 档（按年计费）",
    costFree: "0 美元",
    usdPerMonth: "{n} 美元/月",
    usdPerYear: "{n} 美元/年",
    calcHeading: "这三个数怎么算出来的",
    calcVideosStep: "每月视频条数：每周 {v} 条 × 52 周 ÷ 12 ≈ {n} 条",
    calcMinutesStep: "每月字幕分钟数：每周 {v} 条 × 每条 {m} 分钟 × 52 周 ÷ 12 ≈ {n} 分钟",
    calcPdfStep: "PDF 页数按月填写，不换算，直接进对比",
    rowsEndLabel: "表格到此为止 · 共 {n} 行结论",
  },
  contact: {
    formHeading: "寄给站长",
    formLabel: "联系表单",
    emailLabel: "你的邮箱",
    emailPlaceholder: "name@example.com",
    messageLabel: "想说的话",
    messagePlaceholder: "主题＋你看到的官方页面链接＋看到的日期",
    send: "寄出这封信",
    sending: "正在寄出……",
    sentOk: "已经收到并存下你的来信，站长会按页面说明尽快处理。",
    sentError: "这封信没有寄出去，请稍后再试一次。",
    invalidEmail: "邮箱格式看起来不完整，请检查后再寄。",
    emptyMessage: "正文还空着，写几句再寄。",
  },
};

const strings: Record<string, SiteStrings> = { zh };

export function uiStringsFor(language: string | undefined | null): SiteStrings {
  const base = (language ?? "zh").trim().toLowerCase().split("-")[0];
  return strings[base] ?? zh;
}
