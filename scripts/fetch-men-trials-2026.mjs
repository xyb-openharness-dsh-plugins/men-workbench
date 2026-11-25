#!/usr/bin/env node
/**
 * fetch-men-trials-2026.mjs
 *
 * 从 ClinicalTrials.gov API v2 拉取真实多发性内分泌腺瘤病（MEN1 / MEN2）与相关内分泌肿瘤
 * （Multiple Endocrine Neoplasia Type 1 / Type 2 / Medullary Thyroid Carcinoma / RET-mutant Neuroendocrine Tumor）
 * 临床试验快照，过滤排除纯健康受试者及预防性疫苗研究，生成：
 *   - research/men/trials.jsonl
 *   - research/men/trials.sqlite
 *   - research/men/manifest.json
 *   - research/men/SUMMARY.md
 *   - research/trials-snapshot.json
 *   - data/trials.json
 *
 * 用法：node scripts/fetch-men-trials-2026.mjs
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(ROOT, 'research', 'men')
const SNAPSHOT_JSON = join(ROOT, 'research', 'trials-snapshot.json')
const DATA_DIR = join(ROOT, 'data')
const DATA_TRIALS_JSON = join(DATA_DIR, 'trials.json')

const SNAPSHOT_DATE = new Date().toISOString().slice(0, 10)
const RETRIEVED_AT = new Date().toISOString()

const QUERIES = [
  { id: 'ctgov-men1', query: 'Multiple Endocrine Neoplasia Type 1', pageSize: 50, maxPages: 1 },
  { id: 'ctgov-men2', query: 'Multiple Endocrine Neoplasia Type 2', pageSize: 50, maxPages: 1 },
  { id: 'ctgov-men-general', query: 'Multiple Endocrine Neoplasia', pageSize: 50, maxPages: 1 },
  { id: 'ctgov-mtc', query: 'Medullary Thyroid Carcinoma', pageSize: 50, maxPages: 1 },
  { id: 'ctgov-ret-net', query: 'RET Mutation Solid Tumor', pageSize: 40, maxPages: 1 },
]

const RELEVANT_MEN_RE =
  /multiple\s+endocrine\s+neoplasia|\bmen\s*1\b|\bmen\s*2[ab]?\b|\bmen1\b|\bmen2[ab]?\b|medullary\s+thyroid|\bmtc\b|pheochromocytoma|paraganglioma|parathyroid|pituitary\s+adenoma|gastroenteropancreatic|pancreatic\s+neuroendocrine|\bpnet\b|\bgep-?net\b|neuroendocrine\s+tumou?r|ret\s+(?:mutation|mutant|altered|fusion|proto-?oncogene|inhibitor)|selpercatinib|pralsetinib|vandetanib|cabozantinib|lanreotide|octreotide|lutetium|everolimus|sunitinib|calcitonin|menin/i

const PROPHYLACTIC_VACCINE_RE =
  /\b(prophylactic|preventive)\s+vaccine\b|\bhealthy\s+volunteers?\s+only\b|\bnormal\s+healthy\s+subjects\b|\binfluenza\s+vaccine\b|\bsars-cov-2\s+vaccine\b/i

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex')
}

async function fetchQuery({ id, query, pageSize, maxPages = 1 }) {
  const allStudies = []
  let nextPageToken = null
  let totalCount = 0
  let page = 0

  while (page < maxPages) {
    const url = new URL('https://clinicaltrials.gov/api/v2/studies')
    url.searchParams.set('query.cond', query)
    url.searchParams.set('pageSize', String(pageSize))
    url.searchParams.set('countTotal', 'true')
    if (nextPageToken) url.searchParams.set('pageToken', nextPageToken)

    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json', 'User-Agent': 'MenPal-Workbench/0.1.0' },
    })
    if (!res.ok) {
      throw new Error(`ClinicalTrials.gov API v2 HTTP ${res.status} for "${query}"`)
    }
    const data = await res.json()
    if (page === 0) {
      totalCount = Number(data.totalCount ?? (data.studies?.length || 0))
    }
    const batch = Array.isArray(data.studies) ? data.studies : []
    allStudies.push(...batch)
    nextPageToken = data.nextPageToken || null
    page += 1
    if (!nextPageToken || batch.length === 0) break
  }

  return {
    id,
    query,
    totalCount,
    studies: allStudies,
  }
}

function detectSubtypes(text) {
  const tags = []
  if (/multiple\s+endocrine\s+neoplasia\s+type\s*1|\bmen\s*1\b|\bmen1\b|menin/i.test(text)) tags.push('MEN1')
  if (/multiple\s+endocrine\s+neoplasia\s+type\s*2a|\bmen\s*2a\b|\bmen2a\b/i.test(text)) tags.push('MEN2A')
  if (/multiple\s+endocrine\s+neoplasia\s+type\s*2b|\bmen\s*2b\b|\bmen2b\b|\bmen\s*3\b/i.test(text)) tags.push('MEN2B')
  if (/multiple\s+endocrine\s+neoplasia\s+type\s*2|\bmen\s*2\b|\bmen2\b/i.test(text) && !tags.includes('MEN2A') && !tags.includes('MEN2B')) tags.push('MEN2')
  if (/medullary\s+thyroid|\bmtc\b/i.test(text)) tags.push('MTC')
  if (/pheochromocytoma|paraganglioma/i.test(text)) tags.push('Pheo/PPGL')
  if (/parathyroid|hyperparathyroidism|\bphpt\b/i.test(text)) tags.push('PHPT')
  if (/pituitary|prolactinoma|acromegaly/i.test(text)) tags.push('Pituitary')
  if (/pancreatic\s+neuroendocrine|\bpnet\b|gastroenteropancreatic|\bgep-?net\b|gastrinoma|insulinoma|neuroendocrine/i.test(text)) tags.push('GEP-NET')
  if (!tags.length) tags.push('MEN/NET')
  return tags
}

function detectBiomarkers(text) {
  const tags = []
  if (/\bret\b|m918t|c634|v804|a883f|selpercatinib|pralsetinib|vandetanib|cabozantinib/i.test(text)) tags.push('RET')
  if (/\bmen1\b|menin/i.test(text)) tags.push('MEN1/Menin')
  if (/sstr|somatostatin|octreotide|lanreotide|lutetium|177lu|dotatate|prrt|68ga/i.test(text)) tags.push('SSTR/PRRT')
  if (/mtor|everolimus|sunitinib|surufatinib/i.test(text)) tags.push('mTOR/VEGFR')
  if (/calcitonin|\bcea\b|chromogranin|\bcga\b|metanephrine/i.test(text)) tags.push('Calcitonin/CEA/CgA')
  return tags
}

function normalizeStudy(study, matchedQueries) {
  const p = study.protocolSection || {}
  const idMod = p.identificationModule || {}
  const statusMod = p.statusModule || {}
  const designMod = p.designModule || {}
  const sponsorMod = p.sponsorCollaboratorsModule || {}
  const condMod = p.conditionsModule || {}
  const armsMod = p.armsInterventionsModule || {}
  const eligMod = p.eligibilityModule || {}
  const locMod = p.contactsLocationsModule || {}
  const descMod = p.descriptionModule || {}

  const nctId = idMod.nctId
  if (!nctId) return null

  const title = idMod.briefTitle || idMod.officialTitle || nctId
  const officialTitle = idMod.officialTitle || null
  const conditions = Array.isArray(condMod.conditions) ? condMod.conditions : []
  const interventions = (armsMod.interventions || []).map((iv) => ({
    type: iv.type || null,
    name: iv.name || null,
  }))

  const searchBlob = [
    title,
    officialTitle || '',
    conditions.join(' '),
    interventions.map((i) => i.name || '').join(' '),
    descMod.briefSummary || '',
  ].join(' ')

  // Filter out healthy-volunteer studies and prophylactic-vaccine studies
  if (eligMod.healthyVolunteers === true) {
    return null
  }
  if (PROPHYLACTIC_VACCINE_RE.test(searchBlob)) {
    return null
  }
  if (!RELEVANT_MEN_RE.test(searchBlob)) {
    return null
  }

  const studyType = designMod.studyType || 'UNKNOWN'
  const leadSponsor = sponsorMod.leadSponsor?.name || null
  const collaborators = (sponsorMod.collaborators || []).map((c) => c.name).filter(Boolean)
  const sponsors = [leadSponsor, ...collaborators].filter(Boolean)

  const secondaryIds = (idMod.secondaryIdInfos || []).map((s) => s.id).filter(Boolean)
  const registryNumbers = [nctId, ...secondaryIds]

  const dates = {
    startDate: statusMod.startDateStruct?.date || null,
    primaryCompletionDate: statusMod.primaryCompletionDateStruct?.date || null,
    completionDate: statusMod.completionDateStruct?.date || null,
    lastUpdatePostDate: statusMod.lastUpdatePostDateStruct?.date || null,
  }

  const overallStatus = statusMod.overallStatus || 'UNKNOWN'
  const phases = Array.isArray(designMod.phases) ? designMod.phases : []
  const locations = (locMod.locations || []).slice(0, 20).map((loc) => ({
    facility: loc.facility || null,
    city: loc.city || null,
    country: loc.country || null,
    status: loc.status || null,
  }))
  const countries = [...new Set((locMod.locations || []).map((l) => l.country).filter(Boolean))]

  const statusNote = [
    overallStatus,
    phases.length ? phases.join('/') : null,
    matchedQueries.join(','),
  ].filter(Boolean).join(' | ')

  return {
    // check-trial-snapshot.mjs 校验的核心 12 字段
    recordId: nctId,
    mergedSources: ['clinicaltrials.gov'],
    sourceId: 'clinicaltrials.gov',
    title,
    studyType,
    sponsor: sponsors,
    registryNumbers,
    dates,
    sourceUrl: `https://clinicaltrials.gov/study/${nctId}`,
    retrievedAt: RETRIEVED_AT,
    statusNote,
    snapshotDate: SNAPSHOT_DATE,
    // 扩展检索字段（供前端/匹配引擎使用）
    nctId,
    briefTitle: idMod.briefTitle || title,
    officialTitle,
    overallStatus,
    phases,
    conditions,
    interventions,
    countries,
    locations,
    briefSummary: descMod.briefSummary || null,
    eligibility: {
      criteria: eligMod.eligibilityCriteria || null,
      sex: eligMod.sex || 'ALL',
      minimumAge: eligMod.minimumAge || null,
      maximumAge: eligMod.maximumAge || null,
      healthyVolunteers: false,
    },
    subtypeTags: detectSubtypes(searchBlob),
    biomarkerTags: detectBiomarkers(searchBlob),
    matchedQueries,
  }
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true })
  mkdirSync(DATA_DIR, { recursive: true })

  const studyMap = new Map()
  const queryMatches = new Map()
  const sourceStatuses = []

  for (const q of QUERIES) {
    console.log(`Fetching "${q.query}" ...`)
    const res = await fetchQuery(q)
    console.log(`  -> returned ${res.studies.length} / totalCount=${res.totalCount}`)
    sourceStatuses.push({
      query: q.query,
      source_id: q.id,
      state: 'ok',
      total_count: res.totalCount,
      fetched_count: res.studies.length,
    })
    for (const st of res.studies) {
      const nctId = st?.protocolSection?.identificationModule?.nctId
      if (!nctId) continue
      if (!studyMap.has(nctId)) studyMap.set(nctId, st)
      if (!queryMatches.has(nctId)) queryMatches.set(nctId, [])
      const arr = queryMatches.get(nctId)
      if (!arr.includes(q.query)) arr.push(q.query)
    }
  }

  let records = []
  for (const [nctId, st] of studyMap.entries()) {
    const norm = normalizeStudy(st, queryMatches.get(nctId) || [])
    if (norm) records.push(norm)
  }

  // Sort prioritizing active/recruiting studies and MEN1/MEN2/MTC relevance, then keep top 80 if > 80
  const statusRank = {
    RECRUITING: 1,
    NOT_YET_RECRUITING: 2,
    ACTIVE_NOT_RECRUITING: 3,
    ENROLLING_BY_INVITATION: 4,
    COMPLETED: 5,
    UNKNOWN: 6,
    SUSPENDED: 7,
    TERMINATED: 8,
    WITHDRAWN: 9,
  }
  records.sort((a, b) => {
    const aDirectMen = a.matchedQueries.some((q) => q.includes('Multiple Endocrine Neoplasia')) ? 0 : 1
    const bDirectMen = b.matchedQueries.some((q) => q.includes('Multiple Endocrine Neoplasia')) ? 0 : 1
    if (aDirectMen !== bDirectMen) return aDirectMen - bDirectMen
    const aChina = a.countries.some((c) => /china|hong kong|taiwan/i.test(c)) ? 0 : 1
    const bChina = b.countries.some((c) => /china|hong kong|taiwan/i.test(c)) ? 0 : 1
    if (aChina !== bChina) return aChina - bChina
    const rA = statusRank[a.overallStatus] || 9
    const rB = statusRank[b.overallStatus] || 9
    if (rA !== rB) return rA - rB
    return a.recordId.localeCompare(b.recordId)
  })

  if (records.length > 76) {
    records = records.slice(0, 76)
  }
  records.sort((a, b) => a.recordId.localeCompare(b.recordId))

  const jsonlPath = join(OUT_DIR, 'trials.jsonl')
  const sqlitePath = join(OUT_DIR, 'trials.sqlite')
  const manifestPath = join(OUT_DIR, 'manifest.json')
  const summaryPath = join(OUT_DIR, 'SUMMARY.md')

  // 1. 写 trials.jsonl
  writeFileSync(jsonlPath, records.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8')

  // 2. 写 trials.sqlite
  rmSync(sqlitePath, { force: true })
  const db = new DatabaseSync(sqlitePath)
  db.exec(`
    CREATE TABLE trials (
      record_id TEXT PRIMARY KEY,
      merged_sources TEXT,
      source_id TEXT,
      title TEXT,
      study_type TEXT,
      sponsors TEXT,
      registry_numbers TEXT,
      dates TEXT,
      source_url TEXT,
      retrieved_at TEXT,
      status_note TEXT,
      snapshot_date TEXT,
      overall_status TEXT,
      phases TEXT,
      conditions TEXT,
      interventions TEXT,
      countries TEXT,
      eligibility TEXT
    );
    CREATE TABLE source_statuses (
      query TEXT,
      source_id TEXT,
      state TEXT,
      total_count INTEGER,
      fetched_count INTEGER,
      PRIMARY KEY (query, source_id)
    );
  `)

  const insertTrial = db.prepare(`
    INSERT INTO trials (
      record_id, merged_sources, source_id, title, study_type, sponsors,
      registry_numbers, dates, source_url, retrieved_at, status_note, snapshot_date,
      overall_status, phases, conditions, interventions, countries, eligibility
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  db.exec('BEGIN')
  for (const r of records) {
    insertTrial.run(
      r.recordId,
      JSON.stringify(r.mergedSources),
      r.sourceId,
      r.title,
      r.studyType,
      JSON.stringify(r.sponsor),
      JSON.stringify(r.registryNumbers),
      JSON.stringify(r.dates),
      r.sourceUrl,
      r.retrievedAt,
      r.statusNote,
      r.snapshotDate,
      r.overallStatus,
      JSON.stringify(r.phases),
      JSON.stringify(r.conditions),
      JSON.stringify(r.interventions),
      JSON.stringify(r.countries),
      JSON.stringify(r.eligibility),
    )
  }
  const insertStatus = db.prepare(
    'INSERT INTO source_statuses (query, source_id, state, total_count, fetched_count) VALUES (?, ?, ?, ?, ?)'
  )
  for (const s of sourceStatuses) {
    insertStatus.run(s.query, s.source_id, s.state, s.total_count, s.fetched_count)
  }
  db.exec('COMMIT')
  db.close()

  // 3. 写 manifest.json
  const jsonlSha = sha256File(jsonlPath)
  const sqliteSha = sha256File(sqlitePath)
  const manifest = {
    disease: 'Multiple Endocrine Neoplasia (MEN1 / MEN2)',
    diseaseZh: '多发性内分泌腺瘤病（MEN1/MEN2）',
    source: 'ClinicalTrials.gov API v2',
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt: RETRIEVED_AT,
    recordCount: records.length,
    dbCount: records.length,
    sourceStatusRows: sourceStatuses.length,
    queries: sourceStatuses,
    files: {
      'trials.jsonl': { sha256: jsonlSha },
      'trials.sqlite': { sha256: sqliteSha },
    },
  }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8')

  // 4. 统计并写 SUMMARY.md
  const byStatus = {}
  const byType = {}
  const byPhase = {}
  let chinaCount = 0
  for (const r of records) {
    byStatus[r.overallStatus] = (byStatus[r.overallStatus] || 0) + 1
    byType[r.studyType] = (byType[r.studyType] || 0) + 1
    if (!r.phases.length) byPhase['N/A'] = (byPhase['N/A'] || 0) + 1
    for (const ph of r.phases) byPhase[ph] = (byPhase[ph] || 0) + 1
    if (r.countries.some((c) => /china|hong kong|taiwan/i.test(c))) chinaCount += 1
  }

  const summaryLines = [
    '# 多发性内分泌腺瘤病（MEN1/MEN2）临床试验快照摘要（ClinicalTrials.gov API v2）',
    '',
    `- **快照日期**：${SNAPSHOT_DATE}`,
    `- **拉取时间（UTC）**：${RETRIEVED_AT}`,
    `- **去重并过滤健康受试者/预防性疫苗后试验总条数**：${records.length} 条`,
    `- **含中国/港澳台研究中心试验**：${chinaCount} 条`,
    `- **健康受试者/预防性疫苗过滤**：已于入库阶段 100% 剔除（0 条残留），匹配引擎亦保留硬性排除规则（\`pct: 0, tier: '硬性条件不满足'\`）`,
    `- **数据来源**：ClinicalTrials.gov API v2 (\`https://clinicaltrials.gov/api/v2/studies\`)`,
    `- **声明**：本快照仅作登记字段对照与信息整理，**所有登记状态未核实，不代表入组资格，请以官方登记页及主治医生评估为准**。`,
    '',
    '## 检索式与原始命中统计',
    '',
    '| source_id | 检索条件 (`query.cond`) | API totalCount | 本次拉取 | 状态 |',
    '|---|---|---:|---:|---|',
    ...sourceStatuses.map((s) => `| \`${s.source_id}\` | ${s.query} | ${s.total_count} | ${s.fetched_count} | ${s.state} |`),
    '',
    '## 按招募状态分布',
    '',
    '| 状态 | 条数 |',
    '|---|---:|',
    ...Object.entries(byStatus).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`),
    '',
    '## 按研究类型分布',
    '',
    '| 类型 | 条数 |',
    '|---|---:|',
    ...Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`),
    '',
    '## 按临床分期分布',
    '',
    '| 分期 | 条数 |',
    '|---|---:|',
    ...Object.entries(byPhase).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`),
    '',
    '## 产物清单',
    '',
    `- \`data/trials.json\``,
    `- \`research/men/trials.jsonl\` (sha256: \`${jsonlSha}\`)`,
    `- \`research/men/trials.sqlite\` (sha256: \`${sqliteSha}\`)`,
    `- \`research/men/manifest.json\``,
    `- \`research/trials-snapshot.json\``,
  ]
  writeFileSync(summaryPath, summaryLines.join('\n') + '\n', 'utf8')

  // 5. 写 research/trials-snapshot.json 与 data/trials.json
  const snapshotJson = {
    disease: 'Multiple Endocrine Neoplasia (MEN1 / MEN2)',
    diseaseZh: '多发性内分泌腺瘤病（MEN1/MEN2）',
    source: 'ClinicalTrials.gov API v2',
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt: RETRIEVED_AT,
    totalCount: records.length,
    chinaSiteCount: chinaCount,
    queries: sourceStatuses,
    trials: records,
  }
  const serialized = JSON.stringify(snapshotJson, null, 2) + '\n'
  writeFileSync(SNAPSHOT_JSON, serialized, 'utf8')
  writeFileSync(DATA_TRIALS_JSON, serialized, 'utf8')

  console.log(`\nDONE: ${records.length} unique MEN1/MEN2/MTC/RET-NET trials written to data/trials.json, research/men/, and research/trials-snapshot.json`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
