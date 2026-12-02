// Unit tests for the parsers inside scripts/check-style.mjs. Run: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { softShadows, contrastRatio } from './check-style.mjs'

test('softShadows flags every blurred shadow in a list', () => {
  const soft = softShadows('0 4px 12px rgba(22, 36, 74, 0.09), 0 2px 4px rgba(22, 36, 74, 0.04)')
  assert.equal(soft.length, 2)
})

test('softShadows lets hard shadows, rings and fallbacks through', () => {
  const vars = { '--slate': '#a9c2ca' }
  for (const hard of [
    '5px 5px 0 #a9c2ca',
    '0 2px 0 var(--navy)',
    '0 0 0 3px rgba(42, 111, 219, 0.32)',
    'inset 0 -1.5px 0 var(--navy)',
    'var(--back, 5px) var(--back, 5px) 0 var(--slate)',
    'none',
  ]) {
    assert.deepEqual(softShadows(hard, vars), [], hard)
  }
})

test('softShadows resolves :root tokens before judging', () => {
  const vars = { '--sh-lg': '0 12px 32px rgba(22, 36, 74, 0.13), 0 4px 8px rgba(22, 36, 74, 0.05)' }
  assert.equal(softShadows('var(--sh-lg)', vars).length, 2)
})

test('contrastRatio matches the numbers quoted in the spec', () => {
  const one = (a, b) => Math.round(contrastRatio(a, b) * 10) / 10
  assert.equal(one('#16244a', '#e8eff2'), 13.0) // navy on desk
  assert.equal(one('#4a5878', '#e8eff2'), 6.1) // ink-2 on desk
  assert.equal(one('#16244a', '#19b3c0'), 6.0) // navy on turquoise
})
