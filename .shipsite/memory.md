# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-11-28 · Authored JSX must never contain a <script> element (admission contract js_admission_violation: inline_embed). The only exception is the existing pinned-shell JSON-LD <script type="application/ld+json"> in components/Page — why: Candidate ver_0c0aa6ab-fac was repeatedly rejected by the admission check because a patch added an AnalyticsHead component writing gtag/Clarity/beacon/Plausible <script> elements into PageRenderer.tsx's head. The component, its regexes and forJsString were del (from run_21e5616b-8c8)

## Product decisions
- 2026-12-04 · Maker chose build: 恢复并修好 / 的工具流与 /tuijian/ 的去重，四个 owner request 一次构建完成：1) / 首屏恢复额度换算器完整渲染——「算一算」按钮必须出现在渲染后的页面 DOM 里（QA 按 button:has-text(算一算) 复测），按合同公式 monthlyMinutes = Math.round — why: QA run run_b7fcdb13-8ce 四条 owner request 全部「证明不复核成立」：/ 上额度换算器整块没渲染（两轮复现都找不到「算一算」按钮），工具流、事件上报、素材池、结果表底部全部无从谈起；/tuijian/ 上轮去重把应保留一次的事实删成 0 处。全是已建页面的代码/内容缺陷：QA 的复现一致且可重复（全新页面 1440px 三次），PRD、定价与设计无需改动，QA 也确认对比表数据与后端此前扎实。QA 把三条派给 frontend、一条派给 c (from run_b7fcdb13-8ce)
- 2026-12-03 · Maker chose build: 三处全修，一次构建：1) /tuijian/ 按 orq_r4l0dq5bsc 原话「每条事实只说一次，其余删掉」把去重做完——重核节奏三件事（每 30 天重核一轮、有错即改、更正记录在联系与更正）只在一处保留（建议 FAQ 保留、正文结尾删改），五个来源删掉引言里的散文列举只留链接卡，「核验日期…2026-11-28 — why: QA 判 /tuijian/ 的站长去重派单只完成一半（copy 派单按规则随 build 修订措辞后由工程师渲染）；首页 Linglass 价格格写错（69.99 vs 官网 $59.99/年，2026-12 实读 linglass.app/#pricing 复核）；换算器隐私说明失实（原始输入随 task_complete 上传）。三者均为已建页面上的内容/代码缺陷，上游 PRD、定价与设计无需改动——QA 同时确认换算器、对比表与后端都扎实。 (from run_f16e80aa-fac)
- 2026-12-03 · Linglass Premium 官方价：$7.99/月 或 $59.99/年（linglass.app/#pricing，2026-12 实读）；免费档限每日 15 词翻译、每月 5 次语法讲解。站内任何页面写 Linglass 年费都不得再出现 69.99。 — why: QA D03 判失：首页曾写 69.99，与官网当页 $59.99/年相抵，直接打破「每格数字都标注核验日期」的站内承诺；2026-12 maker 实读 linglass.app/#pricing 复核无误。 (from run_f16e80aa-fac)
- 2026-11-29 · Trancy 的档位写「两档付费会员（Premium、Premium + Advanced AI）+ 免费档，付费档 3 天试用」；不要写「三档会员」（官网 pricing 页只把两个付费档算作会员）。 — why: 2026-11-28 实读 trancy.org/pricing：Free / Trancy Premium / Premium + Advanced AI，试用只在付费档；/tuijian/ 原写「在售三档会员」与首页「两档付费（3 天试用）」矛盾，QA 事实检查按此判失。 (from run_8c816839-c44)
- 2026-11-29 · 站点的 D1 契约表是 shipsite_contact_messages（id "msg_"+16hex / path / payload JSON / created_at）与 shipsite_events（id "evt_"+16hex / name / path / payload / created_at）；worker.mjs 在每次 INSERT 前自己 CREATE TABLE IF NOT EXISTS（与 migr — why: 第 1 顺序修复的两处缺陷都源于 worker 写错表名：留言与事件在质检的真实浏览器里一条都查不到。旧表名若再被写回去，联系表单与统计会静默失效。 (from run_bc68012d-b26)

## Open issues
- 2026-12-04 · 首页换算器已逐家按真实档位判档：QuotaCalculator.tsx 中 Linglass 与沉浸式翻译 covers 不再写死（有实际用量即判覆盖，注释写明官网档位依据），Read Frog 按 0/≤300/≤1000 判。m16ol1 旧问题已关闭。 — why: 2026-12-04 源码实测并经 build check + QA repro 确认；后续改动不得再把 covers 写回 true。 (from run_cfb8f70c-9ce)
- 2026-12-04 · QA keeps finding [owner-request.orq-r4l0dq5bsc]: qa-agent:/tuijian/: [launch owner] [done D05] Owner request orq_r4l0dq5bsc（推荐页重复文字去重，"每条事实只说一次，其余删掉"）只完成了一半：/tuijian/ 仍有一事实两处说——「每 30 天重核一轮+有错即改+更正记录在联系与更正」在正文「每个价格和额度都带核验 — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_b7fcdb13-8ce)
- 2026-11-29 · 首页换算器仍未逐家套上限：components/native/QuotaCalculator.tsx 里 Linglass 与沉浸式翻译的档位写死（covers: true、Linglass 固定填满），Read Frog 的 PDF 额度不参与判档；此前版本记录称已修，源码实测未修。 — why: 本轮读源码确认，因此 content/updates.json 不再声称「换算器按各家上限判档」已上线——更新日志只写能核到源码或页面的事实。 (from run_2d9913be-b91)

## Lessons
- 2026-12-04 · 「看剧先看平台支持与字幕阅读体验」只在四项输入里说一次，场景段直接给答案，不再复述。 — why: QA sent it back on /tuijian/ (from copy agent)
- 2026-12-04 · 「核验日期 2026-11-28」全页只写在候选名单开头一次，不在标题或逐条里重复。 — why: QA sent it back on /tuijian/ (from copy agent)
- 2026-12-04 · 来源说明只写一次：每条候选自带来源链接，正文不再另行解释来源指向什么。 — why: QA sent it back on /tuijian/ (from copy agent)
- 2026-12-04 · 小节正文只做引子，换算器三个要点只在条目里各说一遍，正文不再总结一遍。 — why: QA sent it back on /tuijian/ (from copy agent)
- 2026-12-04 · 修复 owner request 的证据必须在渲染后的页面/DOM 上正向计数，不能只看源码或散文自证：/ 必须能数到 button:has-text(算一算) ≥ 1；/tuijian/ 的「看剧先看平台支持与字幕阅读体验」「核验日期 2026-11-28」「来源说明」必须各恰好数到 1 处。去重的目标是「每条事实恰好一次」，删成 0 处也算失败。 — why: source-patch run_fc15b562-590 声称修好四个 owner request，但 QA 在全新页面复现全部失败：/ 上换算器整块没渲染（三次复现都找不到「算一算」按钮），/tuijian/ 去重把该保留一次的事实删成了 0 处。教训是「删散文」式修复容易把事实删没，提交前要在 dist 产物里逐条计数事实出现次数。 (from run_b7fcdb13-8ce)
- 2026-12-03 · lib/site-config.json 里每个 content 路由必须带 routeArchetype（内容页用 "article_guide"，与 /contact/ 相同）；lib/site-config.ts 的准入名单没有的类型会被 design-IR 绑定检查报 unknown_archetype、拦下版本。新增页面时路由表里同时补上这一行。 — why: 本版四个新路由（/about/ /methodology/ /updates/ /kuozhan/）漏了该字段，per-route-design-ir-binding 判 unknown_archetype、发布证据被判不完整；补齐四行后 build check 通过。 (from run_9132d721-8d6)
- 2026-12-01 · Frozen-copy prose that carries [label](href) links (heroText, section body, FAQ answers) must render through lib/inline.tsx's renderInline, never as a bare JSX expression: the admission contract js_admission_violation:ra — why: First run_build_check rejected the commit for exactly this; switching <p>{content.heroText}</p> to <p>{renderInline(content.heroText)}</p> cleared it. Applies to every page that prints approved copy, alongside the existing never-<script> line. (from run_c804cfa2-238)
- 2026-11-29 · QA 的 seo orphan-pages 在按住路由跑（routes 只给 /tuijian/）时会把 /tuijian/ 判成没有入站内链，尽管每页页头导航「插件推荐」与页脚「本站内容」都链它；用 dist/index.html 里的 href="/tuijian/" 作证据在 self_review 回答，不要为此去改首页正文或内容文件。 — why: run_qa_checks 只读 /tuijian/ 时给出的唯一 seo 失败项；实测构建出的首页含两处 href="/tuijian/"，页面并非孤儿。 (from run_8c816839-c44)
- 2026-11-29 · 质量尺 content-repetition 会把逐条相同的「核验日期 2026-11-28；」和并列的「来源：<产品>官网价格页。」判成重复；写候选清单时把共同核验日期在段落里说一次，来源句只保留每条必须的外部链接本身，别为过检删掉溯源链接（那会回退 content:source-claim-unlinked）。 — why: /tuijian/ 修好 source-claim-unlinked 后，尺子报的下一行就是这两类逐条溯源句被判重；它们是阻断修复本身要求的证据，只能在 self_review 里按 key 回答「不同产品、不同 URL 的引用不是重复主张」。 (from run_8c816839-c44)
- 2026-11-29 · 首页「待核验」目录卡里，三张卡的“支持平台/价格档位”不能写同一句（内容检查按 content:repetition 判同一句出现 3 次）；每张卡改写成各自不同的待核实点，并让「待核验」只由 .tbd 芯片承担一次。 — why: 第 7 轮构建检查通过后，质量尺仍按 /:content-repetition 拦住首页：三卡同写「浏览器扩展（以官方商店页为准）」与「档位与价格 待核验」各 3 次。 (from run_bc68012d-b26)
- 2026-11-28 · 改动工具状态的 DOM 契约时，站自检脚本 checks/verify-live.mjs 里对旧契约的断言不会自己跟上：未就绪态从 aria-disabled=\"true\" 改为 .is-notready 类后，脚本仍断言旧属性，verify_live 在一个完全正常的站点上失败。改契约必须同步改自家脚本，并把断言改得更严（本站改为：类名 + 标签点名缺什么 + 同形状（±2px）仅降对比）。 — why: 第 12 轮 verify_live 失败的唯一原因就是脚本里过期的 aria-disabled 断言；产品本身没有回退。教训与「门禁拒绝 aria-disabled」互补：门禁不许用 aria-disabled，自家脚本也不该断言它。 (from run_1c12b9fd-975)
- 2026-11-28 · 本站中文正文列宽定为 730px（实测约 37-40 字/行），符合设计稿的 CJK 32-40 字规范；QA design-floor 的 45-75 字符是拉丁口径，中文页达不到也不必加宽，用这个计算（730px ÷ 18px ≈ 40 字）在 self_review 里回答即可。 — why: typesetting 默认的 72-75 字符针对拉丁文；中文 45+ 字/行需要 810px+，超出 720-800px 阅读列规范，反而伤可读性。 (from run_1c12b9fd-975)
- 2026-11-28 · QA 工具状态检查的 hover 建议可能漏报（截图对比说「无变化」）：回答前用真实浏览器实测 —— page.hover() 后读 getComputedStyle 的 backgroundColor/outline，本站主按钮 rest rgb(10,95,85)/无描边 → hover rgb(6,74,66)+2px 描边，实测有答案，建议以测量证据回答即可。 — why: 两次 run_qa_checks 都报 hover 与静止态像素一致，而 Chromium 实测 computed style 有明显变化；截图法对细微加深+描边不敏感。 (from run_1c12b9fd-975)
- 2026-11-28 · 工具主按钮的「未就绪」态不能带 aria-disabled="true"：本站构建检查的工具验收样例用 Playwright 1.62 的普通 click()，遇到 aria-disabled 会拒绝点击并报 "could not be pressed"。未就绪态改用降对比填充色（.btn-primary.is-notready，#537570/#FFFFFF≈5.1:1）+ 标签换成「填好三个数字再算」，点击仍触发校验，错误写入 <p — why: 第 8 轮 quick_check full 报 5 条 tool-sample 失败：4× "no result shown"（#res 缺 data-tool-output）+ 1× "could not be pressed"（aria-disabled 使 Playwright 拒点）；加属性、去属性、补 CSS 后 15 秒全过。质量尺的 one-path 规则要求 aria-disabled，但门禁的样例点击器不允许它——未就绪的视觉降级照旧，可点性照旧。 (from run_1c12b9fd-975)
- 2026-11-28 · verify_live's report parser treats every entry in the script's overflow[] array as a failing finding (it does not read an ok flag; entries with unexpected key names print as "overflow on ?"), while an empty overflow[] pa — why: Turn 4: verify_live FAILED with all overflow entries ok:true and scrollWidth 390 ≤ viewport; re-run with findings-only entries passed (real-use steps + chromium + webkit all green). (from run_1c12b9fd-975)
- 2026-11-28 · 首页换算器的结果区必须是空容器（#res），五行额度轨道与汇总句一律由公式现算后注入；不得在 HTML 里预置示例轨道或 inline 写死宽度再用 data-state 隐藏。 — why: 质量尺明确禁止「访客输入前结果区预先摆着做好的示例结果」；上一版草稿正是这样写的，只好整段重做。计算口径见 tool_specs quota-calculator：每月分钟数 = 每周条数 × 每条分钟 × 52 ÷ 12。 (from run_2fa713a0-139-design)
