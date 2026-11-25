# 小腺宝 · 多发性内分泌腺瘤病工作台 (MEN1/MEN2)

面向多发性内分泌腺瘤病（MEN1/MEN2 · 小腺宝 MenPal · 罕见病 #51 / 国家目录 #291）患者与照护者的本机优先工作台：RET/MEN1 基因分型与预防性甲状腺切除时机、降钙素/CEA/PTH/血钙/甲氧基肾上腺素类等 4 组 8 项指标与一图秀、Selpercatinib/Vandetanib/SSA/PRRT 治疗历程与多学科随访专护。

## 疾病概要

### 1. 定义

多发性内分泌腺瘤病（Multiple Endocrine Neoplasia, **MEN1 / MEN2**；罕见病 #51 / 国家目录 #291）是一组常染色体显性遗传的罕见内分泌肿瘤综合征：
- **MEN1（`MEN1` 抑癌基因 / 11q13）**：经典表现为甲状旁腺功能亢进（PHPT，>90%）、胃肠胰神经内分泌肿瘤（GEP-NET，40%–70%）及垂体前叶腺瘤（30%–40%）“3P”多腺体受累，并需关注胸腺/支气管 NET。
- **MEN2（`RET` 原癌基因 / 10q11.2）**：含 MEN2A 与 MEN2B，以甲状腺髓样癌（MTC）、肾上腺嗜铬细胞瘤（Pheo）及原发性甲旁亢（PHPT）为特征。

### 2. 医学资料规范和指南情况

本工作台参考 NCCN Neuroendocrine and Adrenal Tumors / Thyroid Carcinoma (MTC) 指南、ATA 2015 甲状腺髓样癌修订指南、Endocrine Society MEN1 与嗜铬细胞瘤临床实践指南及中华医学会内分泌学分会中国专家共识整理客观字段（当前 `0 患者访谈 / 0 临床审核`），完整指南出处与 22 节病种百科见 [docs/CLINICAL_SPEC.md](docs/CLINICAL_SPEC.md) 与顶栏「`?` 疾病概要」弹窗。

### 3. 目前治疗全景概要

- **围术期第一安全铁律**：任何 MEN2 患者在行甲状腺、甲状旁腺或其他手术/分娩前，必须先检测血浆游离甲氧基肾上腺素（MN/NMN）或 24h 尿 MNs 排除嗜铬细胞瘤；确诊合并者须先经 7–14 天 $\alpha$ 受体阻滞剂准备并优先行保留皮质肾上腺切除术，未充分 $\alpha$ 阻滞前严禁单用 $\beta$ 阻滞剂。
- **外科与内科靶向路径**：包括儿童 `RET` 携带者预防性甲状腺全切（术后 L-T4 生理替代，无需 TSH 抑制）、甲状旁腺 3.5 腺体次全切 + 胸腺舌叶切除、高选择性 RET 抑制剂（塞普替尼 Selpercatinib、普拉替尼 Pralsetinib）、多靶点 TKI（凡德他尼 Vandetanib、卡博替尼 Cabozantinib）、长效生长抑素类似物（兰瑞肽/长效奥曲肽）、依维莫司/舒尼替尼及 ${}^{177}\text{Lu-DOTATATE}$ PRRT。

### 4. 发展趋势

当前临床研究聚焦新一代克服耐药位点的高选择性 RET 抑制剂、核素诊疗一体化（PRRT）、微创内镜干预以及家系一级亲属级联筛查与三代试管（PGT-M）遗传阻断。本台已纳入 ClinicalTrials.gov API v2 51 条真实临床试验快照（已 100% 排除健康受试者/预防性疫苗研究）。

> 诚实声明：当前版本为 `0 患者访谈 / 0 临床审核`，所有演示数据均为虚构合成示例，工作台仅作病历原话归档与复诊沟通准备，不作诊断、不推算风险分级、不推荐处方用药。

## 开发顺序

先共创SPEC和候选数据关系，再交付HTML交互工作台；由用户确认对应版本/模块后，复核SCHEMA/API并实现生产功能。确认记录见docs/PROTOTYPE-REVIEW.md；模型不依赖前端Tab/流程。模板骨架不是业务已确认。

## 当前能力

- 一个 DSH 工作台注册、认证的健康接口、版本展示与标准/大字切换。
- 已明确选择布局：business-first。business-first 使用 customFrame；模板不创建会话或复制聊天。需要 AI 协助时按官方合同接入原生 conversation 和会话管理。
- 无业务数据库、无演示患者、无真实密钥；所有业务页按确认 spec 逐项实现。

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop；采用 SQLite 时另核验 node:sqlite 版本条件。宿主 peers 的范围仅是模板基线，请与目标 Desktop 实际依赖核对。

```bash
npm install
npm run check
npm run pack:check
npm pack
```

`npm run check` 只保证"能装"（语法 + 装包合同），第一天就该是绿的。`npm run audit` 管"还是不是家族里的一员"：版本三处一致、`lib/layout.js` 面板参数单一来源、检查链完整、文档与密钥卫生，**只看代码与文件，不看文档自述**。新项目刚生成时 audit 必然有 fail，那是待办清单；交付/发布前必须清零，存在 fail 不得发布（`npm run release:check` 一次跑完两者）。

跑的时间点：**每次改完**跑 `check`；**G2 原型确认后、写业务代码前**先跑一次 `audit`（这时缺的多是 `lib/layout.js`、`VERSION` 这类结构，越早补越便宜）；**交付/装机前**必须跑 `release:check`；**发布或投稿前**把 `npm run audit --json` 的 `xx/xx 通过 · N 失败 · M 待人工` 抄进 `docs/RELEASE.md` 的「家族一致性」一行。`✗` 是结构缺口（补齐，或在 `docs/DEV-REQUIREMENTS-<日期>.md` 写明偏离理由并由用户确认），`!` 是需人工判断的项（逐条给「已人工确认 / 确实没有」）。

`npm install` 可能按 npm 策略解析 peer；勿为消警告重复打包宿主 runtime。客户端本身是单文件；引入 TS/组件库后需添加构建步骤并保留单文件导出。

本地安装入口以当前 Desktop/CLI 帮助为准。安装后按 [docs/06-VALIDATION-AND-RELEASE.md](docs/06-VALIDATION-AND-RELEASE.md) 与官方自测完成真实 UI 验收，并填写 [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)。静态检查不代表已加载。

Logo 来源与使用限制见 assets/README.md。许可证、作者、仓库/发布策略由本项目维护者确认后填写；模板默认为 private/UNLICENSED。

感谢小x宝社区、DataElement 社区，以及 sam / hhx / 繁华的 ❤️ 贡献。

初始化来源记录见 `.dsh-wb-starter.json`。更新社区脚手架不会覆盖本项目；需要升级时先用相同确认配置在临时目录生成，再审阅差异。CLI 用法见 [docs/CLI-GIT.md](docs/CLI-GIT.md)。

## HTML先行与数据演进

业务开发前先交付HTML交互工作台原型、实际预览并由用户确认版本/hash和范围。数据设计先区分领域事实、流程状态和页面读模型，走查前端/流程变化、兼容与迁移；原型对象不直接作为表。见[规范](docs/14-HTML-AND-DATA-CONTRACT.md)。
