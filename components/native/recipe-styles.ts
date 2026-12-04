// The site's own stylesheet. The design stage drew the recipe (tokens,
// stage, tool card, cue tracks, comparison table, footer); the engineer's
// chrome, section layouts, document pages and contact form extend it below.
// PageRenderer links or inlines exactly these bytes into every page's head,
// so this file is the single source of the site's look — app/globals.css is
// not injected into the document.
export const recipeStyles: string = `
:root{--background:#E9EFEC;--surface:#FFFFFF;--text:#101E1C;--accent:#0A5F55;--secondary:#46605B;--on-accent:#FFFFFF;--on-accent-soft:#CDE3DD;--field-edge:#7E958F;--tone-step:#F3F7F5;--track:#D6E4E0;--radius-lg:20px;--radius-md:12px;--space-2:12px;--space-3:18px;--space-4:28px;--space-5:44px;--space-6:68px;--space-7:96px;--container:1200px;--font-body:'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;--font-head:'Noto Serif SC','Noto Sans SC','Songti SC',serif}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:var(--background);color:var(--text);font-family:var(--font-body);font-size:17px;line-height:1.85;font-variant-numeric:tabular-nums}
.wrap{max-width:var(--container);margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}
h1,h2,h3{font-family:var(--font-head);font-weight:700;line-height:1.28;letter-spacing:0;text-wrap:balance;margin:0}
.h1-seg{white-space:nowrap}
h1{font-size:clamp(32px,4.1vw,54px)}
h2{font-size:clamp(24px,2.4vw,32px)}
h3{font-size:19px}
p{text-wrap:pretty;margin:0 0 var(--space-3);max-width:730px}
a{color:var(--accent);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1.5px}
a:hover{color:#063C36}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px}
.site-header{padding:12px 0}
.site-header .wrap{display:flex;align-items:center;gap:28px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:10px;font-family:var(--font-head);font-weight:700;font-size:18px;color:var(--text);text-decoration:none}
.brand svg{width:28px;height:28px;display:block}
.brand-logo{width:28px;height:28px;display:block}
.nav{margin-left:auto;display:flex;gap:26px;flex-wrap:wrap}
.nav a{font-size:15px;color:var(--secondary);text-decoration:none;padding:11px 2px;min-height:44px;display:inline-flex;align-items:center}
.nav a:hover{color:var(--text);text-decoration:underline;text-underline-offset:4px}
.nav a[aria-current='page']{color:var(--text);font-weight:700}
.stage{background:var(--accent);color:var(--on-accent);padding:56px 0 0}
.stage .wrap{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:var(--space-5);align-items:start}
.stage h1{color:var(--on-accent)}
.cue-sub{display:block;font-family:var(--font-body);font-weight:500;font-size:clamp(17px,1.7vw,22px);color:var(--on-accent-soft);margin-top:10px}
.lede{font-size:18px;line-height:1.8;color:var(--on-accent-soft);max-width:34em;margin:18px 0 0}
.stage .media img{width:100%;height:100%;min-height:420px;object-fit:cover;display:block}
.tool-card{background:var(--surface);color:var(--text);border-radius:var(--radius-lg);padding:24px;margin-top:28px}
.tool-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-3)}
.field{display:flex;flex-direction:column;gap:6px;min-width:0}
.field label{font-size:14px;font-weight:500;color:var(--secondary)}
.field input,.field select,.field textarea{width:100%;font:inherit;font-size:17px;color:var(--text);background:var(--surface);border:1.5px solid var(--field-edge);border-radius:var(--radius-md);padding:0 14px;height:48px}
.field textarea{height:auto;min-height:132px;padding:12px 14px;line-height:1.7;resize:vertical}
.field input:hover,.field select:hover,.field textarea:hover{border:2px solid var(--secondary);padding:0 13.5px}
.field input:focus-visible,.field select:focus-visible,.field textarea:focus-visible{outline:2px solid var(--accent);outline-offset:1px;border-color:var(--accent);border-width:1.5px}
.field input:disabled,.field select:disabled,.field textarea:disabled{background:var(--tone-step);color:var(--secondary);border-color:#B4C4BF;cursor:not-allowed}
.field input.is-invalid{border-color:#A03131;outline:2px solid #A03131;outline-offset:0}
select{appearance:none;padding-right:40px;background-color:var(--surface);background-image:linear-gradient(45deg,transparent 50%,#46605B 50%),linear-gradient(135deg,#46605B 50%,transparent 50%);background-position:calc(100% - 21px) center,calc(100% - 14px) center;background-size:6px 6px,6px 6px;background-repeat:no-repeat}
select:hover{background-image:linear-gradient(45deg,transparent 50%,#101E1C 50%),linear-gradient(135deg,#101E1C 50%,transparent 50%)}
input[type=range]{width:100%;height:44px;appearance:none;background:transparent;accent-color:var(--accent)}
input[type=range]::-webkit-slider-runnable-track{height:8px;border-radius:4px;background:var(--track);border:1px solid var(--field-edge)}
input[type=range]::-webkit-slider-thumb{appearance:none;width:24px;height:24px;margin-top:-9px;border-radius:50%;background:var(--accent);border:2px solid var(--surface)}
input[type=range]:hover::-webkit-slider-thumb{width:26px;height:26px;margin-top:-10px;background:#084E46}
input[type=range]:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.dropzone{display:flex;align-items:center;gap:14px;padding:18px;background:var(--tone-step);border:2px dashed var(--field-edge);border-radius:var(--radius-md);min-height:72px}
.dropzone:hover{border-color:var(--secondary);background:#EDF3F0}
.dropzone.is-drag{border-style:solid;border-color:var(--accent);background:#E1EDE9}
.tool-actions{display:flex;gap:12px;margin-top:var(--space-3)}
.btn-primary{width:100%}
.btn{min-height:48px;padding:0 26px;border-radius:var(--radius-md);font:inherit;font-size:16px;font-weight:700;border:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
.btn-primary{background:var(--accent);color:#FFFFFF}
.btn-primary:hover{background:#064A42;outline:2px solid #063C36;outline-offset:3px}
.btn-primary:active{background:#043530}
.btn-primary.is-notready{background:#537570;color:#FFFFFF;cursor:not-allowed}
.btn-primary.is-notready:hover{background:#537570}
.btn-secondary{background:transparent;color:var(--accent);border:2px solid var(--accent)}
.btn-secondary:hover{background:#DCEAE5}
.btn-secondary:active{background:#C9DED8}
.btn-secondary:disabled{color:#7E958F;border-color:#B4C4BF;cursor:not-allowed}
.btn:focus-visible{outline:2px solid var(--text);outline-offset:3px}
.stage .btn:focus-visible{outline-color:#FFFFFF}
.tool-result{margin-top:var(--space-4);padding-bottom:var(--space-6)}
.summary{font-size:16px;line-height:1.7;margin:0 0 var(--space-3);padding-bottom:var(--space-3);border-bottom:1px solid var(--track)}
.cue{background:var(--tone-step);border-radius:var(--radius-md);padding:12px 16px;margin-bottom:10px}
.cue-head{display:flex;justify-content:space-between;gap:var(--space-3);flex-wrap:wrap;align-items:baseline}
.cue-name{font-weight:700;font-size:16px}
.cue-cost{font-size:15px;color:var(--secondary)}
.cue-track{height:8px;border-radius:4px;background:var(--track);margin-top:10px;overflow:hidden}
.cue-fill{height:100%;background:var(--accent);border-radius:4px;transition:width .42s cubic-bezier(.22,.61,.36,1)}
.cue.is-over .cue-fill{background:repeating-linear-gradient(135deg,var(--accent) 0 6px,#7FA9A1 6px 12px)}
.alert{border-radius:var(--radius-md);padding:12px 16px;font-size:15px;background:#FBE9E7;color:#7A2118}
.cmp{width:100%;border-collapse:collapse;font-size:15px;margin-top:var(--space-3)}
.cmp caption{text-align:left;font-size:14px;color:var(--secondary);padding-bottom:10px}
.cmp th{text-align:left;font-size:14px;font-weight:700;color:var(--text);padding:0 16px 12px 0;vertical-align:bottom}
.cmp td{padding:18px 16px 18px 0;vertical-align:top;line-height:1.7}
.cmp tr+tr td{border-top:1px solid var(--track)}
.cmp .src{display:block;font-size:13px;color:var(--secondary);margin-top:6px}
figure.media{margin:0}
figure.media img{width:100%;display:block;object-fit:cover}
figure.media figcaption{font-size:13px;line-height:1.6;color:var(--secondary);margin-top:10px;max-width:34em}
.steps{list-style:none;padding:0;margin:0}
.steps li{margin-bottom:24px}
.steps .n{font-weight:700;margin-right:8px}
.site-footer{background:var(--tone-step);padding:var(--space-6) 0 var(--space-5);margin-top:var(--space-7)}
.site-footer .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--space-4)}
.site-footer a{font-size:15px;color:var(--secondary);text-decoration:none;display:inline-block;padding:6px 0;min-height:32px}
.site-footer a:hover{color:var(--text);text-decoration:underline}
.smallprint{font-size:13px;line-height:1.7;color:var(--secondary);max-width:60em;margin-top:var(--space-5)}
@media (max-width:900px){
.stage .wrap{grid-template-columns:minmax(0,1fr)}
.stage .media{display:none}
.tool-fields{grid-template-columns:minmax(0,1fr)}
.stage{padding-top:40px}
.stage .lede{margin-top:14px}
body{font-size:16px}
}
@media (max-width:600px){
.site-header .wrap{gap:0 16px}
.brand{flex:1 1 auto;min-width:0}
.brand span{font-size:13px;line-height:1.45}
.nav{gap:14px}
.nav a{font-size:14px;padding:12px 0}
}
@media (prefers-reduced-motion:reduce){
*{animation-duration:.001ms!important;transition-duration:.001ms!important}
.cue-fill{transition:none}
}

/* Mobile navigation: six header links (one a long Latin label) cannot fit one row on a phone or small tablet, so below 860px the row keeps brand + toggle only and the links drop into a panel behind the menu button. Desktop and the existing breakpoints are unchanged. */
.nav-toggle{display:none;appearance:none;background:transparent;border:1px solid currentColor;color:inherit;font:inherit;font-size:15px;padding:10px 18px;border-radius:8px;min-height:44px;cursor:pointer;margin-left:auto}
@media (max-width:860px){
.nav-toggle{display:inline-flex;align-items:center}
.site-header .nav{display:none;margin-left:0;flex-basis:100%;flex-direction:column;gap:0;padding:4px 0 2px;border-top:1px solid rgba(10,60,52,.15)}
.site-header.menu-open .nav{display:flex}
.site-header .nav a{padding:12px 0}
}

/* ---- chrome: skip link, footer composition ---- */
.skip-link{position:absolute;left:0;top:-52px;z-index:60;background:var(--surface);color:var(--text);padding:12px 18px;font-size:15px;text-decoration:none;border-radius:0 0 var(--radius-md) 0}
.skip-link:focus-visible{top:0}
.footer-top{display:flex;justify-content:space-between;align-items:flex-start;gap:var(--space-6);flex-wrap:wrap}
.footer-brand{display:flex;align-items:center;gap:10px;font-family:var(--font-head);font-weight:700;font-size:18px;color:var(--text)}
.footer-brand svg{width:28px;height:28px;display:block}
.footer-groups{display:flex;gap:var(--space-6);flex-wrap:wrap}
.footer-group{min-width:140px}
.footer-group h3{font-family:var(--font-body);font-size:14px;font-weight:700;margin:0 0 6px;color:var(--text)}
.footer-group ul{list-style:none;margin:0;padding:0}
.nav a{display:inline-block;padding:10px 2px}
.footer-group a{display:inline-block;padding:9px 0}
.contact-close{margin-top:var(--space-6);max-width:730px}
.contact-close h2{font-size:clamp(20px,2.2vw,26px);margin:0 0 var(--space-3)}
.contact-close p{margin:0}

/* ---- stage: bleed, scrim, entrance motion ---- */
.stage{padding:56px 0;overflow:hidden;position:relative}
.stage .media{margin-right:calc((min(var(--container),100vw) - 100vw)/2 - clamp(16px,4vw,32px) + 20px)}
.stage .media .frame{position:relative;flex:1 1 auto;min-height:480px;display:flex;overflow:hidden}
.stage .media .frame::after{content:"";position:absolute;inset:0;background:rgba(10,95,85,.18)}
.stage .media .frame img{width:100%;height:100%;object-fit:cover;display:block}
.stage .media figcaption{font-size:13px;line-height:1.6;color:var(--on-accent-soft);margin-top:10px;max-width:34em}
.stage .lede{max-width:44em;font-size:17px;line-height:1.7;margin-bottom:20px;text-wrap:balance}
@keyframes rise-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.stage h1{animation:rise-in .48s cubic-bezier(.22,.61,.36,1) both}
.stage .cue-sub{animation:rise-in .48s cubic-bezier(.22,.61,.36,1) .1s both}
.stage .lede{animation:rise-in .48s cubic-bezier(.22,.61,.36,1) .22s both}
@keyframes settle-in{from{transform:scale(1.02)}to{transform:scale(1)}}
.stage .media .frame{animation:settle-in .6s ease-out both;transform-origin:70% 40%}

/* ---- tool card & result: compact enough that inputs, button and the five tracks share one desktop screen ---- */
.stage .tool-card{padding:24px 24px 20px;margin-top:20px}
.field-note{font-size:13px;color:var(--secondary);margin:10px 0 0}
.tool-card .tool-result{margin-top:12px}
.tool-card .summary{font-size:15px;line-height:1.6;margin-bottom:8px;padding-bottom:8px}
.tool-card .cue{padding:6px 12px;margin-bottom:4px}
.tool-card .cue-head{line-height:1.4}
.tool-card .cue-name{font-size:15px}
.cue-verdict{font-size:14px;color:var(--secondary);flex:1 1 auto;margin-right:12px;min-width:0}
.tool-card .cue-cost{font-size:14px}
.tool-card .cue-track{height:6px;margin-top:6px}
.tool-note{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-top:8px}
.tool-card .alert{margin:0}
.quiet{background:none;border:0;padding:0;color:var(--accent);text-decoration:underline;text-underline-offset:3px;cursor:pointer;font:inherit;font-size:14px;min-height:24px}
.quiet:hover{color:#063C36}
.quiet:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px}

/* ---- sections below the stage ---- */
.section{padding-top:var(--space-7)}
.section h2{margin:0 0 var(--space-3)}
.sec-body{max-width:730px}
.items-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-4);margin-top:var(--space-4)}
.items-grid .item{background:var(--tone-step);border-radius:var(--radius-lg);padding:20px 22px}
.items-grid .item h3{font-size:17px;margin:0 0 8px}
.items-grid .item p{margin:0}
.grid-7-5{display:grid;grid-template-columns:minmax(0,8fr) minmax(0,4fr);gap:var(--space-5);align-items:start}
.band-media{margin:var(--space-4) 0 0}
.band-media .frame{height:200px;overflow:hidden}
.band-media img{width:100%;height:100%;object-fit:cover;display:block}
.side-media{margin:0}
.ratio-34{aspect-ratio:3/4}
.ratio-square{aspect-ratio:1/1}
.ratio-34 img,.ratio-square img{width:100%;height:100%;object-fit:cover;display:block}

/* ---- comparison table: provenance under each product, unconfirmed cells quiet ---- */
.cmp .prod{display:flex;gap:10px;align-items:flex-start;font-weight:700;color:var(--text)}
.cmp .prod img{width:26px;height:26px;flex:none;margin-top:3px}
.tbd{color:var(--secondary);font-style:normal}
.cmp .when{display:block;font-size:13px;color:var(--secondary);margin-top:6px}
.cmp .when a{font-size:13px}

/* ---- faq ---- */
.faq-list{margin-top:var(--space-4)}
.faq-item{margin:0 0 32px}
.faq-item h3{font-size:17px;line-height:1.6;margin:0 0 24px}
.faq-item p{margin:0}
.faq-side .faq-list{margin-top:var(--space-4)}

/* ---- 推荐页（/tuijian/）：舞台文字不淡入 ---- */
/* 舞台上的字一出现就是最终对比度：淡入的中间帧把 17px 软白压到 4:1 以下，
   首屏文字不该有一瞬间看不清。入口的位移仍由图片的 settle-in 承担。 */
.rec-page .stage h1,.rec-page .stage .lede{animation:none}

/* ---- 推荐页（/tuijian/）：舞台下的行动链接 ---- */
.cta-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding-top:var(--space-5)}
.cta-row .btn{width:auto}
.stage .lede-more{margin-top:14px;max-width:34em;font-size:15px}

/* ---- document pages (privacy, terms) ---- */
.doc{padding:var(--space-6) 0 0}
.doc h1{margin-bottom:var(--space-2)}
.doc .col{max-width:730px}
.doc .updated{font-size:13px;color:var(--secondary);margin:0 0 var(--space-5)}
.doc section{margin:0 0 var(--space-6)}
.doc section h2{font-size:clamp(20px,2.2vw,26px);margin:0 0 var(--space-3)}

/* ---- contact page ---- */
.contact-grid{display:grid;grid-template-columns:minmax(240px,420px) minmax(0,1fr);gap:var(--space-5);align-items:start;margin-top:var(--space-5)}
.contact-card{padding:0}
.contact-card h2{font-size:clamp(20px,2.2vw,26px);margin:0 0 var(--space-3)}
.contact-form .field{margin-bottom:var(--space-3)}
.status-line{min-height:1.6em;margin:var(--space-2) 0 0;font-size:15px}
.contact-aside section{margin:0 0 var(--space-5)}
.contact-aside h2{font-size:clamp(20px,2.2vw,26px);margin:0 0 var(--space-3)}
.aside-item{margin:0 0 var(--space-3)}
.aside-item h3{font-size:17px;margin:0 0 6px}

/* ---- 关于本站 / 数据核验方法 / 核验更新日志 / 扩展档案库 ---- */
/* 四张新页沿用法律页的 .doc 阅读栏，只补各自需要的东西：导语、日志条目的
   左侧日期线、档案卡网格，以及换算器的三条算式与结果表的收尾标记。 */
.doc-lede{font-size:16px;line-height:1.75;margin:0 0 var(--space-5)}
.doc .log-entry{border-left:3px solid var(--track);padding-left:var(--space-4);margin:0 0 var(--space-5)}
.doc .log-entry h2{margin:0 0 var(--space-2)}
.archive-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-4);margin:0 0 var(--space-5)}
.doc .archive-card{margin:0}
.archive-card{background:var(--surface);border:1px solid var(--track);border-radius:var(--radius-md);padding:var(--space-4)}
.archive-card h2{margin:0 0 4px;font-size:17px;line-height:1.4}
.archive-meta{margin:0 0 var(--space-2);font-size:13px;color:var(--secondary)}
.archive-card p{margin:0;font-size:14.5px;line-height:1.7}
.pending-items{margin:0;padding-left:20px;display:grid;gap:10px;font-size:15px;line-height:1.7}
.doc-cta{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.doc-cta .btn{width:auto}
.calc-steps{background:var(--tone-step);border-radius:var(--radius-md);padding:12px 16px;margin:12px 0 16px}
.calc-steps h3{margin:0 0 6px;font-size:13px;font-weight:600;color:var(--secondary)}
.calc-steps ul{margin:0;padding-left:18px;display:grid;gap:4px;font-size:13.5px;line-height:1.65}
.result-end{border-top:2px solid var(--track);margin:16px 0 0;padding-top:10px;text-align:center;font-size:13px;color:var(--secondary)}
.pool-photos{display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4);margin-top:var(--space-4)}
.pool-photos figcaption{margin-top:8px;font-size:13px;color:var(--secondary)}
@media(max-width:720px){.pool-photos{grid-template-columns:1fr}}

/* ---- responsive additions ---- */
@media (max-width:900px){
.grid-7-5{grid-template-columns:minmax(0,1fr)}
.items-grid{grid-template-columns:minmax(0,1fr)}
.contact-grid{grid-template-columns:minmax(0,1fr)}
.archive-grid{grid-template-columns:minmax(0,1fr)}
.stage{padding:40px 0}
.cmp{display:block}
.cmp caption{display:block;margin-bottom:var(--space-3)}
.cmp thead{display:none}
.cmp tr{display:block;background:var(--surface);border-radius:var(--radius-lg);padding:16px 18px;margin-bottom:14px}
.cmp tr+tr td{border-top:0}
.cmp td{display:block;padding:4px 0}
.cmp td::before{content:attr(data-label);display:block;font-size:13px;font-weight:500;color:var(--secondary);margin:2px 0}
.cmp td:first-child{padding-bottom:10px}
.cmp td:first-child::before{display:none}
}
`;
