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

test('Clock and countdown keep one-second spacing in every style', () => {
  for (const [p] of S.styles.entries()) {
    for (const [id, type, seconds] of [
      ['clockwork', 'tick', [0, 1]],
      ['countdown', 'chip', [0, 1, 2, 3]],
    ]) {
      const spec = S.preset(id, p)
      const starts = spec.layers
        .filter((l) => l.type === type)
        .map((l) => Math.round((l.start * spec.duration * S.RATE) / 100))
      assert.deepEqual(
        starts,
        seconds.map((t) => t * S.RATE),
      )
    }
  }
})

const mono = (id, style) => S.render({ ...S.preset(id, style), channels: 1 })[0]
function energy(x, from = 0, to = 1) {
  const part = x.subarray(
    Math.floor(x.length * from),
    Math.floor(x.length * to),
  )
  return part.reduce((sum, y) => sum + y * y, 0) / part.length
}

// These comparisons protect a few audible cues. They don't judge the
// artistic quality of a sound or replace listening to it in a game.
test('Distinct surfaces and gestures retain their acoustic cues', () => {
  function brightness(id) {
    const x = mono(id)
    const changes = x
      .subarray(1)
      .reduce((sum, y, i) => sum + (y - x[i]) ** 2, 0)
    return changes / x.length / energy(x)
  }
  assert.ok(brightness('metalstep') > 1.8 * brightness('step'))
  assert.ok(brightness('window') > 1.6 * brightness('breakjar'))
  assert.ok(brightness('parry') > 2 * brightness('shield'))
  const pass = mono('slash'),
    clash = mono('parry')
  assert.ok(energy(pass, 0.11, 0.2) > 2 * energy(pass, 0, 0.07))
  assert.ok(energy(clash, 0, 0.08) > 3 * energy(clash, 0.28, 0.36))
  const opening = mono('wooddoor'),
    slam = mono('doorslam')
  assert.ok(energy(opening, 0.03, 0.12) > 0.1 * energy(opening))
  assert.ok(energy(opening, 0.57, 0.8) > 0.32 * energy(opening))
  assert.ok(energy(slam, 0.57, 0.8) < 0.06 * energy(slam))
  const flock = mono('crow')
  assert.ok(
    Math.min(energy(flock, 0, 0.25), energy(flock, 0.5, 0.72)) >
      5 * energy(flock, 0.38, 0.46),
  )
  const swarm = mono('swarm')
  assert.ok(energy(swarm, 0.66, 0.84) > 4 * energy(swarm, 0.02, 0.14))
  const roll = mono('drumroll')
  assert.ok(energy(roll, 0.6, 0.8) > 2 * energy(roll, 0, 0.2))
})

test('Separate shots, steps and saw strokes remain audible across styles', () => {
  for (const [style] of S.styles.entries()) {
    const burst = mono('burst', style)
    for (const t of [0, 0.16, 0.32]) {
      const attack = energy(burst, t, t + 0.06)
      assert.ok(attack > 3 * energy(burst, t + 0.12, t + 0.16), 'shot at ' + t)
    }
    const ladder = mono('ladder', style)
    for (const t of [0, 0.32, 0.65])
      assert.ok(energy(ladder, t, t + 0.08) > 2 * energy(ladder, t + 0.2, t + 0.28))
    const saw = mono('saw', style)
    const turn = energy(saw, 0.45, 0.5)
    assert.ok(Math.min(energy(saw, 0.12, 0.35), energy(saw, 0.6, 0.84)) > 4 * turn)
  }
})

test('The bow builds tension and the axe strikes after its swing', () => {
  const bow = mono('bowdraw')
  const axe = mono('axe')
  assert.ok(energy(bow, 0.65, 0.86) > 3 * energy(bow, 0, 0.08))
  assert.ok(energy(bow, 0.94) < 0.1 * energy(bow))
  assert.ok(energy(axe, 0.16, 0.26) > 4 * energy(axe, 0, 0.12))
})

test('The stream has continuous flow without isolated loud pops', () => {
  for (const [style] of S.styles.entries()) {
    const brook = mono('brook', style)
    const mean = energy(brook)
    for (let i = 0; i < 25; i++) {
      const part = energy(brook, i / 25, (i + 1) / 25)
      assert.ok(part > mean * 0.45 && part < mean * 2)
    }
  }
})

test('The swarm retains the wingbeat and stronger second harmonic across styles', () => {
  // Estimate band energy on a 10 Hz grid with a Goertzel filter per bin.
  function band(samples, low, high) {
    const n = S.RATE / 10
    let sum = 0
    for (let hz = Math.ceil(low / 10) * 10; hz < high; hz += 10) {
      const coeff = 2 * Math.cos((2 * Math.PI * hz) / S.RATE)
      for (let start = 0; start + n <= samples.length; start += n) {
        let a = 0,
          b = 0
        for (let i = start; i < start + n; i++) {
          const y = samples[i] + coeff * a - b
          b = a
          a = y
        }
        sum += a * a + b * b - coeff * a * b
      }
    }
    return sum
  }
  for (const [style] of S.styles.entries()) {
    const x = mono('swarm', style)
    const pitch = 2 ** (S.preset('swarm', style).pitch / 12)
    const fundamental = band(x, 180 * pitch, 290 * pitch)
    const second = band(x, 360 * pitch, 580 * pitch)
    const upper = band(x, 590 * pitch, 860 * pitch)
    assert.ok(second > fundamental && second < 4 * fundamental, 'style ' + style)
    assert.ok(fundamental > 1.5 * upper, 'style ' + style)
  }
})

test('Lightning builds to one hit while the chain jumps left, right and back', () => {
  for (const [style] of S.styles.entries()) {
    const bolt = mono('thunder', style)
    const peak = energy(bolt, 0.12, 0.2)
    assert.ok(peak > 4 * energy(bolt, 0, 0.08))
    assert.ok(peak > 3 * energy(bolt, 0.4, 0.52))
    const [left, right] = S.render(S.preset('chainlight', style))
    assert.ok(energy(left, 0, 0.08) > energy(right, 0, 0.08))
    assert.ok(energy(right, 0.16, 0.24) > energy(left, 0.16, 0.24))
    assert.ok(energy(left, 0.37, 0.45) > energy(right, 0.37, 0.45))
    for (const ch of [left, right]) {
      assert.ok(energy(ch, 0.37, 0.45) > 2 * energy(ch, 0.28, 0.36))
    }
  }
})
