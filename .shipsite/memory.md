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
- 2026-11-28 · verify_live's report parser treats every entry in the script's overflow[] array as a failing finding (it does not read an ok flag; entries with unexpected key names print as "overflow on ?"), while an empty overflow[] pa — why: Turn 4: verify_live FAILED with all overflow entries ok:true and scrollWidth 390 ≤ viewport; re-run with findings-only entries passed (real-use steps + chromium + webkit all green). (from run_1c12b9fd-975)
- 2026-11-28 · 首页换算器的结果区必须是空容器（#res），五行额度轨道与汇总句一律由公式现算后注入；不得在 HTML 里预置示例轨道或 inline 写死宽度再用 data-state 隐藏。 — why: 质量尺明确禁止「访客输入前结果区预先摆着做好的示例结果」；上一版草稿正是这样写的，只好整段重做。计算口径见 tool_specs quota-calculator：每月分钟数 = 每周条数 × 每条分钟 × 52 ÷ 12。 (from run_2fa713a0-139-design)
