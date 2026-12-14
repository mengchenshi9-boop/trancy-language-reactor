// The site's own system stylesheet, written on top of the frozen recipe
// (recipe-styles.ts): layout, chrome, tool, tables, cards, forms, states.
// Rendered once per page by SiteChrome; no fetching, executing or covering.

export const systemStyles: string = `
/* ---------- shell ---------- */
.ss-shell{min-height:100vh;display:flex;flex-direction:column}
.ss-main{flex:1}
.ss-container{max-width:1120px;margin:0 auto;padding:0 24px}
.ss-section{padding:56px 0}
/* One top rhythm for every section (QA ver_a9034d42: sections opened with
     40/57/90px); a table block that opens a section adds its own 28px gap on
     top of this padding — kill that first-child gap. */
  .ss-section > .ss-secgap:first-child{margin-top:0}
.ss-h1{font-size:40px;margin:0 0 14px}
.ss-h2{font-size:26px;margin:0 0 12px}
.ss-h3{font-size:18px;margin:0 0 6px}
.ss-lede{font-size:18px;color:var(--ink-soft);max-width:min(880px,var(--ss-measure,75ch));margin:0 0 20px;text-wrap:balance}
.ss-body{max-width:75ch;margin:0 0 12px}
/* frame.css lays .ss-body out as a grid with a group gap, so an Inline body
   that carries a markdown link splits into one row per text run and its lines
   drift apart (post-launch ver_fc4bbeb6-ca1: 2 blocks at 3.3× line height).
   A body paragraph is one paragraph: normal flow, whatever its inline markup.
   The extra element keeps this ahead of the platform sheet's .ss-body rule. */
p.ss-body{display:block}
.ss-small{font-size:13px;color:var(--ink-soft)}
.ss-secgap{margin-top:28px}
/* One reading measure, centred in the container when nothing sits beside it */
.ss-measure{max-width:75ch;margin-left:auto;margin-right:auto}
.ss-section .ss-small.ss-secgap{max-width:75ch;margin-left:auto;margin-right:auto}

/* ---------- skip link ---------- */
.skip-link{position:fixed;left:16px;top:0;transform:translateY(-120%);z-index:60;background:var(--accent);color:#fff;padding:10px 18px;border-radius:10px;transition:transform .15s}
.skip-link:focus{transform:translateY(12px)}

/* ---------- header ---------- */
.ss-header{background:var(--surface);border-bottom:1px solid var(--line)}
.ss-header-row{display:flex;align-items:center;gap:20px;min-height:64px}
.ss-brand{display:flex;align-items:center;gap:10px;color:var(--text);text-decoration:none;font-weight:700;font-size:16px;min-height:44px}
.ss-mark{width:26px;height:26px;background:var(--text);border-radius:6px;display:inline-flex;flex-direction:column;justify-content:center;gap:4px;padding:0 5px}
.ss-mark i{display:block;height:4px;border-radius:2px}
.ss-mark .o{background:#fff}
.ss-mark .t{background:var(--secondary)}
.ss-nav{display:flex;align-items:center;gap:4px;margin-left:auto}
.ss-nav a{color:var(--text);text-decoration:none;font-size:14px;padding:10px 9px;border-radius:8px;white-space:nowrap}
.ss-nav a:hover{background:#F1F4F2}
.ss-nav a[aria-current="page"]{color:var(--accent);font-weight:700}
.ss-menu-btn{display:none;margin-left:auto;min-height:44px;background:var(--surface);border:1.5px solid var(--edge);padding:8px 16px;font-size:15px;color:var(--text)}
.ss-menu-btn:hover{border-color:#3F4F55}
.ss-mobile-nav{display:none;background:var(--surface);border-bottom:1px solid var(--line)}
.ss-mobile-nav.open{display:block}
.ss-mobile-nav a{display:block;padding:12px 24px;color:var(--text);text-decoration:none;font-size:16px}
.ss-mobile-nav a[aria-current="page"]{color:var(--accent);font-weight:700}
@media (max-width:760px){
  .ss-nav{display:none}
  .ss-menu-btn{display:inline-flex;align-items:center;gap:8px}
  .ss-h1{font-size:26px}
  .ss-section{padding:40px 0}
}

/* ---------- buttons ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:12px 26px;border-radius:var(--radius-control);font-size:16px;text-decoration:none;border:1.5px solid transparent;cursor:pointer}
.btn-primary{background:var(--accent);color:#fff;border:none}
.btn-primary:hover{background:#8C1220}
.btn-primary:active{background:#770F1B}
.btn-primary.is-notready{background:#C87B82;cursor:not-allowed}
.btn-secondary{background:var(--surface);color:var(--text);border:1.5px solid var(--edge)}
.btn-secondary:hover{border-color:#3F4F55;background:#F5F7F6}
.quiet{background:none;border:none;color:var(--accent);text-decoration:underline;text-underline-offset:3px;font-size:14px;padding:6px 8px;min-height:32px;cursor:pointer}

/* ---------- tool (额度换算器) ---------- */
.quota-calculator{background:var(--surface);border-radius:var(--radius-card);padding:24px;border:1px solid var(--line)}
.tool-fields{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:18px}
.field label{display:block;font-size:14px;font-weight:700;margin-bottom:6px}
.field input{width:100%;font-size:16px;padding:10px 12px}
.field input:hover{border-color:#3F4F55}
.field input:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.field input.is-invalid{border-color:#A31621;background:#FDF3F3}
.tool-actions{display:flex;gap:12px;flex-wrap:wrap}
.tool-actions .btn-primary{min-width:220px}
.tool-result{margin-top:20px}
.tool-result[data-empty="1"]{margin-top:0}
  .tool-idle{border:1.5px dashed var(--edge);border-radius:var(--radius-control);padding:18px 22px;color:var(--ink-soft,#5F7076);font-size:15px;margin:0}
.alert{background:#FDF3F3;border:1px solid #A31621;color:#7A1018;border-radius:10px;padding:12px 16px;font-size:15px}
.summary{font-size:17px;font-weight:700;margin:0 0 14px}
.calc-steps{background:#F5F7F6;border-radius:10px;padding:14px 18px;margin-bottom:16px;font-size:14px;color:var(--ink-soft)}
.calc-steps ul{margin:0;padding-left:20px}
.cue{border-bottom:1px solid var(--line);padding:12px 0}
.cue:last-of-type{border-bottom:none}
.cue-head{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;font-size:15px}
.cue-name{font-weight:700}
.cue-verdict{color:var(--ink-soft)}
.cue-cost{margin-left:auto;font-weight:700;font-variant-numeric:tabular-nums}
.cue-track{height:8px;background:#E7ECE9;border-radius:4px;margin-top:8px;overflow:hidden}
.cue-fill{display:block;height:100%;background:var(--accent);border-radius:4px;width:0;transition:width .42s ease}
.cue.is-over .cue-fill{background:var(--text)}
.cue.is-over .cue-verdict{color:#A31621;font-weight:700}
.result-end{font-size:13px;color:var(--ink-soft);margin:14px 0 0;padding-top:10px}
.tool-note{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}
.tool-note .note{font-size:13px;color:var(--ink-soft)}
@media (max-width:760px){
  .tool-fields{grid-template-columns:1fr}
  .tool-actions .btn-primary{min-width:100%}
}

/* ---------- hero ---------- */
.ss-hero{padding:40px 0 40px}
.ss-hero .ss-lede{margin-bottom:0}
.ss-hero-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:20px}
.ss-hero .quota-calculator{scroll-margin-top:80px}
  @media (min-width:761px){
    /* The tool is the page's subject: it grows into the first screen's room
       under the one-line h1 (QA ver_a9034d42: 18% of 1440x900, aim ≥35%;
       post-launch ver_b1d5ef14-2e9: 999x436 = 34% because 100svh - 29rem left
       it 436px tall). It now fills the first screen below the h1: up to
       100svh - 12rem (708px at 900), so at y185 its bottom lands inside the
       fold and the lede, CTAs and sections stay below it. Its idle state keeps
       a visible hint, never empty space. */
    .ss-hero .quota-calculator{min-block-size:min(46rem,calc(100svh - 12rem));display:flex;flex-direction:column}
    .ss-hero .quota-calculator form{flex:none}
    .ss-hero .tool-result{flex:1}
    .ss-hero .tool-idle{flex:1;display:flex;align-items:center;justify-content:center;text-align:center}
  }
@media (max-width:760px){
  /* phone: h1, then the tool, then the lede and CTAs — the tool on the first screen */
  .ss-hero{display:flex;flex-direction:column}
  .ss-hero > .ss-h1{order:1}
  .ss-hero > .ss-tool-anchor{order:2}
  .ss-hero > .ss-lede{order:3;margin-bottom:0}
  .ss-hero > .ss-hero-ctas{order:4;margin-top:0}
}

/* ---------- tables ---------- */
.ss-tablewrap{overflow-x:auto;border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface);margin-left:-15px;margin-right:-15px}
.ss-table{width:100%;border-collapse:collapse;font-size:14px}
.ss-table caption{padding:14px 16px 4px;text-align:left;font-size:13px;color:var(--ink-soft)}
.ss-table th{background:#F5F7F6;text-align:left;font-size:13px;padding:10px 14px;border-bottom:1px solid var(--line);white-space:nowrap}
.ss-table td{padding:10px 14px;border-bottom:1px solid var(--line);vertical-align:top}
.ss-table tr:last-child td{border-bottom:none}
.ss-table time{font-variant-numeric:tabular-nums;white-space:nowrap}
.chip{display:inline-block;font-size:12px;border-radius:999px;padding:2px 10px;white-space:nowrap}
.chip-working{background:#E4F0E6;color:#1E5B2A}
.chip-unconfirmed{background:#FBF3D8;color:#6B5407}
.chip-expired{background:#F6E4E4;color:#7A1018}
.chip-pending{background:#E9EEF2;color:#31485C}

/* ---------- cards ---------- */
.ss-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-top:20px}
.ss-card{background:var(--surface);border-radius:var(--radius-card);padding:20px}
.ss-card .ss-h3{margin-bottom:4px}
.ss-card p{font-size:14px;color:var(--ink-soft);margin:0}
.ss-card .ss-small{margin-top:10px;display:block}

/* ---------- items / steps ---------- */
.ss-items{margin-top:16px}
.ss-items .ss-h3{margin-top:16px}
.ss-steps{counter-reset:step;margin:16px 0 0;padding:0;list-style:none}
.ss-steps li{counter-increment:step;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-card);padding:14px 16px 12px 54px;position:relative;margin-top:10px}
.ss-steps li::before{content:counter(step);position:absolute;left:14px;top:16px;width:28px;height:28px;border-radius:999px;background:#F5F7F6;border:1.5px solid var(--edge);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700}
.ss-steps li strong{display:block;font-size:16px;margin-bottom:4px}
.ss-steps li .ss-body{margin-bottom:0}

/* ---------- filter tools (档案库 / 推荐) ---------- */
.filter-chips{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}
.filter-chips button{background:var(--surface);border:1.5px solid var(--edge);border-radius:999px;padding:8px 18px;font-size:14px;min-height:40px;color:var(--text);cursor:pointer}
.filter-chips button:hover{border-color:#3F4F55;background:#F5F7F6}
.filter-chips button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
.kuozhan-card{background:var(--surface);border-radius:var(--radius-card);padding:20px}
.kuozhan-card h3{font-size:18px;margin:0 0 8px}
.kuozhan-card dl{margin:0;font-size:14px}
.kuozhan-card dt{color:var(--ink-soft);font-size:13px}
.kuozhan-card dd{margin:0 0 8px}
.kuozhan-card .ss-small{margin-top:8px}
.kuozhan-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:16px;margin-top:16px}
.filter-empty{background:var(--surface);border-radius:var(--radius-card);padding:24px;color:var(--ink-soft);margin-top:16px}

/* ---------- FAQ ---------- */
.ss-faq{max-width:75ch;margin-left:auto;margin-right:auto}
.ss-faq details{background:var(--surface);border-radius:var(--radius-control);padding:0 18px;margin-top:10px}
.ss-faq summary{cursor:pointer;font-weight:700;padding:14px 0;font-size:16px;min-height:44px;display:flex;align-items:center}
.ss-faq details[open] summary{color:var(--accent)}
.ss-faq details p{margin:0 0 16px;font-size:15px}

/* ---------- contact form ---------- */
.contact-form{background:var(--surface);border-radius:var(--radius-card);padding:24px;max-width:620px}
.contact-form label{display:block;font-weight:700;font-size:14px;margin:14px 0 6px}
.contact-form input,.contact-form textarea{width:100%;font-size:16px;padding:10px 12px;font-family:inherit}
.contact-form textarea{min-height:140px;resize:vertical}
.contact-form .ss-formstatus{margin-top:14px;font-size:15px}
.contact-form .ss-formstatus[data-state="ok"]{color:#1E5B2A}
.contact-form .ss-formstatus[data-state="error"]{color:#7A1018}

/* ---------- page edge band + tool anchor ---------- */
.ss-tool-anchor{scroll-margin-top:90px}
/* The signature: a fixed edge column drawn as the subtitle-bar motif —
   an ink strip carrying two caption lines, like the tool's own subject. */
.ss-edgeband{position:fixed;top:0;right:0;width:96px;height:100vh;background:var(--text);display:flex;flex-direction:column;justify-content:center;gap:14px;padding:0 16px;z-index:0}
.ss-edgeband i{display:block;height:10px;border-radius:5px}
.ss-edgeband .o{background:#fff;opacity:.92;width:100%}
.ss-edgeband .t{background:var(--secondary);width:72%}
@media(min-width:1100px){.ss-page{padding-right:96px}}
@media(max-width:1099px){.ss-edgeband{display:none}}

/* ---------- closing ---------- */
.ss-closing{background:var(--surface);border-radius:var(--radius-card);padding:28px;display:flex;gap:20px;align-items:center;justify-content:space-between;flex-wrap:wrap}

/* ---------- footer ---------- */
.ss-footer{background:var(--text);color:#fff;margin-top:40px}
.ss-footer a{color:#fff;text-decoration:none}
.ss-footer a:hover{text-decoration:underline}
.ss-footer-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:28px;padding:44px 0 24px}
.ss-footer h3{color:var(--secondary);font-size:14px;margin:0 0 10px}
.ss-footer ul{list-style:none;margin:0;padding:0}
.ss-footer li{margin:6px 0;font-size:14px}
.ss-footer-brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:16px;color:#fff;margin-bottom:10px}
.ss-footer-small{border-top:1px solid rgba(255,255,255,.18);padding:16px 0 28px;font-size:13px;color:rgba(255,255,255,.75)}
`;
