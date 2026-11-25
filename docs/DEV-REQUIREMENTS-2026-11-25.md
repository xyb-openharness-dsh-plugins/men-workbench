# 小腺宝 MenPal · 强约束需求清单（DEV-REQUIREMENTS-2026-11-25）

> **冻结日期**：2026-11-25  
> **诚实声明**：**0 患者访谈 / 0 临床审核**。本清单定义本仓每一条不可妥协的工程、临床边界与交付强约束，每条约束均绑定可复算的命令或截图验收方式。

| 约束 ID | 类别 | 强约束内容 | 验收命令 / 证据 |
|---|---|---|---|
| **REQ-01** | 品牌与零残留 | 全仓（`docs/`、`scripts/`、`prototypes/`、`public/`、`src/`、`lib/`、`dsh/`、`test/`、`README.md`）严禁出现任何其他病种品牌名、仓名或病种残留词；全局对象统一为 `window.MEN_APP` / `[menpal]`，路由前缀 `/men`，保持多发性内分泌腺瘤病（小腺宝 MenPal）100% 独立原创。 | `node scripts/check-derivative-leftovers.mjs .` 返回 0，且全仓他病种词表扫描零命中 |
| **REQ-02** | 医疗安全红线 | 工作台严禁诊断、严禁自行根据基因位点判定 MEN 亚型或 ATA 风险等级、严禁自动判定肿瘤缓解/进展、严禁输出预后/生存期估算、严禁推荐用药或调量；必须醒目呈现「任何甲状腺/颈部手术前必须先排查并处理嗜铬细胞瘤」临床安全红线。 | `node scripts/check-wording.mjs .` 返回 0；`docs/SPEC.md` §3 与 `docs/CLINICAL_SPEC.md` §4 齐全 |
| **REQ-03** | 诚实与未核实声明 | 所有文档明确标注 `0 患者访谈 / 0 临床审核`；所有临床试验记录与快照明确标注"登记状态未核实，不代表入组资格"；未取得原件的指南须在疾病概要与临床数据文档中明确标出"未取得原件"。 | 人工/脚本核查 `docs/SPEC.md`、`docs/USER-RESEARCH.md`、`docs/CLINICAL-DATA.md`、`research/men/SUMMARY.md` |
| **REQ-04** | 4 组 8 项指标与一图秀 | 必须完整覆盖 4 组 8 项 194px 定高 3D 翻转卡（`CALCITONIN`, `CEA`, `PTH`, `CORRECTED_CA`, `PLASMA_FMN`, `URINE_24H_MN`, `PRL_IGF1_INDEX`, `CGA`），翻转卡背面 `.fc-ref` 行高充裕不裁切；一图秀含横向指标胶囊、顶部系列图例、末点右侧数值、5 档日期刻度与底部治疗泳道图例。 | `prototypes/` 与 `public/` 页面截图 + `probe-page-view.mjs` |
| **REQ-05** | 双档案、治疗历程与多腺体专护 | 支持 A/B 双档案（A：MEN2A `RET p.C634R` MTC+嗜铬细胞瘤术后塞普替尼随访；B：MEN1 `c.249_252delGTCT` 甲旁亢术后+胰腺 NET 兰瑞肽/依维莫司+垂体泌乳素瘤随访）+「＋ 新建档案」；治疗历程顶/底 `data-action="add-treatment"` + 专科 `<dialog>` 落库 SQLite；提供嗜铬细胞瘤术前排查红线与术后低钙/肾上腺应激急救卡。 | `node scripts/check-patient-create.mjs .` 与页面截图 |
| **REQ-06** | 临床试验真实快照与一致性 | 必须通过 `scripts/fetch-men-trials-2026.mjs` 从 ClinicalTrials.gov API v2 拉取真实 MEN1 / MEN2 / MTC / RET-NET 临床试验快照（实测 51 条，剔除健康受试者与预防性疫苗），生成 `data/trials.json`、`research/men/` 四件套（`manifest.json`, `trials.jsonl`, `trials.sqlite`, `SUMMARY.md`）与 `research/trials-snapshot.json`，且 SHA-256 与 SQLite/JSONL 逐字段一致。 | `node scripts/check-trial-snapshot.mjs .` 输出 `PASS snapshot consistency: 1 snapshot(s)` 且退出码 0 |
| **REQ-07** | 临床试验四段链路与硬性排除 | 前端与后端必须完整实现「建档（仅已确认字段）→ 检索 → 匹配（三要素+`.tc-score` 符合度 pct+评分方块四档分层，待确认按 0 计，可对照项 <2 时 `pct = null`，健康人群/预防性疫苗硬性排除 `pct: 0, tier: '硬性条件不满足'`）→ 收藏（`saved_trial`）」。 | `node scripts/check-trial-chain.mjs .` 与 `node scripts/check-trial-matching.mjs .` 返回 0 |
| **REQ-08** | 9 大一级菜单与 26 条叶子路由 | 导航树完整覆盖 9 大一级菜单与 26 条叶子路由（250px 侧栏），无死链、无前端语法错误，`check-css-classes.mjs` 未定义类 ≤ 2，桌面端隐藏 `.mobile-only`，私密感受记录与复诊导出严格隔离。 | `node scripts/check-frontend-syntax.mjs .`、`node scripts/check-css-classes.mjs .`、`node scripts/probe-page-view.mjs` |
| **REQ-09** | 疾病概要唯一源与 P1–P8 | `primer-data.js` 为疾病概要唯一源，含 `definition / evidence / landscape / trend` 四段且四段均带 `sources`；`landscape` 末条含登记的固定出口句；趋势段仅含带日期/版本号的已发生事实、无展望/推荐禁词；顶栏 `#btn-primer` 带 `data-primer-open`（无重复 `?`）并满足 P1–P8；并在 `docs/CLINICAL_SPEC.md` 与 `docs/DISEASE-PRIMER.md` 提供 22 节病种百科大纲。 | `node scripts/probe-disease-primer.mjs` 10/10 全绿 |
| **REQ-10** | DSH 宿主与随包发布合同 | `public/index.html` 随包发布且含 `<link rel="icon" href="data:,">`；`src/client.js` 直接渲染 `conversation`（严禁 `h(conversation)`）；`dsh/index.js` 注册 `/men` 与 `/api/men` 路由；`package.json` `check` 首两项为 `check-frontend-syntax.mjs` 与 `check-css-classes.mjs`。 | `npm run check`、`npm run audit` 0 失败 |
