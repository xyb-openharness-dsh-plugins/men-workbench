# 多发性内分泌腺瘤病（MEN1/MEN2）临床试验快照摘要（ClinicalTrials.gov API v2）

- **快照日期**：2026-11-25
- **拉取时间（UTC）**：2026-11-25T11:13:20.018Z
- **去重并过滤健康受试者/预防性疫苗后试验总条数**：51 条
- **含中国/港澳台研究中心试验**：13 条
- **健康受试者/预防性疫苗过滤**：已于入库阶段 100% 剔除（0 条残留），匹配引擎亦保留硬性排除规则（`pct: 0, tier: '硬性条件不满足'`）
- **数据来源**：ClinicalTrials.gov API v2 (`https://clinicaltrials.gov/api/v2/studies`)
- **声明**：本快照仅作登记字段对照与信息整理，**所有登记状态未核实，不代表入组资格，请以官方登记页及主治医生评估为准**。

## 检索式与原始命中统计

| source_id | 检索条件 (`query.cond`) | API totalCount | 本次拉取 | 状态 |
|---|---|---:|---:|---|
| `ctgov-men1` | Multiple Endocrine Neoplasia Type 1 | 315 | 50 | ok |
| `ctgov-men2` | Multiple Endocrine Neoplasia Type 2 | 131 | 50 | ok |
| `ctgov-men-general` | Multiple Endocrine Neoplasia | 841 | 50 | ok |
| `ctgov-mtc` | Medullary Thyroid Carcinoma | 192 | 50 | ok |
| `ctgov-ret-net` | RET Mutation Solid Tumor | 11 | 11 | ok |

## 按招募状态分布

| 状态 | 条数 |
|---|---:|
| COMPLETED | 24 |
| RECRUITING | 8 |
| ACTIVE_NOT_RECRUITING | 7 |
| UNKNOWN | 6 |
| TERMINATED | 3 |
| NO_LONGER_AVAILABLE | 1 |
| NOT_YET_RECRUITING | 1 |
| ENROLLING_BY_INVITATION | 1 |

## 按研究类型分布

| 类型 | 条数 |
|---|---:|
| INTERVENTIONAL | 35 |
| OBSERVATIONAL | 15 |
| EXPANDED_ACCESS | 1 |

## 按临床分期分布

| 分期 | 条数 |
|---|---:|
| PHASE2 | 18 |
| N/A | 16 |
| PHASE1 | 14 |
| PHASE4 | 4 |
| NA | 3 |
| PHASE3 | 2 |
| EARLY_PHASE1 | 1 |

## 产物清单

- `data/trials.json`
- `research/men/trials.jsonl` (sha256: `d8eff4da9f424d41f06d3966a9c44efa67394d491747d2898b49455716adb493`)
- `research/men/trials.sqlite` (sha256: `60ad82f042e732e0d551f262d707894cd699b905e8a4e80b14b0a45d39843a12`)
- `research/men/manifest.json`
- `research/trials-snapshot.json`
