# 小腺宝 MenPal · 临床参考数据与试验快照说明（CLINICAL-DATA）

> **诚实声明**：**0 患者访谈 / 0 临床审核**。本工作台所含医学分类参考与临床试验快照仅用于患者信息整理与复诊准备，**所有临床试验登记状态未核实，不代表入组资格，请以官方登记页及主治医生评估为准**。完整临床规格同步见 [CLINICAL_SPEC.md](file:///Users/qinxiaoqiang/Downloads/men-workbench/docs/CLINICAL_SPEC.md)。

## 1. 临床参考规范清单

| 机构 | 文件名 | 版本 / 年份 | 原件获取状态 | 本台用途与边界 |
|---|---|---|---|---|
| NCCN | NCCN Clinical Practice Guidelines in Oncology: Neuroendocrine and Adrenal Tumors / Thyroid Carcinoma (MTC) | 2024–2025 现行公开版本 | **未取得原件**（据官方目录与二次学术摘要） | 梳理 MEN1（PHPT / GEP-NET / 垂体瘤）与 MEN2（MTC / 嗜铬细胞瘤 / PHPT）多腺体随访维度、RET 抑制剂、SSA 与 PRRT 治疗记录结构，不引用未核实条文 |
| ATA（美国甲状腺学会） | Revised American Thyroid Association Guidelines for the Management of Medullary Thyroid Carcinoma | 2015（Wells SA Jr et al., *Thyroid*） | **已核对 PubMed 公开文献摘要** | 统一 `RET` 胚系突变密码子三级风险分层命名（`Highest` / `High` / `Moderate`）、预防性甲状腺全切状态记录与降钙素/CEA 随访维度，本台不做自动风险判定 |
| Endocrine Society | Clinical Practice Guideline for Multiple Endocrine Neoplasia Type 1 (MEN1) & Pheochromocytoma/Paraganglioma Guideline | 2012 / 2014–2022 公开共识 | **已核对 PubMed 公开文献摘要** | 指导将甲状旁腺（PTH/校正血钙）、肾上腺髓质（血浆游离 MN/NMN、24h 尿 MNs）、垂体（PRL/IGF-1）与胃肠胰（CgA）纳入 4 组 8 项，并确立「任何手术前必先排查并处理嗜铬细胞瘤」安全铁律 |
| 中华医学会内分泌学分会 | 《多发性内分泌腺瘤病诊治中国专家共识》 | 2020–2024 公开共识 | **未取得原件**（据公开学术摘要） | 对齐中国人群家系级联筛查、本土获批靶向药物（塞普替尼、普拉替尼、索凡替尼、依维莫司、舒尼替尼、兰瑞肽、长效奥曲肽）与多学科 MDT 随访口径 |
| ClinicalTrials.gov | API v2 真实检索快照（`research/men/` 与 `data/trials.json`） | 快照日期 `2026-11-25` | **已取得真实 API 快照** | 支撑本台离线临床试验检索（实测 51 条，含中国中心 13 条）、三要素+`.tc-score` 评分方块对照与收藏 |

## 2. 4 组 8 项核心指标参考口径（仅供记录对照，不作诊断依据）

| 组别 | 指标代码 | 指标名称 | 单位 | 关键记录维度 | 参考口径说明（以各医院检验单为准） |
|---|---|---|---|---|---|
| 甲状腺髓样癌（MTC）C 细胞轴 | `CALCITONIN` | 血清降钙素（Calcitonin） | `pg/mL` | 化验日期、空腹/刺激状态备注 | 成人常见参考 `< 8.4 pg/mL`（男）/ `< 5.0 pg/mL`（女），全切术后理想 `< 2.0 pg/mL`；`> 150 pg/mL` 或 `> 500 pg/mL` 及倍增时间 `< 6–24 个月` 需由医生结合影像评估 |
| 甲状腺髓样癌（MTC）C 细胞轴 | `CEA` | 癌胚抗原（CEA） | `ng/mL` | 化验日期、与降钙素同日对照 | 常见参考 `0.0 – 5.0 ng/mL`；与降钙素同步计算倍增时间（DT），若降钙素平稳而 CEA 持续快速升高需请医生评估分化状态 |
| 甲状旁腺（PHPT）与钙磷稳态 | `PTH` | 全段甲状旁腺激素（iPTH） | `pg/mL` | 化验日期、同期血钙与维生素 D 水平 | 常见参考 `15.0 – 65.0 pg/mL`；`> 65 pg/mL` 伴高血钙常见于 MEN1/MEN2A 甲旁亢，术后 `< 15 pg/mL` 需警惕甲状旁腺功能减退 |
| 甲状旁腺（PHPT）与钙磷稳态 | `CORRECTED_CA` | 白蛋白校正血清钙 | `mmol/L` | 化验日期、总钙与白蛋白值 | 常见参考 `2.15 – 2.55 mmol/L`；`> 2.60 mmol/L` 为高钙血症，`≥ 3.50 mmol/L` 为高钙危象，术后 `< 2.00 mmol/L` 需警惕低钙手足抽搐 |
| 肾上腺嗜铬细胞瘤（Pheo）轴 | `PLASMA_FMN` | 血浆游离甲氧基肾上腺素类（MN/NMN） | `pg/mL` | 采血体位（静卧）、近期干扰药物备注 | 游离 MN `< 62 pg/mL`、游离 NMN `< 145 pg/mL`；`> 2–3× ULN` 高度提示嗜铬细胞瘤，**任何颈部/其他手术前必查** |
| 肾上腺嗜铬细胞瘤（Pheo）轴 | `URINE_24H_MN` | 24 小时尿甲氧基肾上腺素类总量 | `μg/24h` | 24h 总尿量、留尿防腐说明 | 常见参考 `50 – 800 μg/24h`；`> 800 μg/24h`（尤其 `> 1600 μg/24h`）提示儿茶酚胺高分泌，术前必须先完成 7–14 天 $\alpha$ 受体阻滞剂准备 |
| 垂体与胃肠胰 NET（MEN1 轴） | `PRL_IGF1_INDEX` | 垂体功能轴代表值（泌乳素 PRL / IGF-1） | `ng/mL` | 采血日期、垂体腺瘤亚型备注 | 血清 PRL 常见参考 `4.0 – 23.3 ng/mL`；`> 100–200 ng/mL` 常见于 MEN1 泌乳素瘤（卡麦角林/溴隐亭随访核心指标） |
| 垂体与胃肠胰 NET（MEN1 轴） | `CGA` | 血清嗜铬粒蛋白 A（Chromogranin A） | `ng/mL` | 化验前是否停用质子泵抑制剂（PPI）备注 | 常见参考 `0.0 – 100.0 ng/mL`；反映 MEN1 胃肠胰 NET 肿瘤负荷，但服用奥美拉唑等 PPI 会引起显著假阳性升高 |

## 3. 临床试验快照实测统计（2026-11-25）

通过 `node scripts/fetch-men-trials-2026.mjs` 从 ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）实测拉取，于入库阶段 100% 剔除健康受试者研究与预防性疫苗研究，并经 `node scripts/check-trial-snapshot.mjs .` 校验通过（`CHECK .../research/men: records=51/51 sourceStatuses=5` → `PASS snapshot consistency: 1 snapshot(s)`）：

- **快照日期**：`2026-11-25`（拉取时间 UTC：`2026-11-25T11:13:20.018Z`）
- **去重并过滤后总条数**：**51 条**（JSONL、SQLite 与 `data/trials.json` 均为 51 条，5 条检索式状态均 `ok`）
- **研究类型分布**：干预性研究（`INTERVENTIONAL`）35 条、观察性研究（`OBSERVATIONAL`）15 条、扩展获取（`EXPANDED_ACCESS`）1 条
- **招募状态分布**：`COMPLETED` 24 条、`RECRUITING` 8 条、`ACTIVE_NOT_RECRUITING` 7 条、`UNKNOWN` 6 条、`TERMINATED` 3 条、`NOT_YET_RECRUITING` 1 条、`ENROLLING_BY_INVITATION` 1 条、`NO_LONGER_AVAILABLE` 1 条
- **中国/港澳台中心参与**：**13 条**含中国研究中心（`China` / `Hong Kong` / `Taiwan`）
- **健康受试者/预防性疫苗排除**：快照入库阶段已过滤为 0 条，匹配引擎（`lib/trial-match.js`）同时对健康人群与预防性疫苗研究执行硬性排除（`pct: 0, tier: '硬性条件不满足'`）

### 3.1 五组检索式命中明细

| `source_id` | 检索条件（`query.cond`） | API `totalCount` | 本次拉取 | 状态 |
|---|---|---:|---:|---|
| `ctgov-men1` | `Multiple Endocrine Neoplasia Type 1` | 315 | 50 | `ok` |
| `ctgov-men2` | `Multiple Endocrine Neoplasia Type 2` | 131 | 50 | `ok` |
| `ctgov-men-general` | `Multiple Endocrine Neoplasia` | 841 | 50 | `ok` |
| `ctgov-mtc` | `Medullary Thyroid Carcinoma` | 192 | 50 | `ok` |
| `ctgov-ret-net` | `RET Mutation Solid Tumor` | 11 | 11 | `ok` |

### 3.2 快照产物与完整性校验

- `data/trials.json`（51 条真实试验，供工作台直接读取）
- `research/men/trials.jsonl`（SHA-256: `d8eff4da9f424d41f06d3966a9c44efa67394d491747d2898b49455716adb493`）
- `research/men/trials.sqlite`（SHA-256: `60ad82f042e732e0d551f262d707894cd699b905e8a4e80b14b0a45d39843a12`）
- `research/men/manifest.json`
- `research/men/SUMMARY.md`
- `research/trials-snapshot.json`

## 4. 刷新与过期策略

- 建议每 30–90 天重新运行 `node scripts/fetch-men-trials-2026.mjs` 与 `node scripts/check-trial-snapshot.mjs .` 刷新快照；
- 超过 90 天未刷新时，界面在「临床试验」与「设置 · 临床参考数据包」中温和提示快照日期已较久，建议点击官方 ClinicalTrials.gov 链接核对最新招募状态。
