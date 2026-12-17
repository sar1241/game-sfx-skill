const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const S = require('../docs/studio.js')

test('The installed skill and Pages share one renderer', () => {
  const source = (p) => fs.readFileSync(path.join(__dirname, '..', p))
  assert.deepEqual(
    source('docs/studio.js'),
    source('skills/game-sfx/scripts/studio.js'),
  )
})

test('Every preset validates and produces audible finite PCM with headroom', () => {
  assert.equal(S.library.length, 200)
  assert.equal(new Set(S.library.map((r) => r.id)).size, 200)
  for (const { id } of S.library) {
    const spec = S.preset(id)
    const audio = S.render(spec)
    assert.equal(audio[0].length, Math.round(spec.duration * S.RATE), id)
    assert.equal(audio.length, spec.channels)
    const pk = S.peak(audio)
    assert.ok(pk > 0.01 && pk < 0.8, id)
    for (const ch of audio) {
      if (spec.loop) {
        let largest = 0
        for (let i = 1; i < ch.length; i++)
          largest = Math.max(largest, Math.abs(ch[i] - ch[i - 1]))
        assert.ok(Math.abs(ch.at(-1) - ch[0]) < largest * 1.25, id)
      } else {
        assert.equal(Math.abs(ch[0]) + Math.abs(ch.at(-1)), 0, id)
      }
    }
  }
})

test('Reject unknown fields, invalid types and excessive synthesis requests', () => {
  for (const bad of [
    { layers: [] },
    { layers: Array(9).fill(S.layer('sine')) },
    { duration: 31 },
    { name: 'a'.repeat(61) },
    { format: 'other' },
    { channels: 0 },
    { brightness: NaN },
    { loop: 1 },
    { source: 'https://example.org/' },
    { seed: -1 },
    { layers: [{ ...S.layer('square'), hz: Infinity }] },
    { layers: [S.layer('not-a-voice')] },
  ]) {
    assert.throws(() => S.validate({ ...S.preset('jump'), ...bad }))
  }
})
test('The same recipe reproduces its 24-bit WAV. A new seed varies the noise.', () => {
  const obj = S.preset('slash')
  const first = S.wav(S.render(obj))
  assert.deepEqual(first, S.wav(S.render(JSON.parse(JSON.stringify(obj)))))
  assert.notDeepEqual(first, S.wav(S.render({ ...obj, seed: 239 })))
})
test('Mono output packs odd frame counts and RIFF padding correctly', () => {
  const spec = S.preset('coin')
  spec.channels = 1
  spec.duration = 4801 / 48000
  const bytes = S.wav(S.render(spec))
  const view = new DataView(bytes.buffer)
  assert.equal(view.getUint32(4, true), bytes.length - 8)
  assert.equal(view.getUint16(22, true), 1)
  assert.equal(view.getUint16(34, true), 24)
  assert.equal(view.getUint32(40, true), 4801 * 3)
  assert.equal(bytes.length % 2, 0)
})
test('All individual voices render at short lengths and both pitch extremes', () => {
  for (const key in S.names)
    for (const pitch of [-12, 12]) {
      const x = S.preset('btn')
      x.layers = [S.layer(key, 80, 0, pitch)]
      x.pitch = pitch
      const peak = S.peak(S.render(x))
      assert.ok(peak > 0 && peak < 1, key)
    }
})
