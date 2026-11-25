# 小腺宝 MenPal · 研发与验收计划（DEV-PLAN）

> **诚实声明**：本研发计划基于 M0–M1 规格基线（`docs/CLINICAL_SPEC.md`、`docs/SPEC.md`）与 M4 临床试验实测快照（51 条）编排，**0 患者访谈 / 0 临床审核**；外部推广前须补齐真实患者访谈与内分泌科/甲状腺外科/神经内分泌肿瘤医生审核里程碑。

## 1. 里程碑总览（M0–M6）

| 里程碑 | 目标与产出 | 负责角色 | 核心验收门禁 | 状态 |
|---|---|---|---|---|
| **M0 病种研究与规格冻结** | 完成 `docs/CLINICAL_SPEC.md` 及 10 份 M0–M1 原创病种文档（`docs/SPEC.md`、`docs/DEV-REQUIREMENTS.md`、`docs/DEV-REQUIREMENTS-2026-11-25.md`、`docs/DIFF-MATRIX.md`、`docs/PATIENT-FLOW.md`、`docs/SCENARIOS.md`、`docs/USER-RESEARCH.md`、`docs/INTERACTION-DESIGN.md`、`docs/CLINICAL-DATA.md`、`docs/DEV-PLAN.md`），零他病种残留 | `men-analyst` | `check-derivative-leftovers.mjs`、文档完整性与诚实声明核对 | **已完成** |
| **M4 临床试验真实快照** | 撰写 `scripts/fetch-men-trials-2026.mjs`，从 ClinicalTrials.gov API v2 拉取真实 MEN1 / MEN2 / MTC / RET-NET 临床试验快照（剔除健康受试者与预防性疫苗后去重 51 条，含中国中心 13 条），生成 `data/trials.json`、`research/men/` 四件套与 `research/trials-snapshot.json` | `men-analyst` | `node scripts/check-trial-snapshot.mjs .` 返回 `PASS` | **已完成** |
| **M1–M2 原型基线与疾病概要** | 构建 `prototypes/v0.2/` 与 `public/`，完整实现 9 大一级菜单、26 条叶子路由、A/B 双档案（MEN2A `RET p.C634R` + MEN1 `c.249_252delGTCT`）、4 组 8 项 194px 3D 翻转卡与 5 刻度一图秀、嗜铬细胞瘤术前排查红线与家系筛查专护、22 节病种百科与临床试验四段链路 | `men-builder` | `probe-page-view.mjs`、`probe-disease-primer.mjs`、`check-css-classes.mjs`、`check-frontend-syntax.mjs` | 待执行 |
| **M3 生产前端与 DSH 宿主装配** | 完善 `window.MEN_APP`（`scripts/migrate-public.mjs` 与 `public/app.js` 一致）、`dsh/index.js`（`/men` 与 `/api/men` 路由 + SQLite 治疗事件落库 + 试验匹配）、`src/client.js`（直接渲染 `conversation`）及 `lib/client.js` | `men-builder` | `check-host-contract.mjs`、`check-trial-chain.mjs`、`check-trial-matching.mjs`、`check-wording.mjs` | 待执行 |
| **M5 全链路测试、截图墙与打包** | 补齐 `test/*.test.mjs` 回归用例（含健康受试者/预防性疫苗硬性排除测试），跑通 `npm run build`、`npm run check`、`npm run audit`（0 fail）、3 套无头浏览器探针，截取 10 张实渲截图入 `docs/screenshots/` | `men-builder` / `men-auditor` | `npm run check`、`npm run audit`、三探针全绿 + 10 张截图肉眼视觉验收通过 | 待执行 |
| **M6 临床与患者验证（发布前置）** | 开展 ≥5 例 MEN1/MEN2 患者/家系携带者访谈 + ≥1 位内分泌科与甲状腺外科医生文案与边界审核，更新 `USER-RESEARCH.md` 与 `RELEASE.md` | 项目团队 | 访谈记录与医生审核签字归档 | 待排期（当前 0 访谈 / 0 审核） |

## 2. 文件所有权与并发边界

- **Analyst 边界（本次已完成）**：维护 `docs/CLINICAL_SPEC.md`、`docs/` 10 份原创文档、`scripts/fetch-men-trials-2026.mjs`、`data/trials.json`、`research/men/` 四件套与 `research/trials-snapshot.json`。
- **Builder 边界（交接给 `@men-builder`）**：基于 `docs/CLINICAL_SPEC.md`、`docs/SPEC.md` 与 `data/trials.json` / `research/men/`（51 条真实快照）实现 `prototypes/`、`public/`、`src/`、`lib/`、`dsh/` 与 `test/`。

## 3. 风险与缓解措施

1. **他病种残留风险**：每次构建后强制执行 `node scripts/check-derivative-leftovers.mjs .` 并辅以全仓关键词扫描（确认 `window.MEN_APP` 与零 CNS/他病种词）。
2. **医疗越界话术风险**：在 UI 渲染层与演示数据层统一执行 `node scripts/check-wording.mjs .`，严禁出现自动分型、自动 ATA 风险判定、预后生存期估算或调药指令。
3. **临床试验数据口径漂移**：前端与后端统一以 `data/trials.json` / `research/trials-snapshot.json`（与 `research/men/trials.sqlite` 同源，51 条）为准，且对健康受试者与预防性疫苗研究执行硬性排除（`pct: 0, tier: '硬性条件不满足'`）。
