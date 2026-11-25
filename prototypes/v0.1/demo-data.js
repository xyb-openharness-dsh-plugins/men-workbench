/* 多发性内分泌腺瘤病（MEN1/MEN2 · 小腺宝 MenPal · 罕见病 #51 / 国家目录 #291）演示数据
 * 全部为虚构合成示例（0 患者访谈 · 0 临床审核），用于交互演示与单元测试；
 * 档案 A（林先生）：MEN2A 经典型（RET Exon 11 p.C634R，ATA High），先期 α 阻滞准备后行保留皮质肾上腺切除 + 甲状腺全切，术后塞普替尼靶向随访；
 * 档案 B（苏女士）：MEN1 综合征（MEN1 Exon 2 c.249_252delGTCT），甲旁腺 3.5 腺体次全切 + 胰腺 NET 兰瑞肽联合依维莫司 + 垂体微腺瘤随访。
 */
;(function (global) {
  'use strict'

  var METRIC_GROUPS = [
    { key: 'mtc_axis', title: '甲状腺髓样癌（MTC）C 细胞肿瘤标志物' },
    { key: 'parathyroid_axis', title: '甲状旁腺（PHPT）与钙磷稳态' },
    { key: 'pheo_axis', title: '肾上腺嗜铬细胞瘤（Pheo）儿茶酚胺轴' },
    { key: 'men1_pituitary_net_axis', title: '垂体腺瘤与胃肠胰神经内分泌轴（MEN1）' }
  ]

  var METRIC_DEFS = [
    {
      key: 'CALCITONIN', title: '血清降钙素（Calcitonin, Ctn）', shortTitle: '降钙素 Ctn',
      category: 'mtc_axis', catTitle: '甲状腺髓样癌（MTC）C 细胞肿瘤标志物',
      unit: 'pg/mL', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#0e7490', ctcaeTerm: null,
      refNote: '成人参考：男 < 8.4 / 女 < 5.0 pg/mL（全切术后理想 < 2.0）；需与 CEA 联合观察倍增时间（DT）'
    },
    {
      key: 'CEA', title: '癌胚抗原（CEA）', shortTitle: '癌胚抗原 CEA',
      category: 'mtc_axis', catTitle: '甲状腺髓样癌（MTC）C 细胞肿瘤标志物',
      unit: 'ng/mL', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#1e8fa8', ctcaeTerm: null,
      refNote: '非吸烟成人参考 0.0–5.0 ng/mL；与降钙素双曲线联合追踪，警惕降钙素不升而 CEA 骤升'
    },
    {
      key: 'PTH', title: '全段甲状旁腺激素（iPTH）', shortTitle: '甲状旁腺激素 PTH',
      category: 'parathyroid_axis', catTitle: '甲状旁腺（PHPT）与钙磷稳态',
      unit: 'pg/mL', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#1d8a72', ctcaeTerm: '甲状旁腺功能异常',
      refNote: '常见参考 15.0–65.0 pg/mL；升高伴高钙提示原发性甲旁亢，术后 < 15 需关注甲旁减低钙'
    },
    {
      key: 'CORRECTED_CA', title: '白蛋白校正血清钙（Corrected Ca）', shortTitle: '校正血钙',
      category: 'parathyroid_axis', catTitle: '甲状旁腺（PHPT）与钙磷稳态',
      unit: 'mmol/L', decimals: 2, chartMode: 'curve', changeMode: 'abs',
      color: '#2d7d6b', ctcaeTerm: '高钙血症 / 低钙血症',
      refNote: '常见参考 2.15–2.55 mmol/L；校正公式 = 实测钙 + 0.02×(40 - 白蛋白 g/L)；≥3.50 为高钙危象，<2.00 警惕低钙抽搐'
    },
    {
      key: 'PLASMA_FMN', title: '血浆游离甲氧基肾上腺素类（MN/NMN 主峰值）', shortTitle: '血浆游离 MNs',
      category: 'pheo_axis', catTitle: '肾上腺嗜铬细胞瘤（Pheo）儿茶酚胺轴',
      unit: 'pg/mL', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#b36b12', ctcaeTerm: '儿茶酚胺升高 / 高血压',
      refNote: '参考：游离 MN < 62 / NMN < 145 pg/mL；任何 MEN2 手术或分娩前必查，升高严禁未 α 阻滞先行颈部手术'
    },
    {
      key: 'URINE_24H_MN', title: '24 小时尿甲氧基肾上腺素类总量', shortTitle: '24h 尿 MNs',
      category: 'pheo_axis', catTitle: '肾上腺嗜铬细胞瘤（Pheo）儿茶酚胺轴',
      unit: 'μg/24h', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#c05621', ctcaeTerm: '儿茶酚胺升高',
      refNote: '常见参考 50–800 μg/24h；与血浆游离 MNs 互证，留尿期需规范防腐并记录完整尿量'
    },
    {
      key: 'PRL_IGF1_INDEX', title: '垂体功能轴（血清泌乳素 PRL / IGF-1）', shortTitle: '泌乳素 PRL / IGF-1',
      category: 'men1_pituitary_net_axis', catTitle: '垂体腺瘤与胃肠胰神经内分泌轴（MEN1）',
      unit: 'ng/mL', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#6d5aa6', ctcaeTerm: '高泌乳素血症',
      refNote: '泌乳素参考：女 4.8–23.3 / 男 4.0–15.2 ng/mL；MEN1 垂体腺瘤以泌乳素瘤最常见，同步追踪视野与垂体 MRI'
    },
    {
      key: 'CGA', title: '血清嗜铬粒蛋白 A（CgA）', shortTitle: '嗜铬粒蛋白 A',
      category: 'men1_pituitary_net_axis', catTitle: '垂体腺瘤与胃肠胰神经内分泌轴（MEN1）',
      unit: 'ng/mL', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#4f6b82', ctcaeTerm: null,
      refNote: '常见参考 0.0–100.0 ng/mL；质子泵抑制剂（PPI 如奥美拉唑）可致显著假阳性，复查前需请医生评估是否停用'
    }
  ]

  var TRIAL_SNAPSHOT_META = {
    snapshotDate: '2026-11-25',
    source: 'ClinicalTrials.gov API v2',
    total: 51,
    recruiting: 10,
    chinaCount: 13,
    honestyNote: '登记状态一律「未核实」；是否可入组需人工核对官方登记页与主诊医生核实；健康人群/预防性疫苗试验已做硬性排除。'
  }

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT05830500',
      nctId: 'NCT05830500',
      title: '盐酸安罗替尼胶囊治疗晚期甲状腺髓样癌（MTC）的 IV 期中国多中心研究',
      fullTitle: 'Study of Anlotinib in Patients With Advanced Medullary Thyroid Carcinoma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE4'],
      conditions: ['Medullary Thyroid Carcinoma', 'Multiple Endocrine Neoplasia Type 2'],
      interventions: ['Anlotinib Hydrochloride Capsule'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isMenSpecific: true,
      purposeSummary: '评估口服多靶点抗血管酪氨酸激酶抑制剂安罗替尼在不可切除局部晚期或转移性甲状腺髓样癌患者中的真实世界疗效与安全性。',
      routeSummary: '口服胶囊（连续服药 2 周、停药 1 周，21 天为一周期）',
      regimenSummary: '安罗替尼单药口服；重点核对病理确诊 MTC、基线降钙素/CEA 与血压蛋白尿监测条件。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05830500',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT03157128',
      nctId: 'NCT03157128',
      title: '高选择性 RET 抑制剂塞普替尼（Selpercatinib / LOXO-292）治疗 RET 突变甲状腺髓样癌与实体瘤（LIBRETTO-001）',
      fullTitle: 'A Study of Selpercatinib (LOXO-292) in Participants With Advanced Solid Tumors, RET Fusion-Positive Solid Tumors, and Medullary Thyroid Cancer (LIBRETTO-001)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE1', 'PHASE2'],
      conditions: ['Medullary Thyroid Cancer', 'RET-Mutant Solid Tumor', 'MEN2'],
      interventions: ['Selpercatinib (LOXO-292)'],
      countries: ['China', 'United States', 'Australia', 'Canada', 'Japan'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isMenSpecific: true,
      purposeSummary: '评估高选择性 RET 激酶抑制剂塞普替尼在 RET 突变甲状腺髓样癌（含 MEN2 胚系 RET 突变）患者中的客观缓解率与持久性。',
      routeSummary: '口服胶囊（每日两次 BID 持续给药）',
      regimenSummary: '体重 ≥50kg 为 160mg BID，<50kg 为 120mg BID；需核对 RET 突变检测报告、肝酶及心电图 QTc 基线。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03157128',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT03037385',
      nctId: 'NCT03037385',
      title: '高选择性 RET 抑制剂普拉替尼（Pralsetinib / BLU-667）治疗 RET 突变甲状腺髓样癌与实体瘤（ARROW）',
      fullTitle: 'Phase 1/2 Study of the Highly-selective RET Inhibitor, Pralsetinib (BLU-667), in Participants With Thyroid Cancer, Non-Small Cell Lung Cancer, and Other Advanced Solid Tumors',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'COMPLETED',
      phases: ['PHASE1', 'PHASE2'],
      conditions: ['Medullary Thyroid Cancer', 'RET-Altered Solid Tumors'],
      interventions: ['Pralsetinib (BLU-667)'],
      countries: ['China', 'United States', 'Belgium', 'France', 'United Kingdom'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isMenSpecific: true,
      purposeSummary: '评估普拉替尼在 RET 突变晚期甲状腺髓样癌患者中的肿瘤缓解、生化降钙素/CEA 下降与耐受性。',
      routeSummary: '口服胶囊（400mg 每日一次空腹口服）',
      regimenSummary: '普拉替尼单药口服；重点关注血常规骨髓抑制、血压、肝酶与间质性肺炎监测。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03037385',
      statusNote: 'COMPLETED（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT05554744',
      nctId: 'NCT05554744',
      title: '超声内镜引导细针注射（EUS-FNI）治疗 MEN1 相关胰腺神经内分泌肿瘤（pNET）的中国临床研究',
      fullTitle: 'EUS-FNI for MEN1-related Pancreatic Neuroendocrine Tumors',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'UNKNOWN',
      phases: ['NA'],
      conditions: ['Multiple Endocrine Neoplasia Type 1', 'Pancreatic Neuroendocrine Tumors'],
      interventions: ['EUS-guided fine-needle injection'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isMenSpecific: true,
      purposeSummary: '探索超声内镜微创消融/细针注射在多发 MEN1 相关小胰腺神经内分泌肿瘤中保留胰腺实质功能的可行性与安全性。',
      routeSummary: '超声内镜（EUS）引导下微创介入治疗',
      regimenSummary: '针对确诊 MEN1 且伴胰腺神经内分泌病灶患者；需核对病灶大小、Ki-67 指数与胰管距离。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05554744',
      statusNote: 'UNKNOWN（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT05653869',
      nctId: 'NCT05653869',
      title: '新一代 RET 抑制剂 APS03118 治疗携带 RET 突变或融合的晚期实体瘤（含 MTC）I 期中国研究',
      fullTitle: 'A Study of APS03118 in Advanced Solid Tumors Harboring RET Mutations or Fusions',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE1'],
      conditions: ['RET-Mutated Medullary Thyroid Cancer', 'Advanced Solid Tumors'],
      interventions: ['APS03118'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isMenSpecific: true,
      purposeSummary: '评估新一代高选择性 RET 抑制剂 APS03118（针对溶剂前沿耐药位点）在 RET 突变实体瘤及 MTC 患者中的安全性与初步活性。',
      routeSummary: '口服片剂（剂量递增与队列扩展）',
      regimenSummary: '适用于既往经一代 RET 抑制剂或 MKI 治疗进展的 RET 突变患者；具体入排需核对最新基因检测与心电图。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05653869',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT04216732',
      nctId: 'NCT04216732',
      title: '甲状腺髓样癌（含 MEN2A/MEN2B）自然史与长期随访队列研究',
      fullTitle: 'Natural History of Medullary Thyroid Cancer to Inform Advanced Disease Management',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: [],
      conditions: ['Medullary Thyroid Cancer', 'Multiple Endocrine Neoplasia Type 2'],
      interventions: ['Longitudinal Clinical & Biochemical Follow-up'],
      countries: ['United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isMenSpecific: true,
      purposeSummary: '纵向追踪 MTC 与 MEN2 患者的降钙素/CEA 动力学、嗜铬细胞瘤发生规律及靶向治疗长期生活质量。',
      routeSummary: '非药物干预，定期临床与生化随访登记',
      regimenSummary: '不改变既有临床治疗方案，适合希望参与国际自然史登记的 MTC/MEN2 患者参考。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04216732',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    }
  ]

  var profiles = [
    {
      id: 'men-a',
      name: '林先生（演示 A）',
      ageYears: 34,
      tag: 'MEN2A · RET Exon 11 p.C634R · 塞普替尼随访',
      headline: 'MEN2A 经典型（RET p.C634R，ATA High）；先经 α 阻滞准备行保留皮质右侧肾上腺切除，随后完成甲状腺全切；近期塞普替尼治疗后降钙素由 245 降至 28.4 pg/mL，血/尿 MNs 平稳。',
      anchorDate: '2024-05-12',
      anchorLabel: '嗜铬细胞瘤先行切除与甲状腺全切起点',
      actionPlan: '【医生门诊原话照录】继续塞普替尼 160mg BID 联合左甲状腺素钠 100μg QD 生理替代（维持 TSH 正常范围，不需 TSH 抑制）；每 3 个月复查血清降钙素、CEA、PTH、校正血钙及肝功/心电图 QTc；每年复查血浆游离 MN/NMN 及肾上腺超声/MRI；7 岁女儿（RET p.C634R 携带者，5 岁已完成预防性甲切）每年复查降钙素、TSH 及 11 岁起启动年度嗜铬细胞瘤筛查。',
      isDemo: true,
      genetics: {
        reportDate: '2024-03-18',
        menSyndromeType: 'MEN2A (经典型)',
        germlineGene: 'RET (10q11.2 · 原癌基因)',
        mutationExonCodon: 'RET Exon 11 c.1900T>C (p.C634R) 胚系杂合致病突变',
        ataTierText: 'ATA High（高危密码子 C634 · 医生报告原话照录）',
        subtypeLabel: 'MEN2A · RET Exon 11 p.C634R (ATA High)',
        thyroidectomyStatusText: '已完成甲状腺全切 + 双侧中央区及右侧颈淋巴结清扫；术后左甲状腺素钠 100μg QD 生理替代（无需 TSH 抑制）',
        involvedGlandsText: 'MTC (甲状腺髓样癌 T2N1bM0) + Pheo (右侧肾上腺嗜铬细胞瘤已切) + PHPT (轻度甲旁亢随访中)',
        pheoScreenStatusText: '既往术前排查阳性 → 酚苄明 14 天 α 阻滞扩容后先行保留皮质右侧肾上腺切除；近期血浆游离 MNs 与 24h 尿 MNs 均恢复正常',
        familyCascadeText: '先证者；7 岁女儿单一位点验证阳性（5 岁排除嗜铬细胞瘤后已完成预防性甲状腺全切，目前发育正常）；父母检测阴性提示新发突变',
        testingOrg: '示范中心遗传内分泌实验室（虚构）',
        reportRef: 'GEN-MEN2A-20240318'
      },
      glandImaging: [
        {
          id: 'img-a1', assessedOn: '2024-04-10', modalityLabel: '肾上腺薄层增强 CT', targetGland: '右侧肾上腺',
          lesionSizeMm: 34, sstrUptakeText: '不适用（CT 平扫+三期增强）',
          imagingNoteVerbatim: '【原话】右侧肾上腺见 34mm 类圆形富血供结节，边界清晰，符合嗜铬细胞瘤影像表现；左侧肾上腺形态正常。',
          scanOrg: '示范中心影像科', note: '促成「先处理嗜铬细胞瘤再行甲状腺手术」关键决策'
        },
        {
          id: 'img-a2', assessedOn: '2025-11-15', modalityLabel: '颈部高频超声 + 胸部增强 CT', targetGland: '甲状腺床及纵隔淋巴结',
          lesionSizeMm: 14, sstrUptakeText: '18F-DOPA PET 示上纵隔 14mm 淋巴结轻度摄取',
          imagingNoteVerbatim: '【原话】甲状腺术区未见明确复发；上纵隔见 14mm 淋巴结较前略增大，结合降钙素升至 245 pg/mL，MDT 讨论后启动塞普替尼靶向治疗。',
          scanOrg: '示范中心核医学科', note: '靶向治疗前基线影像'
        },
        {
          id: 'img-a3', assessedOn: '2026-10-20', modalityLabel: '颈部高频超声 + 肾上腺 MRI', targetGland: '纵隔淋巴结与双侧肾上腺',
          lesionSizeMm: 6, sstrUptakeText: '靶病灶长径由 14mm 缩小至 6mm',
          imagingNoteVerbatim: '【原话】上纵隔原 14mm 淋巴结明显缩小至 6mm；右侧肾上腺术后改变，左侧肾上腺未见明确占位。',
          scanOrg: '示范中心影像科', note: '塞普替尼治疗 11 个月复查'
        }
      ],
      treatments: [
        {
          id: 'tr-a1', courseKind: 'adrenalectomy', title: '保留皮质右侧肾上腺切除术',
          regimenText: '术前酚苄明 10mg→30mg BID 联合高钠扩容 14 天达标后，行腹腔镜保留肾上腺皮质右侧嗜铬细胞瘤切除术',
          startDate: '2024-05-12', endDate: '2024-05-12', sessionCount: 1, cycleCount: null,
          cumulativeNote: '围术期血压全程平稳，未发生儿茶酚胺危象；术后晨皮质醇正常，免于激素替代',
          statusText: '已完成', org: '示范中心泌尿外科', note: '严格落实「术前先处理嗜铬细胞瘤」第一安全铁律'
        },
        {
          id: 'tr-a2', courseKind: 'thyroidectomy', title: '甲状腺全切 + 颈淋巴结清扫',
          regimenText: '甲状腺全切 + 双侧中央区（VI 区）及右侧侧颈淋巴结清扫；术后次日起优甲乐（L-T4）100μg QD 生理替代',
          startDate: '2024-06-18', endDate: '2024-06-18', sessionCount: 1, cycleCount: null,
          cumulativeNote: '病理：双侧甲状腺髓样癌 T2N1bM0；术后 TSH 维持在 1.2–2.5 mIU/L（无需 TSH 抑制）',
          statusText: '已完成', org: '示范中心甲状腺外科', note: '术后一过性轻度低钙经短期补钙恢复'
        },
        {
          id: 'tr-a3', courseKind: 'selpercatinib', title: '塞普替尼（Selpercatinib）',
          regimenText: '塞普替尼 160 mg 口服 每日两次（BID）；配合每 3 个月心电图 QTc、肝功 ALT 及居家血压监测',
          startDate: '2025-11-25', endDate: null, sessionCount: null, cycleCount: 12,
          cumulativeNote: '用药 11 个月降钙素由 245 pg/mL 降至 28.4 pg/mL，CEA 由 18.6 降至 4.2 ng/mL，QTcF 438ms',
          statusText: '进行中', org: '示范中心内分泌肿瘤 MDT', note: '偶有轻度口干与血压偏高，氨氯地平 5mg 控制平稳'
        }
      ],
      labs: [
        /* CALCITONIN (pg/mL) */
        { id: 'la-ctn1', metricKey: 'CALCITONIN', date: '2024-04-08', carePhase: '术前排查期', value: 860.0, unit: 'pg/mL', refLow: 0, refHigh: 8.4, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a1', private: false, note: '术前基线显著升高' },
        { id: 'la-ctn2', metricKey: 'CALCITONIN', date: '2024-09-20', carePhase: '术后基线期', value: 68.5, unit: 'pg/mL', refLow: 0, refHigh: 8.4, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a2', private: false, note: '甲状腺全切术后 3 个月明显下降' },
        { id: 'la-ctn3', metricKey: 'CALCITONIN', date: '2025-05-15', carePhase: '术后随访期', value: 132.0, unit: 'pg/mL', refLow: 0, refHigh: 8.4, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a2', private: false, note: '生化缓慢爬坡，医生安排复查倍增时间' },
        { id: 'la-ctn4', metricKey: 'CALCITONIN', date: '2025-11-12', carePhase: 'RET靶向治疗期', value: 245.0, unit: 'pg/mL', refLow: 0, refHigh: 8.4, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a3', private: false, note: '启动塞普替尼前基线' },
        { id: 'la-ctn5', metricKey: 'CALCITONIN', date: '2026-03-18', carePhase: 'RET靶向治疗期', value: 64.2, unit: 'pg/mL', refLow: 0, refHigh: 8.4, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a3', private: false, note: '塞普替尼治疗 4 个月快速回落' },
        { id: 'la-ctn6', metricKey: 'CALCITONIN', date: '2026-10-18', carePhase: 'RET靶向治疗期', value: 28.4, unit: 'pg/mL', refLow: 0, refHigh: 8.4, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a4', private: false, note: '持续低位平稳' },
        /* CEA (ng/mL) */
        { id: 'la-cea1', metricKey: 'CEA', date: '2024-04-08', carePhase: '术前排查期', value: 38.4, unit: 'ng/mL', refLow: 0, refHigh: 5.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a1', private: false, note: '术前基线' },
        { id: 'la-cea2', metricKey: 'CEA', date: '2024-09-20', carePhase: '术后基线期', value: 9.2, unit: 'ng/mL', refLow: 0, refHigh: 5.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a2', private: false, note: '术后显著回落' },
        { id: 'la-cea3', metricKey: 'CEA', date: '2025-11-12', carePhase: 'RET靶向治疗期', value: 18.6, unit: 'ng/mL', refLow: 0, refHigh: 5.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a3', private: false, note: '启动塞普替尼前' },
        { id: 'la-cea4', metricKey: 'CEA', date: '2026-03-18', carePhase: 'RET靶向治疗期', value: 7.5, unit: 'ng/mL', refLow: 0, refHigh: 5.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a3', private: false, note: '同步回落' },
        { id: 'la-cea5', metricKey: 'CEA', date: '2026-10-18', carePhase: 'RET靶向治疗期', value: 4.2, unit: 'ng/mL', refLow: 0, refHigh: 5.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a4', private: false, note: '回落至参考区间内' },
        /* PTH (pg/mL) */
        { id: 'la-pth1', metricKey: 'PTH', date: '2024-04-08', carePhase: '术前排查期', value: 84.0, unit: 'pg/mL', refLow: 15.0, refHigh: 65.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a1', private: false, note: '轻度原发性甲旁亢' },
        { id: 'la-pth2', metricKey: 'PTH', date: '2025-05-15', carePhase: '术后随访期', value: 76.5, unit: 'pg/mL', refLow: 15.0, refHigh: 65.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a2', private: false, note: '无肾结石，定期观察' },
        { id: 'la-pth3', metricKey: 'PTH', date: '2026-10-18', carePhase: 'RET靶向治疗期', value: 72.0, unit: 'pg/mL', refLow: 15.0, refHigh: 65.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a4', private: false, note: '保持平稳' },
        /* CORRECTED_CA (mmol/L) */
        { id: 'la-ca1', metricKey: 'CORRECTED_CA', date: '2024-04-08', carePhase: '术前排查期', value: 2.64, unit: 'mmol/L', refLow: 2.15, refHigh: 2.55, method: '白蛋白校正公式', org: '示范中心检验科', reportId: 'rep-a1', private: false, note: '轻度高钙，多饮水' },
        { id: 'la-ca2', metricKey: 'CORRECTED_CA', date: '2025-05-15', carePhase: '术后随访期', value: 2.52, unit: 'mmol/L', refLow: 2.15, refHigh: 2.55, method: '白蛋白校正公式', org: '示范中心检验科', reportId: 'rep-a2', private: false, note: '正常高限' },
        { id: 'la-ca3', metricKey: 'CORRECTED_CA', date: '2026-10-18', carePhase: 'RET靶向治疗期', value: 2.48, unit: 'mmol/L', refLow: 2.15, refHigh: 2.55, method: '白蛋白校正公式', org: '示范中心检验科', reportId: 'rep-a4', private: false, note: '平稳，电解质正常利于 QTc 安全' },
        /* PLASMA_FMN (pg/mL) */
        { id: 'la-fmn1', metricKey: 'PLASMA_FMN', date: '2024-04-08', carePhase: '术前排查期', value: 386.0, unit: 'pg/mL', refLow: 0, refHigh: 145.0, method: 'LC-MS/MS液质联用', org: '示范中心内分泌检验', reportId: 'rep-a1', private: false, note: '术前筛查阳性（>2.5×ULN），立即暂停甲切先行嗜铬处理' },
        { id: 'la-fmn2', metricKey: 'PLASMA_FMN', date: '2024-06-05', carePhase: '术后基线期', value: 44.0, unit: 'pg/mL', refLow: 0, refHigh: 145.0, method: 'LC-MS/MS液质联用', org: '示范中心内分泌检验', reportId: 'rep-a2', private: false, note: '保留皮质肾上腺切除术后恢复正常，获准行甲状腺手术' },
        { id: 'la-fmn3', metricKey: 'PLASMA_FMN', date: '2025-11-12', carePhase: 'RET靶向治疗期', value: 48.2, unit: 'pg/mL', refLow: 0, refHigh: 145.0, method: 'LC-MS/MS液质联用', org: '示范中心内分泌检验', reportId: 'rep-a3', private: false, note: '年度复查正常' },
        { id: 'la-fmn4', metricKey: 'PLASMA_FMN', date: '2026-10-18', carePhase: 'RET靶向治疗期', value: 46.5, unit: 'pg/mL', refLow: 0, refHigh: 145.0, method: 'LC-MS/MS液质联用', org: '示范中心内分泌检验', reportId: 'rep-a4', private: false, note: '年度复查持续阴性' },
        /* URINE_24H_MN (μg/24h) */
        { id: 'la-umn1', metricKey: 'URINE_24H_MN', date: '2024-04-09', carePhase: '术前排查期', value: 1920, unit: 'μg/24h', refLow: 50, refHigh: 800, method: '24h尿液定量', org: '示范中心内分泌检验', reportId: 'rep-a1', private: false, note: '与血浆游离 MNs 互证嗜铬细胞瘤' },
        { id: 'la-umn2', metricKey: 'URINE_24H_MN', date: '2024-06-06', carePhase: '术后基线期', value: 310, unit: 'μg/24h', refLow: 50, refHigh: 800, method: '24h尿液定量', org: '示范中心内分泌检验', reportId: 'rep-a2', private: false, note: '术后恢复正常' },
        { id: 'la-umn3', metricKey: 'URINE_24H_MN', date: '2026-10-19', carePhase: 'RET靶向治疗期', value: 295, unit: 'μg/24h', refLow: 50, refHigh: 800, method: '24h尿液定量', org: '示范中心内分泌检验', reportId: 'rep-a4', private: false, note: '正常范围' },
        /* PRL_IGF1_INDEX (ng/mL) */
        { id: 'la-prl1', metricKey: 'PRL_IGF1_INDEX', date: '2025-11-12', carePhase: 'RET靶向治疗期', value: 11.2, unit: 'ng/mL', refLow: 4.0, refHigh: 15.2, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a3', private: false, note: 'MEN2 非主要靶腺体，基线正常' },
        { id: 'la-prl2', metricKey: 'PRL_IGF1_INDEX', date: '2026-10-18', carePhase: 'RET靶向治疗期', value: 10.8, unit: 'ng/mL', refLow: 4.0, refHigh: 15.2, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a4', private: false, note: '正常' },
        /* CGA (ng/mL) */
        { id: 'la-cga1', metricKey: 'CGA', date: '2025-11-12', carePhase: 'RET靶向治疗期', value: 62.0, unit: 'ng/mL', refLow: 0, refHigh: 100.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a3', private: false, note: '未服 PPI，正常范围' },
        { id: 'la-cga2', metricKey: 'CGA', date: '2026-10-18', carePhase: 'RET靶向治疗期', value: 54.0, unit: 'ng/mL', refLow: 0, refHigh: 100.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-a4', private: false, note: '正常' }
      ],
      pheoSafetyLogs: [
        {
          id: 'ph-a1', loggedOn: '2024-05-05', bpSystolic: 128, bpDiastolic: 80, heartRateBpm: 84,
          alphaBlockerNote: '酚苄明已服至第 10 天（30mg BID），每日饮水 2.5L + 高钠饮食，站立位血压 116/74 mmHg，轻度鼻塞提示 α 阻滞充分',
          betaGuardConfirmed: 1, paroxysmalFlag: 0,
          preopClearanceNote: '内分泌科与麻醉科联合确认：α 阻滞达标，可安排 5 月 12 日保留皮质肾上腺切除',
          note: '严格遵守未充分 α 阻滞前不单用 β 阻滞剂铁律', private: false
        },
        {
          id: 'ph-a2', loggedOn: '2026-10-18', bpSystolic: 124, bpDiastolic: 78, heartRateBpm: 72,
          alphaBlockerNote: '已停用 α 阻滞剂 2 年；无阵发性头痛、心悸或大汗',
          betaGuardConfirmed: 1, paroxysmalFlag: 0,
          preopClearanceNote: '2026 年度血浆游离 MNs 46.5 pg/mL、24h 尿 MNs 295 μg/24h 均正常，对侧肾上腺 MRI 阴性',
          note: '保留左侧及部分右侧皮质，无需激素替代', private: false
        }
      ],
      calciumParathyroidLogs: [
        {
          id: 'ca-a1', loggedOn: '2026-10-18', correctedCaMmol: 2.48, pthPgMl: 72.0,
          tetanyNumbnessFlag: 0, supplementRegimen: '未额外补钙，每日足量饮水 2000mL',
          kidneyBoneNote: '双肾超声未见结石，骨密度 DXA 正常，轻度 PHPT 继续定期监测',
          org: '示范中心内分泌科', note: '无手足麻木或烦渴多尿', private: false
        }
      ],
      retTkiSafetyLogs: [
        {
          id: 'tk-a1', assessedOn: '2026-03-18', regimenDrugText: '塞普替尼 Selpercatinib 160mg BID',
          qtcMs: 432, altVal: 46, homeBpText: '132/86 mmHg', adverseAlertFlag: 0,
          doseHoldNote: 'ALT 轻度升高至 46 U/L，医生建议继续原剂量并加用氨氯地平 5mg 控制血压',
          org: '示范中心内分泌肿瘤门诊', note: '血钾 4.2、血镁 0.88 mmol/L 均正常', private: false
        },
        {
          id: 'tk-a2', assessedOn: '2026-10-18', regimenDrugText: '塞普替尼 Selpercatinib 160mg BID',
          qtcMs: 438, altVal: 31, homeBpText: '124/78 mmHg', adverseAlertFlag: 0,
          doseHoldNote: '肝酶恢复正常，QTcF < 450ms，维持现方案每 3 个月复查',
          org: '示范中心内分泌肿瘤门诊', note: '无干咳气促或水肿', private: false
        }
      ],
      gepPituitaryLogs: [
        {
          id: 'gp-a1', loggedOn: '2026-10-18', prlOrIgf1Val: 10.8, cgaVal: 54.0,
          ppiWashoutNote: '未服用质子泵抑制剂', ssaMtorNote: '不适用（MEN2A 档案）',
          pituitarySymptomNote: '无垂体症状',
          familyCascadeNote: '7 岁女儿（RET p.C634R）今年复查降钙素 < 2.0 pg/mL，优甲乐按体重微调，11 岁起启动年度血浆 MNs 筛查',
          note: '家系档案已同步记录', private: false
        }
      ],
      meds: [
        { id: 'med-a1', name: '塞普替尼胶囊（Selpercatinib）', schedule: '160 mg 口服 每日两次（早晚固定时间）', since: '2025-11-25', note: '高选择性 RET 抑制剂，监测血压/肝酶/QTc', private: false },
        { id: 'med-a2', name: '左甲状腺素钠片（优甲乐 L-T4）', schedule: '100 μg 早餐前 30–60 分钟空腹口服', since: '2024-06-19', note: '甲状腺全切后生理替代，TSH 维持正常参考区间（无需抑制）', private: false },
        { id: 'med-a3', name: '苯磺酸氨氯地平片', schedule: '5 mg 每日一次口服', since: '2026-03-20', note: '控制塞普替尼相关轻度血压升高', private: false }
      ],
      visitPrep: [
        { id: 'vp-a1', itemKind: 'question', content: '塞普替尼已用满 11 个月，降钙素从 245 降到 28.4 pg/mL、纵隔淋巴结缩至 6mm，后续肝功与心电图 QTc 可以从每 2 个月放宽到每 3 个月复查吗？', sourceRef: '降钙素曲线 + QTc 438ms', selectedForExport: true, addedOn: '2026-11-20', answered: false, private: false },
        { id: 'vp-a2', itemKind: 'question', content: '目前 PTH 72 pg/mL、校正血钙 2.48 mmol/L 且无肾结石，轻度甲旁亢是否继续每年复查即可？', sourceRef: 'PTH 与校正血钙记录', selectedForExport: true, addedOn: '2026-11-20', answered: false, private: false },
        { id: 'vp-a3', itemKind: 'checklist', content: '携带本次 2026-10-18 降钙素/CEA、血浆游离 MNs、心电图 QTc 报告及女儿年度复查单', sourceRef: '复诊必备资料', selectedForExport: true, addedOn: '2026-11-21', answered: false, private: false }
      ],
      feelings: [
        {
          id: 'feel-a1', kind: 'genetic_anxiety', notedOn: '2026-10-25',
          topic: '家系遗传的内疚感（仅自己可见）',
          body: '每次带女儿去抽血查降钙素心里都很愧疚，虽然医生说 5 岁前做了预防性甲切已经把风险降到极低，但夜里还是会反复担心她 11 岁以后的嗜铬细胞瘤筛查。',
          author: '本人', private: true
        }
      ],
      reports: [
        { id: 'rep-a1', title: 'RET 胚系基因检测与术前嗜铬细胞瘤排查报告', kind: '胚系基因检测与ATA分类', reportedOn: '2024-04-08', sourceState: '原件已登记', keyFinding: 'RET Exon 11 p.C634R 杂合突变（ATA High）；血浆游离 MNs 386 pg/mL，确诊右侧嗜铬细胞瘤，先期 α 阻滞处理。', private: false },
        { id: 'rep-a4', title: '2026-10 内分泌肿瘤 MDT 随访全套化验与影像', kind: '内分泌激素与肿瘤标志物', reportedOn: '2026-10-20', sourceState: '原件已登记', keyFinding: '降钙素 28.4 pg/mL，CEA 4.2 ng/mL，血浆游离 MNs 46.5 pg/mL，上纵隔淋巴结缩至 6mm。', private: false }
      ],
      docs: [
        { id: 'doc-a1', name: 'RET_Exon11_C634R_基因检测原件.pdf', docType: '胚系基因报告', docDate: '2024-03-18', state: '已核对', private: false },
        { id: 'doc-a2', name: '2026-10-18_降钙素_CEA_游离MNs_复查单.pdf', docType: '内分泌化验单', docDate: '2026-10-18', state: '已核对', private: false }
      ],
      hospitals: [
        { id: 'h-a1', name: '示范中心医院（虚构）', dept: '内分泌科 / 甲状腺外科 / 泌尿外科 MDT', contact: '每周三上午内分泌肿瘤联合门诊', ver: 1 }
      ],
      savedTrials: ['NCT05830500', 'NCT03157128']
    },
    {
      id: 'men-b',
      name: '苏女士（演示 B）',
      ageYears: 41,
      tag: 'MEN1 · c.249_252delGTCT · 3P 多腺体随访',
      headline: 'MEN1 综合征（MEN1 Exon 2 移码突变）；已完成甲状旁腺 3.5 腺体次全切 + 胸腺舌叶切除，血钙平稳；兰瑞肽联合依维莫司控制胰腺 NET，卡麦角林维持泌乳素微腺瘤稳定。',
      anchorDate: '2024-08-22',
      anchorLabel: '甲状旁腺 3.5 腺体次全切与胰腺 NET 随访起点',
      actionPlan: '【医生门诊原话照录】继续醋酸兰瑞肽缓释凝胶 120mg 每 28 天深部皮下注射 + 依维莫司 10mg QD（配合不含酒精激素漱口水防口炎）；卡麦角林 0.25mg 每周两次控制垂体微腺瘤；复查 CgA/胃泌素前如需评估 PPI 干扰请提前两周沟通；每 6 个月复查 PTH、校正血钙、PRL、CgA 及胰腺增强 MRI，每年复查胸部 CT 筛查胸腺/支气管 NET。',
      isDemo: true,
      genetics: {
        reportDate: '2024-07-10',
        menSyndromeType: 'MEN1',
        germlineGene: 'MEN1 (11q13 · Menin 抑癌基因)',
        mutationExonCodon: 'MEN1 Exon 2 c.249_252delGTCT (p.Ile85Serfs*33) 胚系移码致病突变',
        ataTierText: '不适用（MEN1 综合征，非 RET 基因突变）',
        subtypeLabel: 'MEN1 · Exon 2 c.249_252delGTCT (3P 受累)',
        thyroidectomyStatusText: '不适用（MEN1 非甲状腺髓样癌高危谱系）',
        involvedGlandsText: 'PHPT (甲状旁腺四腺体增生已行 3.5 腺体次全切 + 胸腺舌叶切除) + GEP-NET (多发胰腺 NET G2，SSTR 强阳性) + Pituitary (6mm 泌乳素微腺瘤)',
        pheoScreenStatusText: '不适用常规术前强制门禁（基线血浆游离 MNs 正常）',
        familyCascadeText: '先证者；弟弟已完成 MEN1 单一位点验证为阴性；12 岁儿子拟于近期安排遗传咨询与检测',
        testingOrg: '示范中心遗传内分泌实验室（虚构）',
        reportRef: 'GEN-MEN1-20240710'
      },
      glandImaging: [
        {
          id: 'img-b1', assessedOn: '2025-03-14', modalityLabel: '68Ga-DOTATATE PET/CT', targetGland: '胰腺体尾部及十二指肠',
          lesionSizeMm: 21, sstrUptakeText: '胰尾 21mm 病灶呈强 SSTR 表达（Krenning 4 级），提示对 SSA 及潜在 PRRT 敏感',
          imagingNoteVerbatim: '【原话】胰腺体尾部多发高摄取结节，最大径 21mm，符合 MEN1 相关胰腺神经内分泌肿瘤（pNET G2）；胸腺区术后未见残留。',
          scanOrg: '示范中心核医学科', note: '明确 SSTR 强阳性，启动兰瑞肽 + 依维莫司'
        },
        {
          id: 'img-b2', assessedOn: '2026-09-28', modalityLabel: '胰腺多期增强 MRI + 垂体动态增强 MRI', targetGland: '胰腺与垂体前叶',
          lesionSizeMm: 18, sstrUptakeText: '胰尾靶病灶由 21mm 略缩至 18mm；垂体微腺瘤 5mm 稳定',
          imagingNoteVerbatim: '【原话】胰腺多发 NET 较前略缩小（最大径 18mm）；胆囊见少许胆泥沉积（与 SSA 相关，无胆囊炎）；垂体左侧 5mm 微腺瘤无视交叉受压。',
          scanOrg: '示范中心影像科', note: '提示关注 SSA 长期用药胆囊超声随访'
        }
      ],
      treatments: [
        {
          id: 'tr-b1', courseKind: 'parathyroidectomy', title: '甲状旁腺 3.5 腺体次全切 + 胸腺舌叶切除',
          regimenText: '四腺体探查确认增生，行 3.5 腺体次全切除 + 经颈双侧胸腺舌叶预防性切除；术后短期骨化三醇 + 碳酸钙平稳过渡',
          startDate: '2024-08-22', endDate: '2024-08-22', sessionCount: 1, cycleCount: null,
          cumulativeNote: '血钙由术前 2.94 mmol/L 恢复至 2.34 mmol/L，肾结石未再新发',
          statusText: '已完成', org: '示范中心甲状腺甲状旁腺外科', note: '同步切除胸腺舌叶预防 MEN1 胸腺 NET'
        },
        {
          id: 'tr-b2', courseKind: 'ssa_lanreotide', title: '醋酸兰瑞肽缓释凝胶（Lanreotide）',
          regimenText: '醋酸兰瑞肽 120 mg 每 28 天深部皮下注射；定期复查腹部胆囊超声与空腹血糖',
          startDate: '2025-04-01', endDate: null, sessionCount: null, cycleCount: 20,
          cumulativeNote: '联合依维莫司控制 SSTR 阳性多发胰腺 NET，CgA 稳步回落',
          statusText: '进行中', org: '示范中心神经内分泌肿瘤门诊', note: '注射部位轮换，轻度脂肪泻加服胰酶后缓解'
        },
        {
          id: 'tr-b3', courseKind: 'everolimus', title: '依维莫司（Everolimus）',
          regimenText: '依维莫司 10 mg 每日一次口服；配合地塞米松漱口水预防口腔溃疡，定期查血脂血糖',
          startDate: '2025-07-10', endDate: null, sessionCount: null, cycleCount: 16,
          cumulativeNote: '靶病灶由 21mm 缩至 18mm，无间质性肺炎表现',
          statusText: '进行中', org: '示范中心神经内分泌肿瘤门诊', note: '耐受良好'
        }
      ],
      labs: [
        /* PTH */
        { id: 'lb-pth1', metricKey: 'PTH', date: '2024-07-20', carePhase: '术前排查期', value: 186.0, unit: 'pg/mL', refLow: 15.0, refHigh: 65.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b1', private: false, note: 'MEN1 四腺体甲旁亢术前' },
        { id: 'lb-pth2', metricKey: 'PTH', date: '2024-10-15', carePhase: '术后基线期', value: 38.4, unit: 'pg/mL', refLow: 15.0, refHigh: 65.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b1', private: false, note: '3.5 腺体次全切术后恢复正常' },
        { id: 'lb-pth3', metricKey: 'PTH', date: '2025-09-12', carePhase: 'SSA联合靶向随访期', value: 44.2, unit: 'pg/mL', refLow: 15.0, refHigh: 65.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '维持正常' },
        { id: 'lb-pth4', metricKey: 'PTH', date: '2026-09-26', carePhase: 'SSA联合靶向随访期', value: 46.8, unit: 'pg/mL', refLow: 15.0, refHigh: 65.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '平稳' },
        /* CORRECTED_CA */
        { id: 'lb-ca1', metricKey: 'CORRECTED_CA', date: '2024-07-20', carePhase: '术前排查期', value: 2.94, unit: 'mmol/L', refLow: 2.15, refHigh: 2.55, method: '白蛋白校正公式', org: '示范中心检验科', reportId: 'rep-b1', private: false, note: '中度高钙伴肾结石史，达手术指征' },
        { id: 'lb-ca2', metricKey: 'CORRECTED_CA', date: '2024-10-15', carePhase: '术后基线期', value: 2.26, unit: 'mmol/L', refLow: 2.15, refHigh: 2.55, method: '白蛋白校正公式', org: '示范中心检验科', reportId: 'rep-b1', private: false, note: '术后恢复正常' },
        { id: 'lb-ca3', metricKey: 'CORRECTED_CA', date: '2025-09-12', carePhase: 'SSA联合靶向随访期', value: 2.34, unit: 'mmol/L', refLow: 2.15, refHigh: 2.55, method: '白蛋白校正公式', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '平稳' },
        { id: 'lb-ca4', metricKey: 'CORRECTED_CA', date: '2026-09-26', carePhase: 'SSA联合靶向随访期', value: 2.36, unit: 'mmol/L', refLow: 2.15, refHigh: 2.55, method: '白蛋白校正公式', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '持续平稳' },
        /* PRL_IGF1_INDEX */
        { id: 'lb-prl1', metricKey: 'PRL_IGF1_INDEX', date: '2024-07-20', carePhase: '术前排查期', value: 148.0, unit: 'ng/mL', refLow: 4.8, refHigh: 23.3, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b1', private: false, note: '确诊 6mm 垂体泌乳素微腺瘤' },
        { id: 'lb-prl2', metricKey: 'PRL_IGF1_INDEX', date: '2025-03-14', carePhase: 'SSA联合靶向随访期', value: 36.5, unit: 'ng/mL', refLow: 4.8, refHigh: 23.3, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '卡麦角林治疗后显著回落' },
        { id: 'lb-prl3', metricKey: 'PRL_IGF1_INDEX', date: '2026-09-26', carePhase: 'SSA联合靶向随访期', value: 19.4, unit: 'ng/mL', refLow: 4.8, refHigh: 23.3, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '回落至正常区间' },
        /* CGA */
        { id: 'lb-cga1', metricKey: 'CGA', date: '2025-03-14', carePhase: 'SSA联合靶向随访期', value: 342.0, unit: 'ng/mL', refLow: 0, refHigh: 100.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '排除 PPI 干扰后基线升高，对应胰腺多发 NET' },
        { id: 'lb-cga2', metricKey: 'CGA', date: '2025-11-10', carePhase: 'SSA联合靶向随访期', value: 198.0, unit: 'ng/mL', refLow: 0, refHigh: 100.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '兰瑞肽 + 依维莫司治疗后下降' },
        { id: 'lb-cga3', metricKey: 'CGA', date: '2026-09-26', carePhase: 'SSA联合靶向随访期', value: 134.0, unit: 'ng/mL', refLow: 0, refHigh: 100.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '继续稳步回落' },
        /* CALCITONIN / CEA / PLASMA_FMN / URINE_24H_MN baseline */
        { id: 'lb-ctn1', metricKey: 'CALCITONIN', date: '2026-09-26', carePhase: 'SSA联合靶向随访期', value: 2.1, unit: 'pg/mL', refLow: 0, refHigh: 5.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: 'MEN1 基线正常' },
        { id: 'lb-cea1', metricKey: 'CEA', date: '2026-09-26', carePhase: 'SSA联合靶向随访期', value: 2.4, unit: 'ng/mL', refLow: 0, refHigh: 5.0, method: '化学发光免疫分析', org: '示范中心检验科', reportId: 'rep-b2', private: false, note: '正常' },
        { id: 'lb-fmn1', metricKey: 'PLASMA_FMN', date: '2026-09-26', carePhase: 'SSA联合靶向随访期', value: 38.0, unit: 'pg/mL', refLow: 0, refHigh: 145.0, method: 'LC-MS/MS液质联用', org: '示范中心内分泌检验', reportId: 'rep-b2', private: false, note: '正常' },
        { id: 'lb-umn1', metricKey: 'URINE_24H_MN', date: '2026-09-26', carePhase: 'SSA联合靶向随访期', value: 260, unit: 'μg/24h', refLow: 50, refHigh: 800, method: '24h尿液定量', org: '示范中心内分泌检验', reportId: 'rep-b2', private: false, note: '正常' }
      ],
      pheoSafetyLogs: [
        {
          id: 'ph-b1', loggedOn: '2026-09-26', bpSystolic: 118, bpDiastolic: 74, heartRateBpm: 70,
          alphaBlockerNote: 'MEN1 档案，无嗜铬细胞瘤病史', betaGuardConfirmed: 1, paroxysmalFlag: 0,
          preopClearanceNote: '基线血/尿甲氧基肾上腺素正常', note: '血压平稳', private: false
        }
      ],
      calciumParathyroidLogs: [
        {
          id: 'ca-b1', loggedOn: '2026-09-26', correctedCaMmol: 2.36, pthPgMl: 46.8,
          tetanyNumbnessFlag: 0, supplementRegimen: '维生素 D3 800 IU QD 常规维持，无手足麻木',
          kidneyBoneNote: '双肾超声结石未增大，腰椎骨密度较术前提升 3.2%',
          org: '示范中心内分泌科', note: '3.5 腺体次全切术后 2 年血钙长期稳定', private: false
        }
      ],
      retTkiSafetyLogs: [
        {
          id: 'tk-b1', assessedOn: '2026-09-26', regimenDrugText: '依维莫司 10mg QD（mTOR 抑制剂）',
          qtcMs: 416, altVal: 24, homeBpText: '118/74 mmHg', adverseAlertFlag: 0,
          doseHoldNote: '空腹血糖 5.8 mmol/L，甘油三酯正常，口腔黏膜完整无溃疡',
          org: '示范中心神经内分泌肿瘤门诊', note: '坚持每日预防性漱口', private: false
        }
      ],
      gepPituitaryLogs: [
        {
          id: 'gp-b1', loggedOn: '2026-09-26', prlOrIgf1Val: 19.4, cgaVal: 134.0,
          ppiWashoutNote: '抽血查 CgA 前已与医生确认停用奥美拉唑 14 天（改用铝碳酸镁临时护胃），排除假阳性干扰',
          ssaMtorNote: '兰瑞肽第 20 针后超声提示少许胆泥，无腹痛发热；空腹血糖 5.8 mmol/L 平稳',
          pituitarySymptomNote: '视力视野正常，无头痛溢乳',
          familyCascadeNote: '弟弟 MEN1 检测阴性；计划寒假带 12 岁儿子做遗传咨询',
          note: '多腺体随访节奏清晰', private: false
        }
      ],
      meds: [
        { id: 'med-b1', name: '醋酸兰瑞肽缓释凝胶（索马杜林）', schedule: '120 mg 每 28 天深部皮下注射', since: '2025-04-01', note: '监测胆囊超声与血糖', private: false },
        { id: 'med-b2', name: '依维莫司片（飞尼妥）', schedule: '10 mg 每日一次口服', since: '2025-07-10', note: '预防性漱口防口炎，监测血脂血糖与肺部症状', private: false },
        { id: 'med-b3', name: '卡麦角林片（多巴胺激动剂）', schedule: '0.25 mg 每周两次口服', since: '2024-08-01', note: '控制垂体泌乳素微腺瘤', private: false }
      ],
      visitPrep: [
        { id: 'vp-b1', itemKind: 'question', content: '本次腹部 MRI 提示胆囊少许胆泥但无腹痛，继续兰瑞肽 120mg q28d 是否需要加用熊去氧胆酸或缩短超声间隔？', sourceRef: '2026-09-28 影像原话', selectedForExport: true, addedOn: '2026-11-18', answered: false, private: false },
        { id: 'vp-b2', itemKind: 'question', content: '胰腺 NET 病灶 SSTR 强阳性（Krenning 4 级），如果后续进展，177Lu-DOTATATE PRRT 核素治疗在什么节点纳入备选？', sourceRef: '68Ga-DOTATATE PET', selectedForExport: true, addedOn: '2026-11-18', answered: false, private: false }
      ],
      feelings: [
        {
          id: 'feel-b1', kind: 'feel', notedOn: '2026-10-02',
          topic: '多科室挂号的疲惫（仅自己可见）',
          body: 'MEN1 要同时看内分泌、胰腺外科、神经外科和核医学，每次把不同科室的化验单整理到一起都很耗神，希望以后复诊能把所有曲线印在一页纸上带给医生。',
          author: '本人', private: true
        }
      ],
      reports: [
        { id: 'rep-b1', title: 'MEN1 胚系基因检测与甲状旁腺 3.5 腺体次全切小结', kind: '胚系基因检测与ATA分类', reportedOn: '2024-08-25', sourceState: '原件已登记', keyFinding: 'MEN1 Exon 2 c.249_252delGTCT 移码突变；术后血钙由 2.94 降至 2.26 mmol/L，同步切除胸腺舌叶。', private: false },
        { id: 'rep-b2', title: '2026-09 MEN1 3P 多腺体年度影像与生化复查', kind: '多腺体影像与核医学PET', reportedOn: '2026-09-28', sourceState: '原件已登记', keyFinding: 'PTH 46.8、校正血钙 2.36、PRL 19.4、CgA 134；胰尾 NET 18mm、垂体微腺瘤 5mm 均稳定。', private: false }
      ],
      docs: [
        { id: 'doc-b1', name: 'MEN1_Exon2_胚系基因报告.pdf', docType: '胚系基因报告', docDate: '2024-07-10', state: '已核对', private: false },
        { id: 'doc-b2', name: '2026-09-28_胰腺垂体MRI与68GaPET摘要.pdf', docType: '影像报告', docDate: '2026-09-28', state: '已核对', private: false }
      ],
      hospitals: [
        { id: 'h-b1', name: '示范中心医院（虚构）', dept: '内分泌科 / 神经内分泌肿瘤 MDT', contact: '每周四下午多学科随访门诊', ver: 1 }
      ],
      savedTrials: ['NCT05554744']
    }
  ]

  global.DEMO_DATA = {
    TODAY: '2026-11-25',
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
