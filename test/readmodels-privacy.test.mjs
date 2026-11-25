import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, bootstrapForExit, readDerivedStatus } from '../lib/db.mjs'

test('私密记录三出口隔离：dashboard / export / ai 均强制过滤 is_private=1', () => {
  const db = openStore(':memory:')
  try {
    seedDemoData(db)
    for (const exit of ['dashboard', 'export', 'ai']) {
      const out = bootstrapForExit(db, exit)
      for (const p of out.profiles) {
        assert.equal(p.feelings.length, 0, `${exit} 出口不得包含私密感受记录`)
        assert.ok(p.privateCount >= 1)
      }
    }
    const st = readDerivedStatus(db, 'men-a', '2026-11-25')
    assert.equal(st.latestCalcitonin, 28.4)
    assert.equal(st.latestCea, 4.2)
    assert.ok(st.privateCount >= 1)
  } finally {
    closeStore(db)
  }
})
