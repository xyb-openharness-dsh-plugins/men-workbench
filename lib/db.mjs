/**
 * 小腺宝 MenPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'men_genetics', 'gland_imaging_assessments', 'treatment_courses',
  'pheo_safety_logs', 'calcium_parathyroid_logs', 'ret_tki_safety_logs',
  'gep_pituitary_logs', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#0e7490', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGenetics = db.prepare(`INSERT INTO men_genetics
      (profile_key, report_date, men_syndrome_type, germline_gene, mutation_exon_codon,
       ata_tier_text, thyroidectomy_status_text, involved_glands_text, pheo_screen_status_text,
       family_cascade_text, testing_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insImaging = db.prepare(`INSERT INTO gland_imaging_assessments
      (profile_key, assessed_on, modality_label, target_gland, lesion_size_mm,
       sstr_uptake_text, imaging_note_verbatim, scan_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insTreat = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, start_date, end_date, session_count,
       cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insPheo = db.prepare(`INSERT INTO pheo_safety_logs
      (profile_key, logged_on, bp_systolic, bp_diastolic, heart_rate_bpm,
       alpha_blocker_note, beta_guard_confirmed, paroxysmal_flag, preop_clearance_note, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insCa = db.prepare(`INSERT INTO calcium_parathyroid_logs
      (profile_key, logged_on, corrected_ca_mmol, pth_pg_ml, tetany_numbness_flag,
       supplement_regimen, kidney_bone_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insTki = db.prepare(`INSERT INTO ret_tki_safety_logs
      (profile_key, assessed_on, regimen_drug_text, qtc_ms, alt_val,
       home_bp_text, adverse_alert_flag, dose_hold_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insGep = db.prepare(`INSERT INTO gep_pituitary_logs
      (profile_key, logged_on, prl_or_igf1_val, cga_val, ppi_washout_note,
       ssa_m_tor_note, pituitary_symptom_note, family_cascade_note, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    for (const p of seed.profiles || []) {
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(['CALCITONIN', 'CEA', 'PTH', 'CORRECTED_CA']), seed.TODAY, p.isDemo ? 1 : 0,
      )
      if (p.genetics && p.genetics.menSyndromeType) {
        const g = p.genetics
        insGenetics.run(
          p.id, g.reportDate ?? null, g.menSyndromeType, g.germlineGene || '待检测',
          g.mutationExonCodon ?? null, g.ataTierText ?? null, g.thyroidectomyStatusText ?? null,
          g.involvedGlandsText ?? null, g.pheoScreenStatusText ?? null, g.familyCascadeText ?? null,
          g.testingOrg ?? null, g.reportRef ?? null, seed.TODAY,
        )
        if (g.subtypeLabel) insFact.run(p.id, 'men_subtype_label', g.subtypeLabel, seed.TODAY)
      }
      for (const im of p.glandImaging || []) {
        insImaging.run(
          p.id, im.assessedOn, im.modalityLabel || '内分泌影像', im.targetGland || '靶腺体',
          im.lesionSizeMm ?? null, im.sstrUptakeText ?? null, im.imagingNoteVerbatim ?? null,
          im.scanOrg ?? null, im.note ?? null, seed.TODAY,
        )
      }
      for (const t of p.treatments || []) {
        insTreat.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.sessionCount ?? null, t.cycleCount ?? null, t.cumulativeNote ?? null,
          t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const ph of p.pheoSafetyLogs || []) {
        insPheo.run(
          p.id, ph.loggedOn, ph.bpSystolic ?? null, ph.bpDiastolic ?? null, ph.heartRateBpm ?? null,
          ph.alphaBlockerNote ?? null, ph.betaGuardConfirmed === false ? 0 : 1,
          ph.paroxysmalFlag ? 1 : 0, ph.preopClearanceNote ?? null, ph.note ?? null, ph.private ? 1 : 0,
        )
      }
      for (const ca of p.calciumParathyroidLogs || []) {
        insCa.run(
          p.id, ca.loggedOn, ca.correctedCaMmol ?? null, ca.pthPgMl ?? null,
          ca.tetanyNumbnessFlag ? 1 : 0, ca.supplementRegimen ?? null, ca.kidneyBoneNote ?? null,
          ca.org ?? null, ca.note ?? null, ca.private ? 1 : 0,
        )
      }
      for (const tk of p.retTkiSafetyLogs || []) {
        insTki.run(
          p.id, tk.assessedOn, tk.regimenDrugText ?? null, tk.qtcMs ?? null, tk.altVal ?? null,
          tk.homeBpText ?? null, tk.adverseAlertFlag ? 1 : 0, tk.doseHoldNote ?? null,
          tk.org ?? null, tk.note ?? null, tk.private ? 1 : 0,
        )
      }
      for (const gp of p.gepPituitaryLogs || []) {
        insGep.run(
          p.id, gp.loggedOn, gp.prlOrIgf1Val ?? null, gp.cgaVal ?? null, gp.ppiWashoutNote ?? null,
          gp.ssaMtorNote ?? null, gp.pituitarySymptomNote ?? null, gp.familyCascadeNote ?? null,
          gp.note ?? null, gp.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.itemKind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport ? 1 : 0, v.addedOn ?? null, v.answered ? seed.TODAY : null,
          v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(
          p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? null,
          f.private === false ? 0 : 1,
        )
      }
      for (const r of p.reports || []) {
        insReport.run(
          p.id, r.id ?? null, r.title, r.kind ?? null, r.reportedOn ?? null,
          r.sourceState ?? null, r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY,
        )
        if (r.fullText) insFact.run(p.id, 'report_full:' + (r.id || r.title), r.fullText, r.reportedOn ?? seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? null, null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, h.ver || 1, seed.TODAY)
      }
      for (const nct of p.savedTrials || []) {
        insTrial.run(
          p.id, nct, 'ctgov:' + nct, seed.TRIAL_SNAPSHOT_META?.snapshotDate || '2026-11-25',
          '字段都对得上', 2, 2, 1, '[]', '登记状态，未核实', seed.TODAY,
        )
      }
    }
    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  const seed = loadDemoSeed()
  const seedByKey = Object.fromEntries((seed.METRIC_DEFS || []).map((m) => [m.key, m]))
  const rows = db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all()
  return rows.map((r) => {
    const base = seedByKey[r.key] || {}
    return {
      key: r.key,
      title: r.title,
      shortTitle: base.shortTitle || r.title,
      category: r.category,
      catTitle: base.catTitle || r.category,
      unit: r.unit,
      decimals: r.decimals,
      chartMode: r.chart_mode,
      changeMode: r.change_mode,
      color: r.color,
      ctcaeTerm: r.ctcae_term,
      refNote: base.refNote || r.note || '',
      note: r.note || '',
    }
  })
}

export function readSubject(db, pr) {
  const key = pr.profile_key
  const facts = {}
  for (const f of db.prepare('SELECT * FROM profile_facts WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key)) {
    facts[f.fact_key] = f.fact_value
  }

  const gRow = db.prepare('SELECT * FROM men_genetics WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid DESC LIMIT 1').get(key)
  const genetics = gRow ? {
    reportDate: gRow.report_date ?? null,
    menSyndromeType: gRow.men_syndrome_type,
    germlineGene: gRow.germline_gene,
    mutationExonCodon: gRow.mutation_exon_codon ?? null,
    ataTierText: gRow.ata_tier_text ?? null,
    subtypeLabel: facts.men_subtype_label || `${gRow.men_syndrome_type} · ${gRow.germline_gene}`,
    thyroidectomyStatusText: gRow.thyroidectomy_status_text ?? null,
    involvedGlandsText: gRow.involved_glands_text ?? null,
    pheoScreenStatusText: gRow.pheo_screen_status_text ?? null,
    familyCascadeText: gRow.family_cascade_text ?? null,
    testingOrg: gRow.testing_org ?? null,
    reportRef: gRow.report_ref ?? null,
  } : {}

  const glandImaging = db.prepare('SELECT * FROM gland_imaging_assessments WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((im) => ({
    id: `img-${im.id}`,
    assessedOn: im.assessed_on,
    modalityLabel: im.modality_label,
    targetGland: im.target_gland,
    lesionSizeMm: im.lesion_size_mm ?? null,
    sstrUptakeText: im.sstr_uptake_text ?? '',
    imagingNoteVerbatim: im.imaging_note_verbatim ?? '',
    scanOrg: im.scan_org ?? '',
    note: im.note ?? '',
  }))

  const treatments = db.prepare('SELECT * FROM treatment_courses WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((t) => ({
    id: `tr-${t.id}`,
    courseKind: t.course_kind,
    title: t.title,
    regimenText: t.regimen_text ?? '',
    startDate: t.start_date,
    endDate: t.end_date ?? null,
    sessionCount: t.session_count ?? null,
    cycleCount: t.cycle_count ?? null,
    cumulativeNote: t.cumulative_note ?? null,
    statusText: t.status_text ?? '',
    org: t.org ?? '',
    note: t.note ?? '',
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((l) => ({
    id: `lab-${l.id}`,
    metricKey: l.metric_key,
    date: l.measured_on ?? null,
    carePhase: l.care_phase ?? '',
    value: l.value,
    unit: l.unit ?? '',
    refLow: l.ref_low ?? null,
    refHigh: l.ref_high ?? null,
    method: l.method ?? '',
    org: l.org ?? '',
    reportId: l.report_id ?? '',
    private: !!l.is_private,
    note: l.note ?? '',
  }))

  const pheoSafetyLogs = db.prepare('SELECT * FROM pheo_safety_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((ph) => ({
    id: `ph-${ph.id}`,
    loggedOn: ph.logged_on,
    bpSystolic: ph.bp_systolic ?? null,
    bpDiastolic: ph.bp_diastolic ?? null,
    heartRateBpm: ph.heart_rate_bpm ?? null,
    alphaBlockerNote: ph.alpha_blocker_note ?? '',
    betaGuardConfirmed: ph.beta_guard_confirmed ?? 1,
    paroxysmalFlag: ph.paroxysmal_flag ?? 0,
    preopClearanceNote: ph.preop_clearance_note ?? '',
    note: ph.note ?? '',
    private: !!ph.is_private,
  }))

  const calciumParathyroidLogs = db.prepare('SELECT * FROM calcium_parathyroid_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((ca) => ({
    id: `ca-${ca.id}`,
    loggedOn: ca.logged_on,
    correctedCaMmol: ca.corrected_ca_mmol ?? null,
    pthPgMl: ca.pth_pg_ml ?? null,
    tetanyNumbnessFlag: ca.tetany_numbness_flag ?? 0,
    supplementRegimen: ca.supplement_regimen ?? '',
    kidneyBoneNote: ca.kidney_bone_note ?? '',
    org: ca.org ?? '',
    note: ca.note ?? '',
    private: !!ca.is_private,
  }))

  const retTkiSafetyLogs = db.prepare('SELECT * FROM ret_tki_safety_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((tk) => ({
    id: `tk-${tk.id}`,
    assessedOn: tk.assessed_on,
    regimenDrugText: tk.regimen_drug_text ?? '',
    qtcMs: tk.qtc_ms ?? null,
    altVal: tk.alt_val ?? null,
    homeBpText: tk.home_bp_text ?? '',
    adverseAlertFlag: tk.adverse_alert_flag ?? 0,
    doseHoldNote: tk.dose_hold_note ?? '',
    org: tk.org ?? '',
    note: tk.note ?? '',
    private: !!tk.is_private,
  }))

  const gepPituitaryLogs = db.prepare('SELECT * FROM gep_pituitary_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((gp) => ({
    id: `gp-${gp.id}`,
    loggedOn: gp.logged_on,
    prlOrIgf1Val: gp.prl_or_igf1_val ?? null,
    cgaVal: gp.cga_val ?? null,
    ppiWashoutNote: gp.ppi_washout_note ?? '',
    ssaMtorNote: gp.ssa_m_tor_note ?? '',
    pituitarySymptomNote: gp.pituitary_symptom_note ?? '',
    familyCascadeNote: gp.family_cascade_note ?? '',
    note: gp.note ?? '',
    private: !!gp.is_private,
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((m) => ({
    id: `med-${m.id}`,
    name: m.name,
    schedule: m.schedule_text ?? '',
    since: m.since_on ?? null,
    note: m.note ?? '',
    private: !!m.is_private,
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((v) => ({
    id: `vp-${v.id}`,
    itemKind: v.item_kind,
    content: v.content,
    sourceRef: v.source_ref ?? '',
    selectedForExport: !!v.selected_for_export,
    addedOn: v.added_on ?? null,
    answered: v.answered_on != null,
    private: !!v.is_private,
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((f) => ({
    id: `feel-${f.id}`,
    kind: f.kind,
    notedOn: f.noted_on,
    topic: f.topic ?? '',
    body: f.body,
    author: f.author ?? '',
    private: !!f.is_private,
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((r) => ({
    id: r.report_key || `rep-${r.id}`,
    title: r.title,
    kind: r.kind ?? '',
    reportedOn: r.reported_on ?? null,
    sourceState: r.source_state ?? '',
    keyFinding: r.key_finding ?? '',
    fullText: facts['report_full:' + (r.report_key || r.title)] || r.key_finding || '',
    private: !!r.is_private,
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY rowid').all(key).map((d) => ({
    id: `doc-${d.id}`,
    name: d.name,
    docType: d.doc_type ?? '',
    docDate: d.doc_date ?? null,
    state: d.state ?? '',
    private: !!d.is_private,
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((h) => ({
    id: `h-${h.id}`,
    name: h.name,
    dept: h.dept ?? '',
    contact: h.contact ?? '',
    ver: h.ver || 1,
  }))

  const savedTrials = db.prepare('SELECT nct_id FROM trials_matches WHERE profile_key = ? AND is_saved = 1 ORDER BY rowid').all(key).map((r) => r.nct_id)

  return {
    id: key,
    name: pr.name || '',
    ageYears: pr.age_years ?? null,
    tag: pr.meta || '',
    headline: pr.headline || '',
    anchorDate: pr.anchor_date ?? null,
    anchorLabel: pr.anchor_label ?? null,
    actionPlan: pr.action_plan ?? null,
    isDemo: !!pr.is_demo,
    genetics,
    glandImaging,
    treatments,
    labs,
    pheoSafetyLogs,
    calciumParathyroidLogs,
    retTkiSafetyLogs,
    gepPituitaryLogs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
}

export function readBootstrap(db) {
  const seed = loadDemoSeed()
  const rows = db.prepare('SELECT * FROM subjects ORDER BY rowid').all()
  const today = new Date()
  const todayText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  return {
    TODAY: todayText,
    METRIC_GROUPS: seed.METRIC_GROUPS,
    METRIC_DEFS: readMetricDefs(db),
    TRIAL_SNAPSHOT_META: seed.TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: seed.TRIAL_SAMPLES,
    profiles: rows.map((pr) => readSubject(db, pr)),
  }
}

export function bootstrapForExit(db, exit = 'full') {
  const full = readBootstrap(db)
  if (exit === 'dashboard' || exit === 'export' || exit === 'ai') {
    return stripPrivateFromBootstrap(full)
  }
  return full
}

export function readDerivedStatus(db, profileKey, today = '2026-11-25') {
  const pr = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!pr) return null
  const subj = readSubject(db, pr)
  const dayGap = (a, b) => (a && b ? Math.round((Date.parse(`${b}T00:00:00`) - Date.parse(`${a}T00:00:00`)) / 86400000) : null)
  const publicLabs = filterPublicRecords(subj.labs)
  const latestCtn = publicLabs.filter((l) => l.metricKey === 'CALCITONIN').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  const latestCea = publicLabs.filter((l) => l.metricKey === 'CEA').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  const latestPth = publicLabs.filter((l) => l.metricKey === 'PTH').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  const latestCa = publicLabs.filter((l) => l.metricKey === 'CORRECTED_CA').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  return {
    profileKey,
    anchorDays: dayGap(subj.anchorDate, today),
    anchorLabel: subj.anchorLabel || null,
    latestCalcitonin: latestCtn?.value ?? null,
    latestCea: latestCea?.value ?? null,
    latestPth: latestPth?.value ?? null,
    latestCorrectedCa: latestCa?.value ?? null,
    privateCount: countPrivateRecords(subj),
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY rowid DESC').all()
    .map((r) => ({
      profileKey: r.profile_key,
      name: r.name,
      ageYears: r.age_years ?? null,
      meta: r.meta ?? null,
      isDemo: !!r.is_demo,
      createdOn: r.created_on ?? null,
    }))
}

export function createSubject(db, { name, meta, ageYears } = {}) {
  const clean = String(name || '').trim()
  if (!clean) throw new Error('请填写档案名（可以是昵称）')
  if (clean.length > 40) throw new Error('档案名太长（≤40 字）')
  const key = 'local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5)
  const today = new Date().toISOString().slice(0, 10)
  db.prepare('INSERT INTO subjects (profile_key, name, age_years, meta, headline, created_on, is_demo) VALUES (?,?,?,?,?,?,0)')
    .run(key, clean, ageYears != null ? Number(ageYears) : null, String(meta || '').trim() || null, '个人多腺体随访档案', today)
  return { profileKey: key, name: clean, isDemo: false, records: listSubjects(db) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '')
  const sub = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!sub || sub.is_demo) {
    return { deleted: null, reason: '不存在或演示档案不可删除', records: listSubjects(db) }
  }
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ? AND is_demo = 0').run(key)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
  return { deleted: key, records: listSubjects(db) }
}

export function saveHospital(db, { profileKey, name, dept, contact, ver } = {}) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const n = String(name || '').trim()
  if (!n) throw new Error('医院名称为必填')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,?,?)')
    .run(key, n, String(dept || ''), String(contact || ''), Math.max(1, Number(ver) || 1), today)
  return { ok: true, id: Number(info.lastInsertRowid), records: listSubjects(db) }
}

export function addRecord(db, { kind, profileKey, payload = {}, private: isPrivate } = {}) {
  const cleanKey = String(profileKey || '').trim()
  if (!cleanKey) throw new Error('缺少 profileKey')
  const sub = db.prepare('SELECT profile_key FROM subjects WHERE profile_key = ?').get(cleanKey)
  if (!sub) throw new Error('档案不存在：' + cleanKey)
  const P = payload || {}
  const priv = isPrivate ? 1 : 0
  const today = new Date().toISOString().slice(0, 10)
  let info

  if (kind === 'lab') {
    if (!P.date || P.value == null) throw new Error('评估/化验日期与数值为必填项')
    let mKey = P.metricKey
    if (!mKey && P.metric) {
      const mdef = db.prepare('SELECT key FROM metric_defs WHERE key = ? OR title = ?').get(String(P.metric), String(P.metric))
      if (!mdef) throw new Error('未知指标：' + P.metric)
      mKey = mdef.key
    }
    if (!mKey) throw new Error('缺少 metricKey 或 metric')
    info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, unit, ref_low, ref_high, method, org, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, mKey, P.date, P.carePhase ?? null, Number(P.value), P.unit ?? null, P.refLow ?? null, P.refHigh ?? null, P.method ?? null, P.org ?? null, priv, P.note ?? null)
  } else if (kind === 'pheo_safety') {
    if (!P.loggedOn) throw new Error('嗜铬细胞瘤安全排查日期为必填项')
    info = db.prepare(`INSERT INTO pheo_safety_logs
      (profile_key, logged_on, bp_systolic, bp_diastolic, heart_rate_bpm, alpha_blocker_note, beta_guard_confirmed, paroxysmal_flag, preop_clearance_note, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.bpSystolic ?? null, P.bpDiastolic ?? null, P.heartRateBpm ?? null, P.alphaBlockerNote ?? null, P.betaGuardConfirmed === false ? 0 : 1, P.paroxysmalFlag ? 1 : 0, P.preopClearanceNote ?? null, P.note ?? null, priv)
  } else if (kind === 'calcium_parathyroid') {
    if (!P.loggedOn) throw new Error('血钙与甲旁腺日志日期为必填项')
    info = db.prepare(`INSERT INTO calcium_parathyroid_logs
      (profile_key, logged_on, corrected_ca_mmol, pth_pg_ml, tetany_numbness_flag, supplement_regimen, kidney_bone_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.correctedCaMmol ?? null, P.pthPgMl ?? null, P.tetanyNumbnessFlag ? 1 : 0, P.supplementRegimen ?? null, P.kidneyBoneNote ?? null, P.org ?? null, P.note ?? null, priv)
  } else if (kind === 'ret_tki_safety') {
    if (!P.assessedOn) throw new Error('RET/TKI 安全随访日期为必填项')
    info = db.prepare(`INSERT INTO ret_tki_safety_logs
      (profile_key, assessed_on, regimen_drug_text, qtc_ms, alt_val, home_bp_text, adverse_alert_flag, dose_hold_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.assessedOn, P.regimenDrugText ?? null, P.qtcMs ?? null, P.altVal ?? null, P.homeBpText ?? null, P.adverseAlertFlag ? 1 : 0, P.doseHoldNote ?? null, P.org ?? null, P.note ?? null, priv)
  } else if (kind === 'gep_pituitary') {
    if (!P.loggedOn) throw new Error('胃肠胰与垂体随访日期为必填项')
    info = db.prepare(`INSERT INTO gep_pituitary_logs
      (profile_key, logged_on, prl_or_igf1_val, cga_val, ppi_washout_note, ssa_m_tor_note, pituitary_symptom_note, family_cascade_note, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.prlOrIgf1Val ?? null, P.cgaVal ?? null, P.ppiWashoutNote ?? null, P.ssaMtorNote ?? null, P.pituitarySymptomNote ?? null, P.familyCascadeNote ?? null, P.note ?? null, priv)
  } else if (kind === 'gland_imaging') {
    if (!P.assessedOn || !P.modalityLabel) throw new Error('影像检查日期及检查方式为必填项')
    info = db.prepare(`INSERT INTO gland_imaging_assessments
      (profile_key, assessed_on, modality_label, target_gland, lesion_size_mm, sstr_uptake_text, imaging_note_verbatim, scan_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(cleanKey, P.assessedOn, P.modalityLabel, P.targetGland || '靶腺体', P.lesionSizeMm ?? null, P.sstrUptakeText ?? null, P.imagingNoteVerbatim ?? null, P.scanOrg ?? null, P.note ?? null, priv, today)
  } else if (kind === 'meds') {
    if (!P.name) throw new Error('药名为必填项')
    info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(cleanKey, P.name, P.scheduleText ?? null, P.sinceOn ?? null, P.note ?? null, priv)
  } else if (kind === 'visit_prep' || kind === 'q') {
    if (!P.content && !P.question) throw new Error('问题内容为必填项')
    info = db.prepare('INSERT INTO visit_prep_items (profile_key, item_kind, content, source_ref, selected_for_export, added_on, is_private, ver) VALUES (?,?,?,?,1,?,?,1)')
      .run(cleanKey, P.itemKind || 'question', P.content || P.question, P.sourceRef ?? null, P.addedOn ?? today, priv)
  } else if (kind === 'report') {
    if (!P.title) throw new Error('报告标题为必填项')
    info = db.prepare('INSERT INTO reports (profile_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on) VALUES (?,?,?,?,?,?,?,1,?)')
      .run(cleanKey, P.title, P.kind ?? '医疗报告', P.reportedOn ?? today, P.sourceState ?? '原件已登记', P.keyFinding ?? null, priv, today)
  } else if (kind === 'feelings' || kind === 'feel' || kind === 'family') {
    if (!P.body) throw new Error('感受内容为必填项')
    const feelPriv = isPrivate === false ? 0 : 1
    info = db.prepare('INSERT INTO feelings_logs (profile_key, kind, noted_on, topic, body, author, is_private, ver) VALUES (?,?,?,?,?,?,?,1)')
      .run(cleanKey, P.kind || (kind === 'family' ? 'family' : 'feel'), P.notedOn ?? today, P.topic ?? null, P.body, P.author ?? '本人', feelPriv)
  } else if (kind === 'treatment' || kind === 'treat') {
    if (!P.startDate || !P.title) throw new Error('治疗日期与名称为必填项')
    info = db.prepare('INSERT INTO treatment_courses (profile_key, course_kind, title, regimen_text, start_date, end_date, session_count, cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)')
      .run(cleanKey, P.courseKind || 'selpercatinib', P.title, P.regimenText ?? null, P.startDate, P.endDate ?? null, P.sessionCount ?? null, P.cycleCount ?? null, P.cumulativeNote ?? null, P.statusText ?? '进行中', P.org ?? null, P.note ?? null, priv, today)
  } else {
    throw new Error('不支持的记录类型：' + kind)
  }
  return { ok: true, id: Number(info.lastInsertRowid), kind }
}

export { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords }
