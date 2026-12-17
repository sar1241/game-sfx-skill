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

test('200 base events have distinct Korean names, English names and voice sequences', () => {
  const distinct = (key) => new Set(S.library.map(key)).size
  assert.equal(S.library.length, 200)
  assert.equal(
    distinct((e) => e.id),
    200,
  )
  assert.equal(
    distinct((e) => e.label[0]),
    200,
  )
  assert.equal(
    distinct((e) => e.label[1]),
    200,
  )
  assert.equal(
    distinct((e) => e.layers.map((l) => l[0]).join('/')),
    200,
  )
  for (const item of S.library) {
    assert.equal(S.styleOf(item.id), 0)
    assert.ok(S.groups[item.group])
    assert.ok(
      fs.existsSync(path.join(__dirname, '../docs/assets', item.icon + '.png')),
      item.icon,
    )
  }
})

test('Style IDs are backwards compatible and never listed separately', () => {
  assert.deepEqual(
    S.styles.map((s) => s[1]),
    ['Default', 'Heavy', 'Light', 'Dreamy', 'Rough'],
  )
  assert.equal(S.library.filter((e) => e.label[0] === '검 휘두르기').length, 1)
  assert.equal(S.byID('slash-1'), S.byID('slash'))
  assert.deepEqual(S.preset('slash-1'), S.preset('slash', 'heavy'))
  assert.equal(S.preset('slash-1').duration, 0.96)
  assert.equal(S.preset('slash-1').seed, 1524)
  assert.equal(S.preset('slash-1', 'default').id, 'slash')
  assert.throws(() => S.preset('slash-1-1'))
  assert.throws(() => S.preset('slash-5'))
  assert.throws(() => S.preset('slash', 'unknown'))
  for (const item of S.library) {
    S.styles.forEach((style, p) => {
      const x = S.preset(item.id, style[1])
      assert.equal(S.styleOf(x.id), p)
      assert.equal(S.byID(x.id), item)
      assert.deepEqual(S.preset(x.id), x)
      assert.deepEqual(S.restyle(S.preset(item.id), p), x)
      S.validate(x)
    })
  }
})

test('Style changes keep user edits, custom layers and the input design', () => {
  const custom = S.preset('bowdraw')
  custom.name = 'Training bow'
  custom.seed = 199
  custom.channels = 1
  custom.layers[0].pan = -70
  custom.layers[1].gain = 0
  custom.layers.push(S.layer('sine', 22, 17, -4, 55, 12))
  const copy = JSON.parse(JSON.stringify(custom))
  const styled = S.restyle(custom, 'rough')
  assert.equal(styled.id, 'bowdraw-4')
  assert.equal(styled.name, custom.name)
  assert.equal(styled.seed, custom.seed)
  assert.equal(styled.channels, 1)
  assert.equal(styled.layers[0].pan, -70)
  assert.equal(styled.layers[1].gain, 0)
  assert.deepEqual(styled.layers.at(-1), custom.layers.at(-1))
  styled.layers.at(-1).gain = 70
  assert.deepEqual(custom, copy)
})

test('Render and check signal, timing, seams and duplicate WAVs', () => {
  const { createHash } = require('node:crypto')
  const signatures = new Map()
  const profiles =
    process.env.ALL_STYLES === '1' ? S.styles : S.styles.slice(0, 1)
  for (const [p] of profiles.entries()) {
    for (const item of S.library) {
      const spec = S.preset(item.id, p)
      const id = spec.id
      const audio = S.render(spec)
      assert.equal(audio[0].length, Math.round(spec.duration * S.RATE), id)
      assert.equal(audio.length, spec.channels)
      const pk = S.peak(audio)
      assert.ok(pk > 0.01 && pk < 0.8, id)
      const hash = createHash('sha256').update(S.wav(audio)).digest('hex')
      assert.ok(!signatures.has(hash), id + ' matches ' + signatures.get(hash))
      signatures.set(hash, id)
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
  }
  assert.equal(signatures.size, 200 * profiles.length)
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
