/* 多发性内分泌腺瘤病（MEN1/MEN2 · 小腺宝 MenPal · 罕见病 #51 / 国家目录 #291）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患者/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 多发性内分泌腺瘤病数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分级/分期推算类、危险度类或入选资格类列名；
 *   B. MEN1/MEN2 胚系基因突变（RET/MEN1 外显子密码子）与 ATA 2015 分类原话仅在原文照录字段保存，工作台绝不推算；
 *   C. 降钙素、CEA、PTH、校正血钙、血浆游离甲氧基肾上腺素、24h 尿甲氧基肾上腺素、PRL/IGF-1 与 CgA 仅存客观数值与自带参考区间，不作自动判定；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 MEN2A RET p.C634R 塞普替尼随访 / MEN1 3P 多腺体兰瑞肽联合依维莫司随访）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 首次手术或靶向/生长抑素启治锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「保留皮质肾上腺+甲状腺全切术后与塞普替尼随访起点」「甲状旁腺次全切与胰腺NET随访起点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- mtc_axis / parathyroid_axis / pheo_axis / men1_pituitary_net_axis
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（数值平滑曲线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct（肿瘤标志物/激素百分比） / abs（校正血钙绝对差值）
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE v5.0 条目（如 高钙血症 / 低钙血症 / 高血压），无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

/* 内分泌与肿瘤标志物时序：可比组 = care_phase + method + org + unit，不做跨组合并 */
CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 术前排查期 / 术后基线期 / RET靶向治疗期 / SSA联合靶向随访期 / 长期年度随访期
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本，与 value 可并存或二选一
  unit          TEXT,
  ref_low       REAL,            -- 本张检验单自带参考下限
  ref_high      REAL,            -- 本张检验单自带参考上限
  method        TEXT,            -- 化学发光免疫分析 / LC-MS/MS液质联用 / 白蛋白校正公式 / 24h尿液定量
  org           TEXT,            -- 检验机构或「本人自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、多发性内分泌腺瘤病专属临床实体（7） ---------- */

/* 1. MEN1/MEN2 分子遗传分型、胚系突变位点、ATA 分类原话与受累靶腺体矩阵 */
CREATE TABLE IF NOT EXISTS men_genetics (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  report_date               TEXT,            -- 基因检测/内分泌多学科报告日期
  men_syndrome_type         TEXT NOT NULL,   -- MEN1 / MEN2A (经典型) / MEN2B (MEN3) / FMTC / 家系无症状携带者
  germline_gene             TEXT NOT NULL,   -- RET (10q11.2) / MEN1 (11q13) / CDKN1B (MEN4)
  mutation_exon_codon       TEXT,            -- 如 RET Exon 11 p.C634R / MEN1 Exon 2 c.249_252delGTCT（报告原话）
  ata_tier_text             TEXT,            -- ATA 2015 RET 密码子分类病历原话（如 ATA High / Highest / Moderate；MEN1 填不适用）
  thyroidectomy_status_text TEXT,            -- 预防性/治疗性甲状腺全切及术后 L-T4 生理替代状态原话
  involved_glands_text      TEXT,            -- 已确诊或监测中的受累靶腺体组合（MTC / Pheo / PHPT / Pituitary / GEP-NET / Thymic）
  pheo_screen_status_text   TEXT,            -- 术前嗜铬细胞瘤排查状态原话（严禁未排查先行颈部手术）
  family_cascade_text       TEXT,            -- 一级亲属级联筛查与 PGT-M 遗传咨询状态原话
  testing_org               TEXT,
  report_ref                TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 2. 多腺体影像与核医学分子影像随访记录（颈部超声 / 肾上腺 CT-MRI / 垂体 MRI / 胰腺 MRI-EUS / 68Ga-DOTATATE PET） */
CREATE TABLE IF NOT EXISTS gland_imaging_assessments (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on           TEXT NOT NULL,
  modality_label        TEXT NOT NULL,   -- 颈部高频超声 / 肾上腺薄层CT / 垂体动态增强MRI / 胰腺多期MRI / 68Ga-DOTATATE PET-CT
  target_gland          TEXT NOT NULL,   -- 甲状腺及颈部淋巴结 / 肾上腺 / 甲状旁腺 / 胰腺及胃肠 / 垂体 / 纵隔胸腺
  lesion_size_mm        REAL,            -- 主要靶病灶最大径（mm），无则 NULL
  sstr_uptake_text      TEXT,            -- 68Ga-DOTATATE 显像摄取或影像原话摘录
  imaging_note_verbatim TEXT,            -- 影像科/核医学科报告原话照录（不自动判定进展）
  scan_org              TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 3. 手术（预防性甲切/保留皮质肾上腺切除/甲旁腺3.5腺体次全切）与靶向/SSA/PRRT 治疗历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- thyroidectomy / adrenalectomy / parathyroidectomy / selpercatinib / pralsetinib / vandetanib / cabozantinib / ssa_lanreotide / everolimus / prrt_lu177 / cabergoline / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道，如 保留皮质肾上腺切除 / 甲状腺全切 / 塞普替尼 / 兰瑞肽+依维莫司）
  regimen_text     TEXT,              -- 完整方案或术式原话（如 Selpercatinib 160mg BID；Lanreotide 120mg q28d 深部皮下）
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  session_count    INTEGER,           -- PRRT 周期数或手术次序（无则 NULL）
  cycle_count      INTEGER,           -- 靶向或生长抑素注射周期数
  cumulative_note  TEXT,              -- 术前 α 阻滞剂准备/术后 L-T4 替代或累积剂量备注
  status_text      TEXT,              -- 已完成 / 进行中 / 计划中 / 维持随访中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 嗜铬细胞瘤安全排查与术前 α 受体阻滞剂准备日志（围术期第一生命铁律） */
CREATE TABLE IF NOT EXISTS pheo_safety_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on              TEXT NOT NULL,
  bp_systolic            INTEGER,         -- 收缩压（mmHg）
  bp_diastolic           INTEGER,         -- 舒张压（mmHg）
  heart_rate_bpm         INTEGER,         -- 心率（次/分）
  alpha_blocker_note     TEXT,            -- α 受体阻滞剂（酚苄明/多沙唑嗪）剂量、天数与高钠扩容记录
  beta_guard_confirmed   INTEGER DEFAULT 1, -- 已核对「未充分 α 阻滞前严禁单用 β 阻滞剂」（1 是 / 0 待核对）
  paroxysmal_flag        INTEGER DEFAULT 0, -- 是否出现阵发性头痛、心悸、大汗或血压骤升（0 否 / 1 是）
  preop_clearance_note   TEXT,            -- 拟手术/分娩前血尿甲氧基肾上腺素排查结论原话
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* 5. 甲状旁腺与血钙稳态日志（术前高钙防结石 / 术后低钙抽搐与骨饥饿综合征） */
CREATE TABLE IF NOT EXISTS calcium_parathyroid_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on              TEXT NOT NULL,
  corrected_ca_mmol      REAL,            -- 白蛋白校正血钙（mmol/L）
  pth_pg_ml              REAL,            -- 全段 PTH（pg/mL）
  tetany_numbness_flag   INTEGER DEFAULT 0, -- 是否出现手足口周麻木/抽搐（低钙警示，0 否 / 1 是）
  supplement_regimen     TEXT,            -- 骨化三醇、碳酸钙/柠檬酸钙或西那卡塞医嘱备注
  kidney_bone_note       TEXT,            -- 泌尿系结石超声、24h 尿钙及双能骨密度（DXA）随访备注
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* 6. RET 靶向药与多靶点 TKI 安全监测日志（血压 / 肝酶 / QTc / 腹泻 / 间质性肺炎） */
CREATE TABLE IF NOT EXISTS ret_tki_safety_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on            TEXT NOT NULL,
  regimen_drug_text      TEXT,            -- 塞普替尼 Selpercatinib / 普拉替尼 Pralsetinib / 凡德他尼 Vandetanib / 卡博替尼 Cabozantinib
  qtc_ms                 INTEGER,         -- 心电图 QTcF 间期（ms）
  alt_val                REAL,            -- 谷丙转氨酶 ALT（U/L）
  home_bp_text           TEXT,            -- 居家血压均值（如 126/82 mmHg）
  adverse_alert_flag     INTEGER DEFAULT 0, -- 是否出现 QTc>500ms、新发干咳气促、明显黄疸或严重腹泻（0 否 / 1 是）
  dose_hold_note         TEXT,            -- 医生关于暂停/减量、补钾补镁或对症止泻原话
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* 7. MEN1 胃肠胰 NET、垂体瘤与家系级联筛查日志 */
CREATE TABLE IF NOT EXISTS gep_pituitary_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on              TEXT NOT NULL,
  prl_or_igf1_val        REAL,            -- 血清泌乳素 PRL 或 IGF-1（ng/mL）
  cga_val                REAL,            -- 嗜铬粒蛋白 A CgA（ng/mL）
  ppi_washout_note       TEXT,            -- 查 CgA/胃泌素前是否按医嘱评估 PPI（奥美拉唑等）干扰备注
  ssa_m_tor_note         TEXT,            -- 兰瑞肽/长效奥曲肽胆囊超声与血糖波动、依维莫司口炎防护记录
  pituitary_symptom_note TEXT,            -- 视野、头痛、泌乳/月经或低血糖/反酸症状自评
  family_cascade_note    TEXT,            -- 子代/同胞 RET 或 MEN1 基因验证及年度生化筛查进度
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

/* 私密与心理感受日志（缺省 is_private=1，强隔离） */
CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / genetic_anxiety / preop_stress / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 家系遗传内疚与子代筛查焦虑 / 复查降钙素与影像前紧张 / 多科室奔波疲惫 / 照护沟通
  body          TEXT NOT NULL,
  author        TEXT,            -- 本人 / 家属
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 复诊准备条目与问题清单 */
CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 降钙素倍增时间 / 术前嗜铬细胞瘤排查 / PPI 对 CgA 影响）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* 临床试验匹配线索与本地收藏（pct 只在展示层计算） */
CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,          -- JSON 数组：逐条判据三态证据链
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

/* 患者/照护者看法（恒不为结论） */
CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（8） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 胚系基因检测与ATA分类 / 内分泌激素与肿瘤标志物 / 多腺体影像与核医学PET / 外科手术与MDT小结
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0, -- 核对采用才置 1；未采用不进事实层
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_men_genetics_profile ON men_genetics(profile_key, report_date);
CREATE INDEX IF NOT EXISTS idx_gland_imaging_profile ON gland_imaging_assessments(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_pheo_safety_profile ON pheo_safety_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_calcium_pth_profile ON calcium_parathyroid_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_ret_tki_safety_profile ON ret_tki_safety_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_gep_pituitary_profile ON gep_pituitary_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
