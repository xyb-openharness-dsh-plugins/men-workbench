import test from 'node:test'
import assert from 'node:assert/strict'
import { extractObservationCandidates, importFiles, parseJob, enqueue } from '../dsh/mineru.js'

test('MinerU 本机抽取多发性内分泌腺瘤病核心指标与队列状态', () => {
  const sample = [
    '2026-11-20 内分泌肿瘤复查化验单',
    '血清降钙素: 24.6 pg/mL',
    'CEA: 3.8 ng/mL',
    'PTH: 58.2 pg/mL',
    '校正血钙: 2.38 mmol/L',
    '血浆游离甲氧基肾上腺素: 42.0 pg/mL',
  ].join('\n')
  const cands = extractObservationCandidates(sample, '2026-11-20')
  assert.equal(cands.length, 5)
  assert.equal(cands[0].payload.metricCode, 'CALCITONIN')
  assert.equal(cands[0].payload.valueNum, 24.6)

  const batch = importFiles([{ name: 'report.pdf', size: 1024 }, { name: 'bad.exe', size: 10 }])
  assert.equal(batch.accepted.length, 1)
  assert.equal(batch.rejected.length, 1)
  const q = enqueue(batch)
  const parsed = parseJob(q.jobs[0], { token: null })
  assert.equal(parsed.status, 'needsSetup')
})
