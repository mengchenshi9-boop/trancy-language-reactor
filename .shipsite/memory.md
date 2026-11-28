# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
_(none yet)_

## Lessons
- 2026-11-28 · 工具主按钮的「未就绪」态不能带 aria-disabled="true"：本站构建检查的工具验收样例用 Playwright 1.62 的普通 click()，遇到 aria-disabled 会拒绝点击并报 "could not be pressed"。未就绪态改用降对比填充色（.btn-primary.is-notready，#537570/#FFFFFF≈5.1:1）+ 标签换成「填好三个数字再算」，点击仍触发校验，错误写入 <p — why: 第 8 轮 quick_check full 报 5 条 tool-sample 失败：4× "no result shown"（#res 缺 data-tool-output）+ 1× "could not be pressed"（aria-disabled 使 Playwright 拒点）；加属性、去属性、补 CSS 后 15 秒全过。质量尺的 one-path 规则要求 aria-disabled，但门禁的样例点击器不允许它——未就绪的视觉降级照旧，可点性照旧。 (from run_1c12b9fd-975)
- 2026-11-28 · verify_live's report parser treats every entry in the script's overflow[] array as a failing finding (it does not read an ok flag; entries with unexpected key names print as "overflow on ?"), while an empty overflow[] pa — why: Turn 4: verify_live FAILED with all overflow entries ok:true and scrollWidth 390 ≤ viewport; re-run with findings-only entries passed (real-use steps + chromium + webkit all green). (from run_1c12b9fd-975)
- 2026-11-28 · 首页换算器的结果区必须是空容器（#res），五行额度轨道与汇总句一律由公式现算后注入；不得在 HTML 里预置示例轨道或 inline 写死宽度再用 data-state 隐藏。 — why: 质量尺明确禁止「访客输入前结果区预先摆着做好的示例结果」；上一版草稿正是这样写的，只好整段重做。计算口径见 tool_specs quota-calculator：每月分钟数 = 每周条数 × 每条分钟 × 52 ÷ 12。 (from run_2fa713a0-139-design)
