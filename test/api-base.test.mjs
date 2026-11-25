import test from 'node:test'
import assert from 'node:assert/strict'
import { validateApiBase, buildApiUrl, detectForm } from '../lib/api-base.js'
import { PANEL, AGENT_PANE, assertPanelConfig } from '../lib/layout.js'
import { PLUGIN_ID, API_PREFIX } from '../lib/identity.js'

test('apiBase 契约、面板布局与身份常量一致性', () => {
  assert.equal(validateApiBase('').ok, true)
  assert.equal(validateApiBase('/api/men').ok, true)
  assert.equal(validateApiBase('/api').ok, false)
  assert.equal(validateApiBase('https://evil.example/api').ok, false)
  assert.equal(buildApiUrl('/api/men', '/api/bootstrap'), '/api/men/api/bootstrap')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/men'), 'hosted')
  assert.equal(assertPanelConfig(PANEL), true)
  assert.equal(Math.round((PANEL.businessWidth + AGENT_PANE.default) * 100), 100)
  assert.equal(PLUGIN_ID, 'men-main')
  assert.equal(API_PREFIX, 'men')
})
