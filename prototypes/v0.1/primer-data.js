/* 36 号 · 疾病概要（多发性内分泌腺瘤病 MEN1/MEN2 · 小腺宝 MenPal · 罕见病 #51 / 国家目录 #291）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '多发性内分泌腺瘤病（Multiple Endocrine Neoplasia, MEN1 / MEN2 · 罕见病 #51 / 国家目录 #291）',
  brand: '小腺宝 MenPal',
  updated: '2026-11-25',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '多发性内分泌腺瘤病（MEN）是一组常染色体显性遗传的罕见内分泌肿瘤综合征，核心分为 MEN1 与 MEN2（MEN2A / MEN2B）两大谱系，涉及两个或多个内分泌腺体在不同年龄段先后或同时发生增生或肿瘤。',
      points: [
        'MEN1（11q13 · MEN1 抑癌基因，编码 Menin 蛋白）：经典表现为「3P」靶腺体受累——原发性甲状旁腺功能亢进（PHPT，>90%）、胃肠胰神经内分泌肿瘤（GEP-NET，40%–70%，如胃泌素瘤、胰岛素瘤、无功能胰腺 NET）及垂体前叶腺瘤（Pituitary，30%–40%，以泌乳素瘤最常见），并需关注胸腺/支气管 NET。',
        'MEN2（10q11.2 · RET 原癌基因活化突变）：包括 MEN2A（甲状腺髓样癌 MTC + 嗜铬细胞瘤 Pheo + PHPT，含皮肤苔藓淀粉样变 CLA、先天性巨结肠 HD 及家族性 MTC）与 MEN2B（早发侵袭性 MTC + 嗜铬细胞瘤 + 黏膜神经瘤/马凡样体型）。',
        '围术期第一生命安全铁律：任何 MEN2 患者或 RET 胚系突变携带者在行甲状腺、甲状旁腺或其他手术/分娩前，必须先检测血浆游离甲氧基肾上腺素（MN/NMN）或 24h 尿 MNs 排除嗜铬细胞瘤；确诊合并者须先经 7–14 天 α 受体阻滞剂准备并优先切除嗜铬细胞瘤，未充分 α 阻滞前严禁单用 β 阻滞剂。'
      ],
      sources: [
        {
          org: 'NCCN Clinical Practice Guidelines in Oncology',
          doc: 'Neuroendocrine and Adrenal Tumors & Thyroid Carcinoma (MTC)',
          version: '2024–2025 公开条目',
          original: false,
          secondaryUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1448',
          note: '官方入口（需注册访问原件）'
        },
        {
          org: 'Orphanet Rare Disease Portal',
          doc: 'Multiple Endocrine Neoplasia Type 1 (ORPHA:652) & Type 2 (ORPHA:653)',
          version: '公开条目',
          original: false,
          secondaryUrl: 'https://www.orpha.net/en/disease/detail/652',
          note: '国际罕见病权威疾病百科与编码入口'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台严格依据公开国际与国内权威内分泌指南整理客观字段结构，明确标注来源与原件状态，所有基因报告、ATA 风险分类与多腺体治疗决策均归内分泌科、甲状腺外科及多学科（MDT）主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['NCCN', 'Neuroendocrine and Adrenal Tumors / Thyroid Carcinoma (MTC)', '2024–2025 公开条目', { url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1448', kind: 'hub', text: '官方入口（需自行注册）↗', note: 'NCCN 临床版需在官网注册登录后阅读，本台未随包分发原件' }, '对齐 MEN1/MEN2 多腺体随访、RET 抑制剂、SSA、依维莫司与 PRRT 路径'],
          ['ATA（美国甲状腺学会）', 'Revised ATA Guidelines for Medullary Thyroid Carcinoma', '2015（现行金标准）', { url: 'https://pubmed.ncbi.nlm.nih.gov/25810047/', kind: 'hub', text: 'PubMed 官方摘要入口 ↗', note: 'Wells SA Jr et al., Thyroid 2015' }, '对齐 RET 密码子 Highest/High/Moderate 分类原话、预防性甲切窗口与降钙素/CEA 倍增时间监测'],
          ['Endocrine Society', 'Clinical Practice Guideline for MEN1 & Pheochromocytoma', '2012–2020 更新', { url: 'https://pubmed.ncbi.nlm.nih.gov/22701019/', kind: 'hub', text: 'PubMed 官方摘要入口 ↗', note: 'Thakker RV et al., JCEM；Lenders JW et al., JCEM' }, '对齐 MEN1 3P 年度生化影像日历及术前 α 受体阻滞剂准备与保留皮质肾上腺切除原则'],
          ['ClinicalTrials.gov', 'API v2 离线快照（51 条）', '2026-11-25', { url: 'https://clinicaltrials.gov/search?cond=Multiple%20Endocrine%20Neoplasia', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'ATA',
          doc: 'Revised ATA Guidelines for the Management of Medullary Thyroid Carcinoma',
          version: '2015',
          entry: true,
          url: 'https://pubmed.ncbi.nlm.nih.gov/25810047/',
          note: 'PubMed 官方文献入口'
        },
        {
          org: 'Endocrine Society',
          doc: 'Clinical Practice Guideline for Multiple Endocrine Neoplasia Type 1 (MEN1)',
          version: 'JCEM',
          entry: true,
          url: 'https://pubmed.ncbi.nlm.nih.gov/22701019/',
          note: 'PubMed 官方文献入口'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1448',
        rationale: '严格按照 NCCN、ATA 2015 与 Endocrine Society 公开框架，依次呈现围术期嗜铬细胞瘤安全排查、预防性/治疗性外科手术、高选择性 RET 抑制剂与多靶点 TKI、以及 MEN1 生长抑素类似物/mTOR/PRRT 路径，不作个体排序推荐。'
      },
      intro: 'MEN1/MEN2 强调「终身协同、多学科（MDT）有序干预」：既要把握儿童 RET 携带者预防性甲切与嗜铬细胞瘤先行处理的黄金窗口，也要平衡长期药物安全性与生活质量。',
      points: [
        '外科手术路径：MEN2 按 ATA 密码子分类与降钙素水平把握预防性/治疗性甲状腺全切（术后仅需 L-T4 生理替代，无需 TSH 抑制）；合并嗜铬细胞瘤须经 7–14 天 α 阻滞准备后优先行保留皮质肾上腺切除术；MEN1 甲旁亢多采用 3.5 腺体次全切除 + 胸腺舌叶切除术。',
        '内科靶向与核素路径：RET 突变晚期/转移性 MTC 常用高选择性 RET 抑制剂（塞普替尼 Selpercatinib、普拉替尼 Pralsetinib）或多靶点 TKI（凡德他尼 Vandetanib、卡博替尼 Cabozantinib，严密监测血压、肝酶与 QTc）；MEN1 GEP-NET 常用长效生长抑素类似物（兰瑞肽/长效奥曲肽）、依维莫司/舒尼替尼及 177Lu-DOTATATE PRRT。',
        '4 组 8 项核心监测：MTC C 细胞轴（降钙素 CALCITONIN、CEA）、甲状旁腺钙磷轴（PTH、校正血钙 CORRECTED_CA）、肾上腺嗜铬轴（血浆游离甲氧基肾上腺素 PLASMA_FMN、24h 尿甲氧基肾上腺素 URINE_24H_MN）及 MEN1 垂体与胃肠胰轴（PRL/IGF-1、嗜铬粒蛋白 A CGA）。',
        '以上仅为公开指南中的常见治疗路径与监测框架，不代表任何一项适合你；具体手术次序、药物调量与家系筛查时机需要问你的医生。'
      ],
      sources: [
        {
          org: 'NCCN Clinical Practice Guidelines in Oncology',
          doc: 'Neuroendocrine and Adrenal Tumors & Thyroid Carcinoma (MTC)',
          version: '2024–2025',
          original: false,
          url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1448',
          secondaryUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1448',
          note: 'NCCN 多发性内分泌腺瘤病与甲状腺髓样癌循证路径框架'
        },
        {
          org: 'ThyCa (Thyroid Cancer Survivors Association)',
          doc: 'Medullary Thyroid Cancer & MEN2 Resource Center',
          version: '公开指南汇总',
          original: false,
          url: 'https://www.thyca.org/mtc/',
          secondaryUrl: 'https://www.thyca.org/mtc/',
          note: '甲状腺髓样癌降钙素/CEA 监测与随访支持资源'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与家系全周期照护',
      intro: '近年 MEN1/MEN2 研究聚焦新一代高选择性 RET 抑制剂（克服守门突变与溶剂前沿耐药）、177Lu-DOTATATE 等核素精准诊疗一体化（Theranostics）、Menin 通路靶向探索以及家系一级亲属级联筛查与 PGT-M 三代试管遗传阻断。',
      points: [
        '高选择性 RET 抑制剂与耐药应对：临床试验持续探索更低毒性、更高颅内与耐药位点活性的 RET 抑制剂及免疫联合策略，让更多晚期 MTC 患者获得长期生化缓解。',
        '家系级联筛查与无症状早防：常染色体显性遗传意味着子代与同胞有 50% 携带概率，通过针对性单一位点基因验证与儿童期年度生化随访，可将致命性 MTC 与嗜铬细胞瘤危象转化为可防可控的慢性随访管理。',
        '本台临床试验检索采用「研究目的 / 给药方式 / 用药方案与关键入排」三要素展示，并严格执行健康人群/预防性疫苗红线排除（直接判定「硬性条件不满足」pct: 0）。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Multiple Endocrine Neoplasia / MTC / RET Studies Snapshot (51 Studies)',
          version: 'API v2',
          entry: true,
          url: 'https://clinicaltrials.gov/search?cond=Multiple%20Endocrine%20Neoplasia',
          note: '公开试验检索入口，具体入组资格以研究中心现场核实为准'
        }
      ]
    }
  ]
};
