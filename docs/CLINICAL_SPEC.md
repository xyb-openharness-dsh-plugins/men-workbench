# 小腺宝 MenPal · 多发性内分泌腺瘤病工作台 临床与数据规范（CLINICAL_SPEC v0.1.0）

> **诚实声明与边界原则**：
> - **0 患者访谈 / 0 临床审核**：本文档中所有患者旅程、指标区间、治疗路径、安全红线与 22 节病种百科均基于公开临床指南（NCCN Neuroendocrine and Adrenal Tumors / Thyroid Carcinoma Guidelines、ATA 2015 甲状腺髓样癌指南、Endocrine Society MEN1 临床实践指南、中华医学会内分泌学分会《多发性内分泌腺瘤病诊治中国专家共识》）及 ClinicalTrials.gov API v2 真实快照整理，尚未经过患者访谈或内分泌科/甲状腺外科/神经内分泌肿瘤专家逐条审核。
> - **原话照录，绝不替代临床决策**：工作台仅作病历归档、指标纵向趋势对照与复诊沟通提纲准备，不自动给出疾病诊断、不自动做 ATA 危险度判定、不自动判定肿瘤进展（RECIST）、不建议启停药或调量、不宣称临床试验入组资格。

---

## 1. 疾病背景与权威临床指南参考体系

多发性内分泌腺瘤病（Multiple Endocrine Neoplasia, **MEN**；罕见病目录 #51 / 国家第一批罕见病目录 + 第二批目录扩展关联 / 编号 #291 体系）是一组常染色体显性遗传的罕见内分泌肿瘤综合征，临床主要分为 **MEN1** 与 **MEN2（MEN2A / MEN2B，含家族性甲状腺髓样癌 FMTC）** 两大核心谱系：

### 1.1 核心指南与共识清单

| 机构 / 组织 | 指南 / 共识名称 | 版本 / 年份 | 核心临床覆盖域 | 官方 / 公开权威 URL |
|---|---|---|---|---|
| **NCCN** | *NCCN Clinical Practice Guidelines in Oncology: Neuroendocrine and Adrenal Tumors* | 2024–2025 现行版 | MEN1（甲状旁腺增生/腺瘤、胃肠胰神经内分泌肿瘤 GEP-NET、垂体腺瘤、胸腺/支气管 NET）、MEN2（MTC、嗜铬细胞瘤 Pheo、原发性甲旁亢 PHPT）多学科评估与靶向/PRRT 路径 | `https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1448` |
| **NCCN** | *NCCN Clinical Practice Guidelines in Oncology: Thyroid Carcinoma*（Medullary Thyroid Carcinoma 章节） | 2024–2025 现行版 | 甲状腺髓样癌（MTC）降钙素/CEA 倍增时间监测、RET 胚系突变筛查、预防性与治疗性甲状腺全切、高选择性 RET 抑制剂（Selpercatinib / Pralsetinib）与多靶点 TKI（Vandetanib / Cabozantinib） | `https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1470` |
| **ATA（美国甲状腺学会）** | *Revised American Thyroid Association Guidelines for the Management of Medullary Thyroid Carcinoma*（Wells SA Jr et al., *Thyroid*） | 2015（现行国际金标准） | RET 突变密码子风险分层（**Highest / High / Moderate** 三级风险分类）、儿童预防性甲状腺全切年龄窗口、降钙素阈值与颈部淋巴结清扫、术前必须优先排除嗜铬细胞瘤铁律 | `https://pubmed.ncbi.nlm.nih.gov/25810047/` |
| **Endocrine Society（美国内分泌学会）** | *Clinical Practice Guideline for Multiple Endocrine Neoplasia Type 1 (MEN1)*（Thakker RV et al., *JCEM*） | 2012 & 2022–2025 国际更新共识 | MEN1 基因（11q13，编码 Menin 蛋白）胚系突变筛查、3P 腺体（Parathyroid 甲状旁腺、Pancreas/GI 胃肠胰、Pituitary 垂体）终身生化与影像随访时间表、3.5 腺体次全切或全切自体移植 | `https://pubmed.ncbi.nlm.nih.gov/22701019/` |
| **Endocrine Society** | *Pheochromocytoma and Paraganglioma: An Endocrine Society Clinical Practice Guideline*（Lenders JW et al., *JCEM*） | 2014 / 2020 更新 | 血浆游离甲氧基肾上腺素（MN）/去甲变肾上腺素（NMN）与 24h 尿 MNs 诊断首选地位、术前 7–14 天 $\alpha$ 受体阻滞剂（酚苄明/多沙唑嗪）+ 扩容准备、保留肾上腺皮质功能的肾上腺切除术（Cortical-sparing adrenalectomy） | `https://pubmed.ncbi.nlm.nih.gov/24893135/` |
| **中华医学会内分泌学分会** | 《多发性内分泌腺瘤病诊治中国专家共识》 / 《甲状腺髓样癌诊治专家共识》 | 2020–2024 中国共识 | 中国人群 MEN1 / MEN2 家系基因筛查路径、本土可用靶向药物（塞普替尼 Selpercatinib、普拉替尼 Pralsetinib、安罗替尼、索凡替尼、依维莫司、舒尼替尼、善龙/兰瑞肽）与多学科（MDT）随访 | `https://www.orpha.net/en/disease/detail/652` |

---

## 2. 患者与家系档案数据模型（Patient / Family Profile Schema）

工作台需完整支持 **MEN1**、**MEN2A**、**MEN2B（MEN3）** 及家系基因携带者的全生命周期档案管理（仅照录医生病历与基因检测报告原话）：

### 2.1 核心档案字段结构（`subjects` + `men_pathology` / `men_genetics`）

| 字段分类 | 字段键名 (`key`) | 中文名称 | 枚举 / 数据格式示例 | 临床意义与规范说明 |
|---|---|---|---|---|
| **综合征亚型** | `men_syndrome_type` | MEN 临床与分子亚型 | `MEN1` / `MEN2A (经典型)` / `MEN2A (伴皮肤苔藓淀粉样变 CLA)` / `MEN2A (伴先天性巨结肠 HD)` / `MEN2A (家族性甲状腺髓样癌 FMTC)` / `MEN2B (MEN3)` / `家系无症状携带者 (待随访)` | 决定受累靶腺体谱系与终身随访主轴：MEN1 主盯「甲状旁腺 + 胃肠胰 + 垂体 + 胸腺/支气管」；MEN2 主盯「甲状腺髓样癌 MTC + 嗜铬细胞瘤 Pheo + 甲状旁腺 PHPT」 |
| **致病基因与外显子/密码子** | `germline_gene` | 胚系致病基因 | `MEN1 (11q13 · Menin)` / `RET (10q11.2 · 原癌基因)` / `CDKN1B (MEN4 · p27Kip1)` / `待检测/阴性` | 明确胚系遗传背景，指导家系一级亲属级联筛查（Cascade screening） |
| **具体突变位点** | `mutation_exon_codon` | 外显子与密码子位点（医生报告原话） | - **MEN2B**: `RET Exon 16 p.M918T`、`RET Exon 15 p.A883F`<br>- **MEN2A (High)**: `RET Exon 11 p.C634R / C634Y / C634W`<br>- **MEN2A (Moderate)**: `RET Exon 10 (C609/C611/C618/C620)`、`Exon 13 (E768D/L790F)`、`Exon 14 (V804M/V804L)`、`Exon 15 (S891A)`<br>- **MEN1**: `MEN1 Exon 2 c.249_252delGTCT (帧移)`、`MEN1 Exon 9 无义/错义突变` | `RET` 密码子直接对应 ATA 甲状腺髓样癌发病早晚与侵袭风险；`MEN1` 突变遍布 Exon 2–10，无显著热点突变，需全长测序 + MLPA 查大片段缺失 |
| **ATA 风险分层（MEN2 专用）** | `ata_risk_level` | ATA 2015 RET 风险等级（原话照录） | `ATA Highest Risk (最高危 · M918T)` / `ATA High Risk (高危 · C634 / A883F)` / `ATA Moderate Risk (中危 · C609/C611/C618/C620/V804M/S891A 等)` / `不适用 (MEN1)` | - **Highest (M918T)**：生后数月即可发生 MTC，指南建议 1 岁内（甚至生后数月）行甲状腺全切<br>- **High (C634)**：建议 ≤5 岁前（结合降钙素）行预防性甲状腺全切<br>- **Moderate**：自 5 岁起每 6–12 个月监测降钙素与颈部超声，降钙素升高或家长意愿时手术 |
| **预防性/治疗性甲状腺手术状态** | `thyroidectomy_status` | 甲状腺切除与清扫状态 | `未手术 (定期监测降钙素/超声)` / `已完成预防性甲状腺全切术` / `已完成甲状腺全切 + 中央区淋巴结清扫 (VI区)` / `甲状腺全切 + 中央区及侧颈淋巴结清扫 + 术后左甲状腺素替代` | 术后需终身监测基础降钙素（Calcitonin）与 CEA 倍增时间（Doubling Time），并维持 TSH 在正常参考范围（MTC 源于滤泡旁 C 细胞，**不需要**像分化型甲癌那样做 TSH 抑制治疗！） |
| **受累内分泌腺体组合** | `involved_glands` | 已确诊或监测中的靶腺体矩阵 | 多选标签：`MTC (甲状腺髓样癌/C细胞增生)`、`Pheo (肾上腺嗜铬细胞瘤)`、`PHPT (原发性甲状旁腺功能亢进)`、`Pituitary (垂体腺瘤：泌乳素瘤/生长激素瘤/无功能瘤)`、`GEP-NET (胃泌素瘤/胰岛素瘤/无功能胰腺NET)`、`Thymic/Bronchial NET (胸腺/支气管神经内分泌瘤)` | 直观呈现多腺体受累全景，驱动多学科（甲状腺外科、内分泌科、泌尿外科、胰腺外科、神经外科、核医学科）联合随访 |
| **术前嗜铬细胞瘤排查状态** | `pheo_screen_status` | 术前嗜铬细胞瘤安全排查门禁 | `已排查阴性 (血/尿 MNs 正常，可安全手术)` / `阳性或可疑 (严禁直接行颈部/其他手术，须先 α 阻滞剂准备与肾上腺处理)` / `既往已行保留皮质肾上腺切除术 (需关注皮质醇储备)` / `超期未查 (>6个月，拟手术前必查)` | **最高临床安全铁律**：任何 MEN2 患者在行甲状腺手术、甲状旁腺手术、分娩或有创检查前，**必须先检测血浆游离 MN/NMN 或 24h 尿 MNs 排除嗜铬细胞瘤**，防止术中儿茶酚胺风暴（高血压危象/恶性心律失常/脑出血/猝死）！ |
| **家系筛查与生育遗传状态** | `family_cascade_status` | 家系一级亲属级联筛查与 PGT-M 状态 | `先证者 (一级亲属已完成 RET/MEN1 基因筛查)` / `家系携带者 (子代/同胞随访中)` / `拟备孕 (已咨询 PGT-M 三代试管胚胎植入前遗传学检测)` | 帮助家庭梳理父母、同胞、子女的胚系基因检测进度与儿童期筛查节点 |

### 2.2 预置 A / B 双演示档案（Demo Profiles）

1. **档案 A（MEN2A 经典型 · `RET` Exon 11 `p.C634R` · ATA High Risk 高危型）**：
   - **患者信息**：林先生，34 岁，确诊 **MEN2A 综合征（`RET` Exon 11 `p.C634R` 胚系杂合致病突变，ATA High Risk）**。
   - **受累腺体**：甲状腺髓样癌（MTC，T2N1bM0，既往已完成甲状腺全切 + 双侧中央区及右侧颈淋巴结清扫，术后左甲状腺素钠 100 μg/d 生理替代）+ 右侧肾上腺嗜铬细胞瘤（2年前术前筛查发现血浆游离 MN/NMN 显著升高，经酚苄明 $\alpha$ 受体阻滞剂扩容准备 14 天后，先行腹腔镜右侧保留肾上腺皮质的肾上腺切除术，随后再安全完成甲状腺手术）+ 轻度原发性甲状旁腺功能亢进（PHPT，定期监测 PTH 与校正血钙）。
   - **当前治疗与随访**：术后随访第 18 个月发现降钙素（Calcitonin）升至 `245 pg/mL`、CEA `18.6 ng/mL` 且颈纵隔小病灶进展，启动高选择性 RET 抑制剂 **塞普替尼（Selpercatinib / Retevmo）160 mg BID** 靶向治疗，降钙素迅速回落至 `28.4 pg/mL`、CEA 降至 `4.2 ng/mL`；7 岁女儿已完成家系级联筛查确诊携带 `RET p.C634R`，于 5 岁时在排除嗜铬细胞瘤后完成预防性甲状腺全切术，目前无瘤生长发育正常。
2. **档案 B（MEN1 综合征 · `MEN1` Exon 2 `c.249_252delGTCT` · 3P 多腺体受累）**：
   - **患者信息**：苏女士，41 岁，确诊 **MEN1 综合征（`MEN1` 基因 Exon 2 `c.249_252delGTCT` 胚系移码致病突变）**。
   - **受累腺体**：原发性甲状旁腺功能亢进（PHPT，四腺体增生，已行甲状旁腺 3.5 腺体次全切除 + 胸腺舌叶切除术，术后血钙与 PTH 恢复平稳）+ 胰腺神经内分泌肿瘤（pNET G2，伴胃泌素轻度升高，多发，最大径 2.1 cm，${}^{68}\text{Ga-DOTATATE PET/CT}$ 显示 SSTR 强阳性）+ 垂体微腺瘤（泌乳素瘤 PRL 轻度升高，直径 6 mm，卡麦角林/溴隐亭控制平稳）。
   - **当前治疗与随访**：长效生长抑素类似物 **醋酸兰瑞肽缓释凝胶（Lanreotide Autogel）120 mg 每 28 天深部皮下注射** 联合 **依维莫司（Everolimus）10 mg QD** 控制胰腺 NET，定期追踪 PTH、校正血钙、泌乳素（PRL）/ IGF-1 及嗜铬粒蛋白 A（CgA）。

---

## 3. 4 组 × 8 项核心指标体系（Normal Ranges, Critical Thresholds & Clinical Interpretation）

工作台严格围绕 MEN1 与 MEN2 的四大核心内分泌靶腺体轴（**MTC 甲状腺滤泡旁 C 细胞轴**、**甲状旁腺与钙磷代谢轴**、**肾上腺髓质儿茶酚胺轴**、**垂体与胃肠胰神经内分泌轴**）配置 **4 组 8 项核心指标**，支撑 3D 翻转指标卡与 5 刻度归一化「一图秀」：

| 组别 | 指标代码 (`key`) | 指标名称 | 标准单位 | 常见正常参考区间（以各院检验单为准） | 关键临床关注阈值 / 危急警戒线 | 临床意义与复诊解读口径（仅作信息整理，不作自动诊断） |
|---|---|---|---|---|---|---|
| **第一组：甲状腺髓样癌（MTC）C 细胞肿瘤标志物** | `CALCITONIN` | **血清降钙素（Calcitonin, Ctn）** | `pg/mL` | 成人男性 `< 8.4 pg/mL`<br>成人女性 `< 5.0 pg/mL`<br>（全切术后理想 `< 2.0 pg/mL`） | - **`> 10–20 pg/mL`**：C 细胞增生或早期微灶 MTC 关注线（儿童 RET 携带者手术时机参考）<br>- **`> 150 pg/mL`**：提示需完善颈部及全身影像排查淋巴结<br>- **`> 500 pg/mL`**：需排查肝脏/肺/骨远处转移；**倍增时间（DT）`< 6 个月`** 提示进展较快，`< 24 个月` 需密切随访 | 甲状腺滤泡旁 C 细胞分泌的特异性激素，是 MEN2 早期筛查、预防性甲切时机决策、术后生化缓解（Biochemical cure）及 Selpercatinib/Pralsetinib 靶向疗效追踪的第一核心指标。 |
| **第一组：甲状腺髓样癌（MTC）C 细胞肿瘤标志物** | `CEA` | **癌胚抗原（Carcinoembryonic Antigen）** | `ng/mL` | 非吸烟成人 `0.0 – 5.0 ng/mL` | - **`> 5.0 ng/mL`**：超出常见参考上限<br>- **`> 30–50 ng/mL`** 或与降钙素同步快速上升：提示肿瘤负荷较高或分化程度改变；若**降钙素不升反降而 CEA 持续飙升**，需请医生高度警惕 MTC 去分化（Dedifferentiation）可能 | 与降钙素联合计算倍增时间（Calcitonin & CEA Doubling Time）。术后 CEA 恢复正常并长期稳定是评估疾病稳定的重要伴随指标。 |
| **第二组：甲状旁腺（PHPT）与钙磷稳态** | `PTH` | **全段甲状旁腺激素（iPTH）** | `pg/mL` | `15.0 – 65.0 pg/mL` | - **`> 65.0 pg/mL`** 伴高血钙：符合原发性甲旁亢（PHPT）生化特征<br>- **`< 15.0 pg/mL`**（尤其甲切/甲旁切术后）：警惕术后甲状旁腺功能减退（低钙抽搐风险） | MEN1 约 90%–95% 患者、MEN2A 约 20%–30% 患者会发生原发性甲状旁腺功能亢进（PHPT）。多表现为多腺体增生，术后亦需长期监测有无复发或永久性甲旁减。 |
| **第二组：甲状旁腺（PHPT）与钙磷稳态** | `CORRECTED_CA` | **白蛋白校正血清钙（Corrected Serum Calcium）** | `mmol/L` | `2.15 – 2.55 mmol/L` | - **`> 2.60 mmol/L`**：高钙血症（容易引起肾结石、骨质疏松、多尿烦渴）<br>- **`> 2.75–3.00 mmol/L`**：中重度高钙，常为甲状旁腺手术评估重要节点；**`≥ 3.50 mmol/L`** 为**高钙危象**（需急诊抢救）<br>- **`< 2.00 mmol/L`**：术后低钙血症（手足口周麻木、Chvostek/Trousseau 征阳性，需补充骨化三醇与钙剂） | 校正公式：`校正血钙(mmol/L) = 实测总钙(mmol/L) + 0.02 × [40 - 血清白蛋白(g/L)]`。贯穿 MEN1/MEN2A 术前高钙肾结石防控与颈部术后低钙监测全周期。 |
| **第三组：肾上腺嗜铬细胞瘤（Pheo）儿茶酚胺轴** | `PLASMA_FMN` | **血浆游离甲氧基肾上腺素类（Plasma Free Metanephrines, MN+NMN 主峰值）** | `pg/mL` | 游离 MN `< 62 pg/mL`<br>游离 NMN `< 145 pg/mL`<br>（或 `< 0.31 / < 0.79 nmol/L`） | - **`> 1× ULN（参考上限）`**：可疑阳性，需排除体位、药物干扰并复查<br>- **`> 2–3× ULN`**（如 `> 180–300 pg/mL`）：高度提示嗜铬细胞瘤（Pheo），**严禁在未完成 $\alpha$ 受体阻滞剂准备前进行任何甲状腺/甲状旁腺手术或有创操作！** | MEN2（约 50% 发生率，常双侧或多灶，以肾上腺素/MN 升高为主）诊断嗜铬细胞瘤灵敏度最高（>97%）的首选生化指标。采血前建议静卧 20–30 分钟。 |
| **第三组：肾上腺嗜铬细胞瘤（Pheo）儿茶酚胺轴** | `URINE_24H_MN` | **24 小时尿甲氧基肾上腺素类总量（24h Urine Fractionated Metanephrines）** | `μg/24h` | `50 – 800 μg/24h`（分项 MN `< 320 μg/24h`、NMN `< 480 μg/24h`，依实验室口径） | - **`> 800 μg/24h`（> 1× ULN）**：异常升高，需结合肾上腺增强 CT/MRI 与血浆游离 MNs 评估<br>- **`> 1600 μg/24h`（> 2× ULN）**：显著升高，提示儿茶酚胺高分泌状态，需密切监测阵发性高血压、心悸、大汗及术前 $\alpha$ 阻滞准备达标情况 | 与血浆游离 MN/NMN 互为印证的 24 小时定量金标准。留尿期间需按检验科要求防腐并记录完整 24h 尿量与尿肌酐。 |
| **第四组：垂体腺瘤与胃肠胰神经内分泌肿瘤（MEN1 轴）** | `PRL_IGF1_INDEX` | **垂体功能轴代表值（血清泌乳素 PRL 或 IGF-1）** | `ng/mL` | 血清泌乳素 PRL：<br>女性 `4.8 – 23.3 ng/mL`<br>男性 `4.0 – 15.2 ng/mL`<br>（若记录 IGF-1 亦以 `ng/mL` 同量纲对照） | - **PRL `> 25 ng/mL`**：高泌乳素血症（需排查药物、垂体柄效应或微腺瘤）<br>- **PRL `> 100–200 ng/mL`**：典型泌乳素瘤生化水平（多首选多巴胺受体激动剂卡麦角林/溴隐亭治疗）<br>- 若伴视野缺损、剧烈头痛警惕垂体卒中或视交叉受压 | MEN1 约 30%–40% 发生垂体前叶腺瘤，其中泌乳素瘤（Prolactinoma）占比最高（约 60%），其次为生长激素瘤（查 IGF-1）、ACTH 瘤与无功能腺瘤。 |
| **第四组：垂体腺瘤与胃肠胰神经内分泌肿瘤（MEN1 轴）** | `CGA` | **血清嗜铬粒蛋白 A（Chromogranin A, CgA）** | `ng/mL` | `0.0 – 100.0 ng/mL` | - **`> 100 ng/mL`**：高于正常上限（**注意**：质子泵抑制剂 PPI 如奥美拉唑、肾功能不全、萎缩性胃炎均可导致 CgA 假阳性显著升高，复查前需请医生评估是否停用 PPI ≥ 2 周）<br>- **`> 300 ng/mL`**（排除 PPI 干扰后）：提示胃肠胰神经内分泌肿瘤（GEP-NET）或胸腺/支气管 NET 肿瘤负荷变化 | MEN1 胃肠胰神经内分泌肿瘤（无功能 pNET、胃泌素瘤、胰高血糖素瘤等）及胸腺/支气管 NET 随访的核心泛神经内分泌标志物，需结合胃泌素（Gastrin）、空腹血糖/胰岛素与腹部增强 MRI / ${}^{68}\text{Ga-DOTATATE PET/CT}$ 综合判读。 |

---

## 4. 治疗路径与多学科临床安全红线（Treatment Pathways & Safety Rules）

### 4.1 最高优先级安全铁律（CRITICAL SAFETY RULE）

> **【术前必先排查并优先处理嗜铬细胞瘤铁律】**
> 1. **任何 MEN2（MEN2A / MEN2B）患者或 RET 胚系突变携带者**，在接受**甲状腺全切术、颈部淋巴结清扫术、甲状旁腺手术、其他非肾上腺外科手术、内镜/介入有创操作或妊娠分娩**之前，**必须首先完成血浆游离甲氧基肾上腺素（MN/NMN）和/或 24 小时尿甲氧基肾上腺素检测**！
> 2. **一旦确诊或合并嗜铬细胞瘤（Pheochromocytoma），绝对禁止先行甲状腺或甲状旁腺手术！** 必须**优先切除嗜铬细胞瘤**（或在急诊不可推迟时由内分泌科与麻醉科完成严格药物阻滞）。
> 3. **嗜铬细胞瘤术前药物准备硬规范**：
>    - **必须先用 $\alpha$ 受体阻滞剂（如酚苄明 Phenoxybenzamine 或选择性 $\alpha_1$ 阻滞剂多沙唑嗪 Doxazosin / 哌唑嗪 / 特拉唑嗪）至少 7–14 天**，配合高钠饮食与充分液体扩容（防止术后血管床扩张导致顽固性低血压休克）。
>    - **绝对禁止在未充分启动 $\alpha$ 受体阻滞剂前单独使用 $\beta$ 受体阻滞剂（如普萘洛尔、美托洛尔）！** 否则阻断 $\beta_2$ 扩血管作用后会导致无对抗的 $\alpha$ 缩血管效应，诱发致命性高血压危象与急性肺水肿！只有在 $\alpha$ 阻滞充分（血压达标、出现轻度鼻塞或体位性血压变化）后，若仍有反射性心动过速，方可按医嘱加用 $\beta$ 受体阻滞剂。

### 4.2 核心治疗手段、靶向药物与随访安全监测表

| 治疗类别 | 药物 / 术式名称 | 适用综合征与适应症场景 | 常见参考用法（仅照录医嘱，不作推荐） | 核心不良反应与安全监测要点 |
|---|---|---|---|---|
| **高选择性 RET 抑制剂** | **塞普替尼（Selpercatinib / Retevmo）** | `RET` 突变的晚期或转移性甲状腺髓样癌（MTC，成人及儿童，基于 LIBRETTO-001 / LIBRETTO-531 III 期研究） | 体重 `< 50 kg`: `120 mg BID`；`≥ 50 kg`: `160 mg BID` 口服 | - **高血压**（约 35%–40%）：需居家规律监测血压<br>- **肝酶升高（ALT/AST）**：前 3 个月每 2 周查肝功，之后每月查<br>- **QTc 间期延长**：定期复查心电图（ECG）与血钾、血镁、血钙（甲旁减患者尤需纠正低钙！）<br>- 出血风险、口干、水肿、乳糜性腹水（罕见，勿误诊为肿瘤进展） |
| **高选择性 RET 抑制剂** | **普拉替尼（Pralsetinib / Gavreto）** | `RET` 突变的晚期或转移性甲状腺髓样癌（MTC，基于 ARROW 研究） | `400 mg QD` 空腹口服（服药前 2h 至服药后 1h 禁食） | - **骨髓抑制**（中性粒细胞减少、贫血、血小板减少）、**高血压**、**肝酶升高**<br>- **间质性肺病 / 非感染性肺炎（ILD/Pneumonitis）**：出现新发干咳、气促、发热需立即就医排查胸部 CT |
| **多靶点酪氨酸激酶抑制剂（MKI）** | **凡德他尼（Vandetanib / Caprelsa）** | 不可切除局部晚期或转移性有症状/进展性 MTC（靶向 RET / VEGFR2 / EGFR，ZETA 研究） | `300 mg QD` 口服 | - **黑框警示：QTc 间期延长、尖端扭转型室速（Torsades de pointes）与猝死风险**！基线及用药 2–4 周、8–12 周及每 3 个月必查 ECG、血钾、血钙、血镁、TSH；QTcF `> 500 ms` 须暂停用药<br>- 腹泻、皮疹/光敏反应（严格防晒）、高血压 |
| **多靶点酪氨酸激酶抑制剂（MKI）** | **卡博替尼（Cabozantinib / Cometriq）** | 进展性、转移性 MTC（靶向 MET / VEGFR2 / RET，EXAM 研究） | MTC 胶囊剂型标准起始 `140 mg QD`（临床常根据耐受性由医生个体化调整至 `60–100 mg QD`） | - **手足皮肤反应（HFSR）**、腹泻、口腔黏膜炎、高血压、蛋白尿<br>- **消化道穿孔与瘘管（气管食管瘘）、严重出血风险**；择期手术前至少停药 28 天 |
| **生长抑素类似物（SSA）** | **长效奥曲肽（Octreotide LAR / 善龙）**<br>**醋酸兰瑞肽缓释凝胶（Lanreotide Autogel / 索马杜林）** | MEN1 相关胃肠胰神经内分泌肿瘤（GEP-NET，尤其 SSTR 阳性 G1/G2 肿瘤，PROMID / CLARINET 研究）、胃泌素瘤、类癌综合征、垂体生长激素瘤 | - 长效奥曲肽：`20–30 mg` 每 28 天臀部深部肌注<br>- 兰瑞肽缓释凝胶：`120 mg` 每 28 天深部皮下注射 | - **胆囊结石 / 胆泥沉积**（长期使用发生率 20%–50%，随访腹部超声需重点看胆囊）<br>- **血糖双向波动**（抑制胰岛素与胰高血糖素，可能高血糖或低血糖）<br>- 脂肪泻/腹胀（可与医生讨论是否补充胰酶制剂）、心动过缓 |
| **mTOR 抑制剂 / 抗血管 TKI（GEP-NET）** | **依维莫司（Everolimus / 飞尼妥）**<br>**舒尼替尼（Sunitinib / 索坦）**<br>**索凡替尼（Surufatinib / 苏泰达）** | MEN1 相关进展性胰腺神经内分泌肿瘤（pNET）或非胰腺 NET（RADIANT-3/4、SANET 研究） | - 依维莫司：`10 mg QD`<br>- 舒尼替尼：`37.5 mg QD` 连续口服<br>- 索凡替尼：`300 mg QD` | - **依维莫司**：口腔溃疡/口炎（可用不含酒精激素漱口水预防）、**高血糖/高血脂**、**非感染性肺炎（ILD）**、免疫抑制感染风险<br>- **舒尼替尼/索凡替尼**：高血压、蛋白尿、手足综合征、甲状腺功能减退、血细胞减少 |
| **肽受体放射性核素治疗（PRRT）** | **${}^{177}\text{Lu-DOTATATE}$（Lutathera）** | ${}^{68}\text{Ga-DOTATATE PET/CT}$ 证实生长抑素受体（SSTR）阳性的进展性、不可切除或转移性 MEN1 胃肠胰神经内分泌肿瘤（NETTER-1 / NETTER-2 研究） | `7.4 GBq (200 mCi)` 每 8 周静脉输注 1 次，共 4 个周期（输注期间同步静脉滴注赖氨酸/精氨酸肾脏保护液） | - **肾功能保护**：氨基酸输注保护肾小管，常伴恶心呕吐（需强效止吐预处理）<br>- **迟发性骨髓抑制**（血小板、白细胞下降，极少数 MDS/白血病风险）：每周期前后严密查血常规、肌酐与 eGFR |
| **外科手术：预防性/治疗性甲状腺全切术** | **Total Thyroidectomy (± 中央区/侧颈清扫)** | - **预防性甲切**：家系筛查确诊 `RET` 胚系突变的无症状儿童/青少年（按 ATA 最高危/高危/中危密码子及降钙素水平择期）<br>- **治疗性甲切**：临床已确诊 MTC | 必须由经验丰富的甲状腺外科团队实施；**术前必先排除嗜铬细胞瘤**；术后次日即启动**左甲状腺素钠（L-T4 / 优甲乐）生理替代** | - **术后并不需要 TSH 抑制治疗**（MTC 滤泡旁 C 细胞无 TSH 受体，TSH 维持正常参考区间即可，避免医源性甲亢伤骨伤心）<br>- 保护甲状旁腺血供与喉返神经；术后严密监测**校正血钙与 PTH**，警惕低钙手足抽搐 |
| **外科手术：保留皮质肾上腺切除术** | **Cortical-Sparing (Partial) Adrenalectomy** | MEN2 相关单侧或双侧肾上腺嗜铬细胞瘤（因其恶性率低 `< 5%`，而双侧受累率高达 50%–60%） | 术前 7–14 天 $\alpha$ 受体阻滞剂 + 扩容达标后，行腹腔镜/机器人保留正常肾上腺皮质的肿瘤切除术 | - 保留 15%–30% 正常肾上腺皮质可大概率避免终身糖皮质激素依赖与**阿狄森危象（Addisonian crisis）**<br>- 若双侧全切或残余皮质功能不足，需终身补充氢化考的松/氟氢可的松，并随身携带**肾上腺皮质功能不全应激医疗警示卡**（发热/手术/创伤时需将氢化考的松剂量加倍至 2–3 倍） |
| **外科手术：甲状旁腺 3.5 腺体次全切或全切自体移植** | **Subtotal (3.5-Gland) Parathyroidectomy / Total + Forearm Autotransplantation** | MEN1（四腺体弥漫增生）或 MEN2A 原发性甲状旁腺功能亢进（PHPT 伴症状、高血钙、肾结石或骨密度显著下降） | - **MEN1**：标准推荐 **3.5 腺体次全切除 + 经颈双侧胸腺舌叶切除术**（预防胸腺异位甲旁腺复发及高恶性度 MEN1 胸腺类癌），或 4 腺体全切 + 非优势侧前臂肌肉自体移植<br>- **MEN2A**：多切除肉眼肿大腺体 | - 术后早期警惕**骨饥饿综合征（Hungry Bone Syndrome）**与严重低钙血症，需积极补充活性维生素 D（骨化三醇）与钙剂<br>- 若远期高血钙未缓解，可考虑拟钙剂 **西那卡塞（Cinacalcet）** 对症降钙 |

---

## 5. 22 节病种百科大纲（22-Section Disease Primer Outline）

工作台除顶栏「`?` 疾病概要」四段标准弹窗（`definition` → `evidence` → `landscape` → `trend`，严格遵守 36 号规范）外，在知识与专护体系及 `docs/DISEASE-PRIMER.md` 中完整梳理 **22 节多发性内分泌腺瘤病（MEN1/MEN2）临床百科大纲**，并嵌入真实可核查的官方指南与患者组织 URL：

### 第一部分：疾病全景与分子遗传基础（第 1–5 节）
1. **第 1 节 · 什么是多发性内分泌腺瘤病（MEN1 与 MEN2）**：两个截然不同的遗传综合征家族——为什么同叫 MEN，受累器官与致病基因完全不同？（罕见病目录 #51 / 国家目录 #291）
2. **第 2 节 · MEN1 综合征的“3P+”靶腺体图谱**：甲状旁腺（Parathyroid，>90%）、胃肠胰神经内分泌肿瘤（Pancreas/GI，40%–70%）、垂体前叶腺瘤（Pituitary，30%–40%）以及不可忽视的胸腺/支气管 NET 与肾上腺皮质病变。
3. **第 3 节 · MEN2 综合征亚型拆解（MEN2A vs MEN2B）**：经典型 MEN2A、伴皮肤苔藓淀粉样变（CLA，肩背部剧烈瘙痒色素沉着）、伴先天性巨结肠（Hirschsprung 病）、家族性甲状腺髓样癌（FMTC），以及表型独特的 MEN2B（黏膜多发神经瘤、唇舌肥厚、马凡样体型、无痛性便秘/巨结肠）。
4. **第 4 节 · 胚系致病基因解密：`MEN1`（Menin 抑癌蛋白）与 `RET`（酪氨酸激酶受体原癌基因）**：常染色体显性遗传（50% 子代遗传概率）、Knudson 二次打击假说（MEN1 抑癌基因失活）与增益性持续激活突变（RET 原癌基因活化）。
5. **第 5 节 · ATA 2015 `RET` 密码子三级风险分层（Highest / High / Moderate）**：为什么查出 `RET` 突变后必须看清是第几号外显子、哪一个密码子（如 `M918T` vs `C634R/Y` vs `V804M/C618/C620`）？

### 第二部分：核心标志物与影像评估解读（第 6–10 节）
6. **第 6 节 · 降钙素（Calcitonin）与 CEA 双曲线及倍增时间（Doubling Time）**：C 细胞特异性标志物如何指导术前分期与术后复发监测？为什么倍增时间 `> 24 个月` 与 `< 6 个月` 预后意义天差地别？
7. **第 7 节 · 甲状旁腺激素（PTH）与白蛋白校正血钙**：如何用白蛋白校正总血钙？高钙血症引起的反复泌尿系结石、骨量减少与高钙危象如何识别？
8. **第 8 节 · 血浆游离甲氧基肾上腺素（MN/NMN）与 24h 尿 MNs**：为什么查嗜铬细胞瘤首选甲氧基肾上腺素类（Metanephrines）而非传统的随机儿茶酚胺或 VMA？采血与留尿有哪些饮食药物禁忌？
9. **第 9 节 · 垂体激素谱（PRL / IGF-1 / ACTH）与胃肠胰标志物（CgA / 胃泌素 / 空腹胰岛素）**：质子泵抑制剂（PPI，如奥美拉唑）为什么会让 CgA 与胃泌素出现严重假阳性？
10. **第 10 节 · 精准内分泌影像学矩阵**：颈部高频超声、肾上腺薄层 CT/MRI、垂体动态增强 MRI、胰腺多期增强 MRI/EUS（超声内镜）以及核医学分子影像 **${}^{68}\text{Ga-DOTATATE PET/CT}$（SSTR 显像）** 与 **${}^{18}\text{F-DOPA} / {}^{18}\text{F-FDG PET/CT}$** 的各自适用场景。

### 第三部分：外科手术决策与围术期生死红线（第 11–14 节）
11. **第 11 节 · 围术期第一生命铁律：任何手术或分娩前必须先排除并处理嗜铬细胞瘤**：儿茶酚胺风暴的机制、术前 7–14 天 $\alpha$ 受体阻滞剂（酚苄明/多沙唑嗪）+ 高钠扩容标准流程，以及“未充分 $\alpha$ 阻滞前严禁单用 $\beta$ 阻滞剂”的药理红线。
12. **第 12 节 · 儿童与青少年 `RET` 携带者的预防性甲状腺全切术（Prophylactic Thyroidectomy）**：ATA 最高危（1 岁内）、高危（≤5 岁）、中危（5 岁起监测降钙素择期）的手术时间窗与术后左甲状腺素（L-T4）生理替代原则（**无需 TSH 抑制**）。
13. **第 13 节 · 保留肾上腺皮质功能的肾上腺切除术（Cortical-Sparing Adrenalectomy）**：为什么 MEN2 嗜铬细胞瘤优先考虑保留正常皮质？双侧肾上腺术后如何识别肾上腺皮质功能不全与预防阿狄森危象（应激加量法则）？
14. **第 14 节 · MEN1 四腺体增生型甲旁亢的手术艺术**：3.5 腺体次全切除 vs 4 腺体全切 + 前臂自体移植；为什么要同步切除胸腺舌叶（预防 MEN1 胸腺神经内分泌癌）？术后低钙抽搐与骨饥饿综合征如何居家护理？

### 第四部分：内科靶向、核素治疗与症状管理（第 15–18 节）
15. **第 15 节 · 高选择性 RET 抑制剂时代（塞普替尼 Selpercatinib 与普拉替尼 Pralsetinib）**：精准锁死变异 RET 激酶的机制，居家血压、肝酶（ALT/AST）、心电图 QTc 间期与间质性肺炎监测清单。
16. **第 16 节 · 多靶点 TKI（凡德他尼 Vandetanib 与卡博替尼 Cabozantinib）管理**：凡德他尼 QTc 延长与电解质（钾/钙/镁）管理红线；卡博替尼手足皮肤反应、腹泻与防瘘管/出血护理。
17. **第 17 节 · MEN1 胃肠胰神经内分泌肿瘤（GEP-NET）与垂体瘤的内科武器库**：生长抑素类似物（长效奥曲肽/兰瑞肽）与胆结石/血糖监测、依维莫司/舒尼替尼/索凡替尼靶向治疗、${}^{177}\text{Lu-DOTATATE}$ PRRT 肽受体核素治疗，以及泌乳素瘤的多巴胺激动剂（卡麦角林/溴隐亭）管理、胃泌素瘤（卓-艾综合征 ZES）的高剂量 PPI 抑酸与胰岛素瘤的低血糖急救。
18. **第 18 节 · MTC 激素性腹泻与潮红管理**：高水平降钙素引起的顽固性分泌性腹泻如何通过饮食调理、洛哌丁胺、生长抑素类似物或靶向减瘤改善？

### 第五部分：终身随访日历、家系遗传与权威资源（第 19–22 节）
19. **第 19 节 · MEN1 终身年度生化与影像随访日历（从儿童青少年到成年）**：几岁开始查血钙/PTH、泌乳素/IGF-1、空腹血糖/胃泌素/CgA？腹部/垂体 MRI 与胸部 CT 的推荐间隔。
20. **第 20 节 · MEN2 终身年度生化与影像随访日历**：术后降钙素与 CEA 每 6–12 个月复查、自 11 岁（高危/最高危）或 16 岁（中危）起每年必查的血/尿甲氧基肾上腺素（排查嗜铬细胞瘤）与血钙/PTH（排查甲旁亢）。
21. **第 21 节 · 家系级联基因筛查（Cascade Screening）、遗传咨询与三代试管（PGT-M）**：如何温柔且科学地推动父母、兄弟姐妹与子女完成单一位点验证？备孕家庭如何通过胚胎植入前单基因遗传学检测（PGT-M）阻断致病突变向下一代传递？
22. **第 22 节 · 国内外官方临床指南、临床试验与患者支持组织权威名录（Real Official URLs）**：
    - **NCCN Neuroendocrine and Adrenal Tumors Guidelines**: `https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1448`
    - **NCCN Thyroid Carcinoma Guidelines (MTC)**: `https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1470`
    - **ATA 2015 Revised Medullary Thyroid Carcinoma Guidelines (PubMed)**: `https://pubmed.ncbi.nlm.nih.gov/25810047/`
    - **Endocrine Society MEN1 Clinical Practice Guideline (PubMed)**: `https://pubmed.ncbi.nlm.nih.gov/22701019/`
    - **Endocrine Society Pheochromocytoma & Paraganglioma Guideline (PubMed)**: `https://pubmed.ncbi.nlm.nih.gov/24893135/`
    - **Orphanet — Multiple Endocrine Neoplasia Type 1 (ORPHA:652)**: `https://www.orpha.net/en/disease/detail/652`
    - **Orphanet — Multiple Endocrine Neoplasia Type 2 (ORPHA:653)**: `https://www.orpha.net/en/disease/detail/653`
    - **NCI — Multiple Endocrine Neoplasia Type 1 & Parathyroid / Thyroid / NET PDQ**: `https://www.cancer.gov/types/thyroid`
    - **AMEND (Association for Multiple Endocrine Neoplasia Disorders · 国际多发性内分泌腺瘤病患者协会)**: `https://www.amend.org.uk/`
    - **ThyCa (Thyroid Cancer Survivors' Association — Medullary Thyroid Cancer Center)**: `https://www.thyca.org/mtc/`
    - **ClinicalTrials.gov — MEN1 / MEN2 / MTC Official Registry**: `https://clinicaltrials.gov/search?cond=Multiple%20Endocrine%20Neoplasia`

---

## 6. ClinicalTrials.gov API v2 真实临床试验快照统计（2026-11-25）

本工作台已通过 `scripts/fetch-men-trials-2026.mjs` 从 ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）拉取真实多发性内分泌腺瘤病与相关内分泌肿瘤临床试验，并完成健康受试者（`healthyVolunteers === true`）与预防性疫苗研究的 100% 过滤剔除，同步生成 `data/trials.json`、`research/men/` 四件套（`trials.jsonl`、`trials.sqlite`、`manifest.json`、`SUMMARY.md`）与 `research/trials-snapshot.json`：

- **快照日期**：`2026-11-25`（UTC: `2026-11-25T11:13:20.018Z`）
- **去重且剔除健康受试者/预防性疫苗后真实试验总数**：**51 条**（符合 30–80 条黄金区间要求）
- **含中国/港澳台研究中心试验**：**13 条**
- **研究类型分布**：干预性临床试验（`INTERVENTIONAL`）35 条、观察性/自然史登记研究（`OBSERVATIONAL`）15 条、同情用药/扩展获取（`EXPANDED_ACCESS`）1 条
- **5 组检索式命中明细**：
  1. `ctgov-men1` (`Multiple Endocrine Neoplasia Type 1`): API `totalCount = 315`，拉取 50 条
  2. `ctgov-men2` (`Multiple Endocrine Neoplasia Type 2`): API `totalCount = 131`，拉取 50 条
  3. `ctgov-men-general` (`Multiple Endocrine Neoplasia`): API `totalCount = 841`，拉取 50 条
  4. `ctgov-mtc` (`Medullary Thyroid Carcinoma`): API `totalCount = 192`，拉取 50 条
  5. `ctgov-ret-net` (`RET Mutation Solid Tumor`): API `totalCount = 11`，拉取 11 条
- **快照一致性校验**：`node scripts/check-trial-snapshot.mjs .` → `CHECK .../research/men: records=51/51 sourceStatuses=5` → `PASS snapshot consistency: 1 snapshot(s)`。

---

## 7. 给 `@men-builder` 的实现与红线交接清单

1. **全局命名空间与身份契约**：
   - `window.MEN_APP`：在 `scripts/migrate-public.mjs` 与 `public/app.js` 两处必须完全一致使用 `window.MEN_APP`（日志前缀 `[menpal]`）。
   - `lib/identity.js`：`PLUGIN_ID = 'men-main'`、`API_PREFIX = 'men'`、`HOME_DIR = '.dsh-men'`、`DB_FILE = 'men-workbench.sqlite'`、`UI_ENTRY = '/men/index.html'`。
   - `dsh/index.js`：路由前缀 `/men` 与 `/api/men`，包名 `@xyb-community/men-workbench`，`cordis.patch.yml` 使用 `dshHomePath('men')`。
   - **视觉主题色**：建议采用温润的内分泌琥珀青/腺体珊瑚青蓝或翡翠青配色，保留 `public/style.css` 的 `UI-COMPAT-BEGIN...END` 对齐层，**100% 清除所有 CNS/胶质瘤/地塞米松/癫痫/RANO/Vorasidenib/替莫唑胺等底本残留词**。
2. **4 组 8 项核心指标键名（`metric_defs` 与前端 `METRIC_META` 统一）**：
   - `CALCITONIN`：血清降钙素（`pg/mL`，参考 `< 8.4`）
   - `CEA`：癌胚抗原（`ng/mL`，参考 `0.0 – 5.0`）
   - `PTH`：全段甲状旁腺激素（`pg/mL`，参考 `15.0 – 65.0`）
   - `CORRECTED_CA`：白蛋白校正血清钙（`mmol/L`，参考 `2.15 – 2.55`）
   - `PLASMA_FMN`：血浆游离甲氧基肾上腺素类（`pg/mL`，参考 `< 145`）
   - `URINE_24H_MN`：24h 尿甲氧基肾上腺素类（`μg/24h`，参考 `50 – 800`）
   - `PRL_IGF1_INDEX`：血清泌乳素 PRL / IGF-1 轴（`ng/mL`，参考 `4.0 – 23.3`）
   - `CGA`：血清嗜铬粒蛋白 A（`ng/mL`，参考 `0.0 – 100.0`）
3. **关键交互与红线**：
   - `src/client.js`：直接渲染 React `conversation` 节点（严禁 `h(conversation)`），支持 `newSession` + `defaultWorkspace`。
   - 治疗与用药页：顶部与底部均提供 `data-action="add-treatment"` 按钮 + 专科 `<dialog>` 弹窗（支持录入塞普替尼/普拉替尼/凡德他尼/卡博替尼/兰瑞肽/长效奥曲肽/依维莫司/PRRT/预防性甲状腺全切/保留皮质肾上腺切除等，并醒目提示「术前必先查血/尿甲氧基肾上腺素排除嗜铬细胞瘤」），提交后持久化至 SQLite。
   - 临床试验匹配（`lib/trial-match.js` + `dsh/workbench.js`）：读取 `research/men/trials.sqlite`、`research/trials-snapshot.json` 与 `data/trials.json`（51 条真实快照），展示三要素（研究目的 / 给药方式 / 用药方案与关键入排）+ `.tc-score` 评分方块，对健康受试者/预防性疫苗研究执行硬性排除（`pct: 0, tier: '硬性条件不满足'`）并配回归单测。
   - `package.json` `check` 首两项必为：`node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 ≤ 2）。
