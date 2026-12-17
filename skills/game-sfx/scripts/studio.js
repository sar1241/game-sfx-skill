// Portable studio renderer. No DOM, sample files or package dependencies.
const GameSFX = (() => {
  'use strict'
  const RATE = 48000,
    TAU = Math.PI * 2
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
  const names = {
    swoosh: ['바람 가르기', 'Air sweep'],
    steel: ['금속 울림', 'Steel ring'],
    edge: ['칼날 마찰', 'Blade hiss'],
    impact: ['타격', 'Impact'],
    crack: ['파열', 'Crack'],
    boom: ['폭발', 'Blast'],
    bass: ['저음 펀치', 'Bass punch'],
    fire: ['불꽃', 'Flame'],
    ice: ['얼음 파편', 'Ice shards'],
    chime: ['마법 종', 'Chime'],
    spark: ['반짝임', 'Sparkles'],
    heal: ['회복 화음', 'Heal chord'],
    laser: ['레이저', 'Laser'],
    zap: ['전기 스파크', 'Electric arc'],
    coin: ['동전', 'Coin'],
    up: ['상승음', 'Rise'],
    down: ['하강음', 'Fall'],
    click: ['클릭', 'Click'],
    reward: ['보상', 'Reward'],
    blip: ['전자음', 'Blip'],
    jump: ['점프', 'Jump'],
    power: ['충전', 'Charge'],
    wood: ['나무', 'Wood'],
    grass: ['풀잎', 'Grass'],
    grit: ['자갈', 'Gravel'],
    step: ['발걸음', 'Step'],
    bubble: ['물방울', 'Bubble'],
    splash: ['물보라', 'Splash'],
    rain: ['빗소리', 'Rain'],
    wind: ['바람', 'Wind'],
    surf: ['파도', 'Surf'],
    embers: ['모닥불', 'Campfire'],
    hum: ['기계음', 'Machine hum'],
    sine: ['사인파', 'Sine'],
    triangle: ['삼각파', 'Triangle'],
    square: ['사각파', 'Square'],
    noise: ['필터 노이즈', 'Filtered noise'],
  }
  const groups = [
    ['전투', 'Combat'],
    ['마법', 'Magic'],
    ['인터페이스', 'UI'],
    ['움직임', 'Movement'],
    ['환경', 'Ambience'],
    ['SF', 'Sci-fi'],
  ]
  const profiles = [
    ['', ''],
    ['묵직한', 'Heavy'],
    ['가벼운', 'Light'],
    ['몽환적인', 'Dreamy'],
    ['거친', 'Rough'],
  ]
  // id, Korean, English, category, icon, seconds, space, layer recipes.
  // Each layer = voice, level %, onset %, transpose (semitones), span % of remaining time.
  const recipes = [
    [
      'slash',
      '검 휘두르기',
      'Sword Slash',
      0,
      'sword',
      0.8,
      18,
      [
        ['swoosh', 90, 0, 1, 74],
        ['steel', 45, 19, 3],
        ['edge', 60, 6, 2, 65],
      ],
    ],
    [
      'fireball',
      '파이어볼',
      'Fireball',
      1,
      'fire',
      1.15,
      22,
      [
        ['fire', 84],
        ['swoosh', 66, 0, -5],
        ['boom', 58, 32, 3],
      ],
    ],
    [
      'coin',
      '코인 획득',
      'Coin Pickup',
      2,
      'coin',
      0.48,
      13,
      [
        ['coin', 85],
        ['click', 29, 0, 3, 21],
        ['spark', 33, 18, 4],
      ],
    ],
    [
      'jump',
      '점프',
      'Jump',
      3,
      'boot',
      0.36,
      7,
      [
        ['jump', 78],
        ['step', 48, 0, 3, 50],
        ['swoosh', 30, 1, 5],
      ],
    ],
    [
      'heal',
      '체력 회복',
      'Healing',
      1,
      'heart',
      1.42,
      42,
      [
        ['heal', 78],
        ['spark', 47, 12],
        ['bubble', 36, 3, 1, 32],
      ],
    ],
    [
      'blast',
      '폭발',
      'Explosion',
      0,
      'boom',
      1.65,
      35,
      [
        ['boom', 93],
        ['crack', 60, 0, -5, 40],
        ['bass', 72, 1, -3, 49],
      ],
    ],
    [
      'frost',
      '얼음 결정',
      'Ice Crystal',
      1,
      'ice',
      1.18,
      35,
      [
        ['ice', 89],
        ['impact', 49, 2, 2, 48],
        ['chime', 43, 16, 6],
      ],
    ],
    [
      'laser',
      '레이저 발사',
      'Laser Shot',
      5,
      'gun',
      0.54,
      16,
      [
        ['laser', 88],
        ['zap', 45, 0, 3, 44],
        ['bass', 55, 0, 2],
      ],
    ],
    [
      'rain',
      '빗소리',
      'Rainfall',
      4,
      'cloud',
      6,
      12,
      [
        ['rain', 80],
        ['wind', 40, 0, -3],
      ],
    ],
    [
      'shield',
      '방패 막기',
      'Shield Block',
      0,
      'shield',
      0.71,
      16,
      [
        ['impact', 91],
        ['steel', 80, 1, -5],
        ['wood', 56, 2, 4, 65],
      ],
    ],
    [
      'potion',
      '포션 사용',
      'Use Potion',
      1,
      'potion',
      0.85,
      21,
      [
        ['bubble', 85, 0, -5, 52],
        ['bubble', 75, 21, 1, 53],
        ['bubble', 55, 43, 5],
      ],
    ],
    [
      'btn',
      '버튼 클릭',
      'Button Click',
      2,
      'cursor',
      0.14,
      3,
      [
        ['click', 91],
        ['blip', 36, 7, -5],
      ],
    ],
    [
      'step',
      '나무 바닥 발소리',
      'Wood Step',
      3,
      'boot',
      0.32,
      6,
      [
        ['step', 83],
        ['wood', 69, 0, -3],
        ['grit', 17, 12, 3],
      ],
    ],
    [
      'sea',
      '해변의 파도',
      'Ocean Waves',
      4,
      'wave',
      9,
      8,
      [
        ['surf', 87],
        ['wind', 28, 0, -4],
      ],
    ],
    [
      'spark',
      '별빛 가루',
      'Stardust',
      1,
      'star',
      1.54,
      55,
      [
        ['spark', 79],
        ['chime', 40, 4, 9],
        ['edge', 27, 2, 7],
      ],
    ],
    [
      'thunder',
      '번개 마법',
      'Lightning',
      1,
      'bolt',
      1.3,
      37,
      [
        ['zap', 93, 0, -3, 57],
        ['crack', 72, 7],
        ['boom', 80, 12, -5],
      ],
    ],
    [
      'rank',
      '레벨 업',
      'Level Up',
      2,
      'star',
      1.45,
      34,
      [
        ['reward', 84],
        ['spark', 46, 14, 2],
        ['power', 26, 0, 3, 51],
      ],
    ],
    [
      'portal',
      '포털 열기',
      'Open Portal',
      5,
      'crystal',
      1.31,
      43,
      [
        ['power', 76],
        ['laser', 38, 39, -9],
        ['swoosh', 75, 17, -6],
      ],
    ],
    [
      'punch',
      '주먹 타격',
      'Punch',
      0,
      'boom',
      0.35,
      5,
      [
        ['impact', 93],
        ['bass', 71, 1],
        ['crack', 45, 1, -8],
      ],
    ],
    [
      'arrow',
      '화살 발사',
      'Arrow Shot',
      0,
      'sword',
      0.63,
      15,
      [
        ['wood', 64, 0, 7, 25],
        ['edge', 83, 3, 7],
        ['swoosh', 63, 0, 9],
      ],
    ],
    [
      'snow',
      '눈 밟기',
      'Snow Step',
      3,
      'ice',
      0.43,
      3,
      [
        ['grit', 74, 2, 3],
        ['step', 68],
        ['grass', 60, 1, 3],
      ],
    ],
    [
      'camp',
      '타닥이는 모닥불',
      'Campfire',
      4,
      'fire',
      7,
      4,
      [
        ['embers', 97],
        ['wind', 20, 0, -7],
      ],
    ],
    [
      'yes',
      '선택 확인',
      'Confirm',
      2,
      'cursor',
      0.31,
      9,
      [
        ['up', 78],
        ['click', 56, 0, 3, 35],
      ],
    ],
    [
      'no',
      '선택 취소',
      'Cancel',
      2,
      'cursor',
      0.39,
      8,
      [
        ['down', 77],
        ['click', 46, 1, -6, 34],
      ],
    ],
    [
      'warp',
      '순간 이동',
      'Blink',
      1,
      'crystal',
      0.62,
      41,
      [
        ['swoosh', 90, 0, 7],
        ['spark', 56, 16, -4],
        ['bubble', 70, 9, 3],
      ],
    ],
    [
      'splash',
      '물에 뛰어들기',
      'Water Splash',
      3,
      'wave',
      0.81,
      16,
      [
        ['splash', 96],
        ['bubble', 41, 16, -9, 70],
        ['impact', 45, 0, -6, 37],
      ],
    ],
    [
      'breeze',
      '산골짜기 바람',
      'Mountain Wind',
      4,
      'cloud',
      8,
      15,
      [
        ['wind', 95],
        ['wind', 36, 0, 7],
      ],
    ],
    [
      'engine',
      '우주선 엔진',
      'Thruster',
      5,
      'gun',
      4,
      8,
      [
        ['hum', 78],
        ['wind', 65, 0, -5],
        ['embers', 11],
      ],
    ],
    [
      'charge',
      '에너지 충전',
      'Charge Up',
      5,
      'bolt',
      1.25,
      26,
      [
        ['power', 80],
        ['spark', 45, 12, -6],
        ['swoosh', 57, 5, 4],
      ],
    ],
    [
      'crush',
      '바위 부수기',
      'Rock Smash',
      0,
      'boom',
      0.89,
      24,
      [
        ['impact', 79, 0, -4],
        ['grit', 85, 4, -6],
        ['crack', 75, 0, -6],
      ],
    ],
    [
      'parry',
      '칼날 맞부딪힘',
      'Blade Parry',
      0,
      'sword',
      1.01,
      29,
      [
        ['steel', 83],
        ['steel', 63, 1, 6],
        ['impact', 79, 0, 4, 42],
      ],
    ],
    [
      'treasure',
      '보물상자 열기',
      'Treasure Chest',
      2,
      'coin',
      1.57,
      31,
      [
        ['wood', 66, 0, -4, 21],
        ['coin', 55, 15, 2, 34],
        ['reward', 90, 19, 5],
      ],
    ],
    [
      'dash',
      '빠른 대시',
      'Dash',
      3,
      'boot',
      0.44,
      17,
      [
        ['swoosh', 85],
        ['step', 59, 0, -3, 41],
        ['edge', 55, 4, -2],
      ],
    ],
    [
      'grass',
      '풀숲 발소리',
      'Grass Step',
      3,
      'leaf',
      0.39,
      4,
      [
        ['grass', 93],
        ['step', 65],
        ['grit', 26, 9, 6],
      ],
    ],
    [
      'stone',
      '자갈길 발소리',
      'Gravel Step',
      3,
      'boot',
      0.42,
      6,
      [
        ['grit', 90],
        ['step', 72],
        ['wood', 36, 4, 3],
      ],
    ],
    [
      'drop',
      '물방울',
      'Water Drop',
      4,
      'drop',
      0.43,
      34,
      [
        ['bubble', 92],
        ['splash', 21, 2, 9, 32],
      ],
    ],
    [
      'data',
      '데이터 전송',
      'Data Burst',
      5,
      'bolt',
      0.74,
      13,
      [
        ['zap', 42, 0, 8],
        ['blip', 65, 0, 3, 27],
        ['up', 82, 29, 4],
      ],
    ],
    [
      'alert',
      '경고음',
      'Warning',
      2,
      'heart',
      0.63,
      4,
      [
        ['down', 77, 0, -7, 48],
        ['down', 76, 51, -7],
      ],
    ],
    [
      'cannon',
      '대포 발사',
      'Cannon',
      0,
      'gun',
      1.78,
      47,
      [
        ['boom', 95, 0, -5],
        ['wood', 55, 2, -6, 32],
        ['impact', 80, 0, 3, 20],
      ],
    ],
    [
      'shieldspell',
      '보호막 생성',
      'Barrier',
      1,
      'shield',
      1.08,
      35,
      [
        ['heal', 66, 0, -6],
        ['power', 60, 1, -4, 69],
        ['steel', 52, 23, 4],
      ],
    ],
  ]
  const library = profiles.flatMap(([kr, en], p) =>
    recipes.map(([id, ko, eng, group, icon, d, room, layers], i) => ({
      id: id + (p ? '-' + p : ''),
      label: [kr ? kr + ' ' + ko : ko, en ? en + ' ' + eng : eng],
      group,
      icon,
      p,
      d,
      room,
      layers,
      i,
    })),
  )
  const byID = (id) => library.find((x) => x.id === id)
  function layer(type, gain = 75, start = 0, pitch = 0, span = 100) {
    return {
      type,
      gain,
      start,
      pitch,
      span,
      pan: 0,
      muted: false,
      reverse: false,
      hz: 440,
      endHz: 220,
    }
  }
  function preset(id) {
    const item = byID(id)
    if (!item) throw Error('Unknown preset')
    const { p, d, i, room, layers } = item
    return {
      format: 'game-sfx/1',
      id,
      name: '',
      seed: 1207 + i * 37 + p * 317,
      duration: Math.round(d * [1, 1.2, 0.78, 1.36, 0.92][p] * 100) / 100,
      pitch: [0, -6, 5, 3, -3][p],
      brightness: [72, 55, 88, 66, 94][p],
      reverb: clamp(room + [0, 5, -5, 36, -10][p], 0, 88),
      attack: [1, 0, 2, 14, 0][p],
      release: [25, 37, 30, 55, 13][p],
      loop: d >= 4,
      channels: 2,
      layers: layers.map((args, i) => {
        const l = layer(...args)
        if (i > 0 && p) l.gain = clamp(l.gain + [0, 10, -12, -6, 21][p], 10, 100)
        return l
      }),
    }
  }
  // Parse untrusted recipes by whitelist, never merge them into runtime configuration.
  function validate(obj) {
    function exact(x, shape) {
      if (
        !x ||
        typeof x !== 'object' ||
        Array.isArray(x) ||
        Object.keys(x).length !== Object.keys(shape).length ||
        Object.keys(shape).some((k) => !Object.hasOwn(x, k) || typeof x[k] !== typeof shape[k])
      )
        throw Error('Invalid fields')
    }
    function range(x, min, max, int = false) {
      if (!Number.isFinite(x) || x < min || x > max || (int && !Number.isInteger(x)))
        throw Error('Value out of range')
    }
    exact(obj, preset('slash'))
    if (
      obj.format !== 'game-sfx/1' ||
      !byID(obj.id) ||
      obj.name.length > 60 ||
      /[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(obj.name)
    )
      throw Error('Invalid design')
    range(obj.seed, 0, 4294967295, true)
    range(obj.duration, 0.05, 15)
    range(obj.pitch, -12, 12)
    range(obj.channels, 1, 2, true)
    for (const k of ['brightness', 'reverb', 'attack', 'release']) range(obj[k], 0, 100)
    if (!Array.isArray(obj.layers) || !obj.layers.length || obj.layers.length > 8)
      throw Error('Invalid layers')
    for (const l of obj.layers) {
      exact(l, layer('sine'))
      if (!Object.hasOwn(names, l.type)) throw Error('Unknown voice')
      range(l.gain, 0, 100)
      range(l.start, 0, 95)
      range(l.pitch, -24, 24)
      range(l.span, 5, 100)
      range(l.pan, -100, 100)
      range(l.hz, 30, 12000)
      range(l.endHz, 30, 12000)
    }
    return obj
  }
  function random(seed) {
    let a = seed | 0
    return () => {
      a = (a + 0x6d2b79f5) | 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  // Add partials, filtered noise and short stochastic events to a layer bus.
  // Event times and decays are fractions of the layer's duration.
  function voice(l, n, transpose, seed) {
    const out = [new Float32Array(n), new Float32Array(n)]
    const rnd = random(seed),
      drift = 0.982 + rnd() * 0.036
    const pitch = 2 ** ((transpose + l.pitch) / 12)
    const k = l.type
    const coeff = (f) => 1 - Math.exp((-TAU * clamp(f * pitch, 20, 19000)) / RATE)
    function add(at, len, amp, decay, attack, pan, source) {
      const a = Math.round(at * n),
        b = Math.min(n, Math.round((at + len) * n)),
        size = b - a
      if (size < 3) return
      const L = out[0],
        R = out[1],
        dl = amp * Math.sqrt(1 - pan),
        dr = amp * Math.sqrt(1 + pan)
      const rise = Math.max(1, attack * n),
        tail = Math.max(2, Math.min(0.19 * size, 0.025 * RATE))
      const fall = Math.exp(-1 / (decay * n))
      let e = 1
      for (let i = 0; i < size; i++) {
        const w = source(i / size) * Math.min(1, i / rise, (size - 1 - i) / tail) * e
        L[i + a] += w * dl
        R[i + a] += w * dr
        e *= fall
      }
    }
    function tone(
      at,
      f,
      amp,
      decay,
      bend = 0,
      glide = 0.06,
      pan = 0,
      attack = 0.001,
      len = 1 - at,
    ) {
      let phase = 0,
        offset = bend * pitch,
        mult = Math.exp(-1 / (glide * n))
      const base = f * pitch
      if (base > 19800) return
      add(at, len, amp, decay, attack, pan, () => {
        phase += (TAU * Math.min(base + offset, 19900)) / RATE
        offset *= mult
        return Math.sin(phase)
      })
    }
    function noise(at, lo, hi, amp, decay, attack = 0.001, pan = 0, len = 1 - at) {
      const a = coeff(lo),
        b = coeff(hi)
      const norm = Math.min(18, Math.sqrt(17000 / Math.max(60, (hi - lo) * pitch)))
      let low = 0,
        high = 0,
        high2 = 0
      add(at, len, amp * norm, decay, attack, pan, () => {
        const x = 2 * rnd() - 1
        high += b * (x - high)
        high2 += b * (high - high2)
        low += a * (high2 - low)
        return high2 - low
      })
    }
    function ring(at, base, amp, d, modes) {
      modes.forEach(([ratio, level, s], i) =>
        tone(
          at,
          base * ratio * (1 + (rnd() - 0.5) * 0.005),
          amp * level,
          d * s,
          0,
          0.05,
          i % 2 ? 0.21 : -0.19,
          0.002,
        ),
      )
    }
    const wood = [
      [1, 1, 1],
      [1.53, 0.51, 0.54],
      [2.38, 0.36, 0.41],
      [3.91, 0.25, 0.22],
    ]
    const metal = [
      [1, 0.65, 1],
      [1.47, 0.72, 1],
      [1.481, 0.36, 0.81],
      [2.61, 0.5, 0.7],
      [3.82, 0.35, 0.55],
      [5.14, 0.31, 0.22],
      [7.78, 0.21, 0.18],
    ]
    const bell = [
      [1, 1, 1],
      [2.008, 0.27, 0.64],
      [3, 0.08, 0.45],
      [4.03, 0.06, 0.23],
    ]
    const many = (count, fn) => {
      for (let i = 0; i < count; i++) fn(rnd(), rnd(), rnd() * 1.7 - 0.85, i)
    }
    switch (k) {
      case 'swoosh':
        noise(0, 88, 440, 0.68, 0.42, 0.29, -0.36, 0.77)
        noise(0.05, 350, 1900, 0.68, 0.29, 0.29, -0.16, 0.62)
        noise(0.19, 1200, 6600, 0.56, 0.19, 0.14, 0.12, 0.45)
        noise(0.29, 98, 1050, 0.58, 0.2, 0.09, 0.44)
        tone(0.07, 88 * drift, 0.47, 0.34, 507, 0.19, 0.1, 0.23)
        break
      case 'edge':
        noise(0, 1750, 11000, 0.45, 0.33, 0.28, -0.31, 0.74)
        noise(0.14, 1080, 3200, 0.31, 0.22, 0.17, 0.3)
        tone(0.12, 490 * drift, 0.18, 0.24, 1840, 0.17, 0.36, 0.16)
        break
      case 'steel':
        noise(0, 900, 11700, 0.54, 0.026)
        noise(0.004, 170, 1400, 0.69, 0.063)
        ring(0.002, 520 * drift, 0.74, 0.215, metal)
        ring(0.019, 735 * drift, 0.4, 0.14, metal)
        break
      case 'impact':
      case 'boom':
      case 'bass':
      case 'step': {
        const big = k === 'boom',
          sub = k === 'bass',
          step = k === 'step'
        const root = big ? 45 : step ? 85 : 62
        tone(0, root * drift, 1, big ? 0.18 : 0.14, step ? 72 : 206, big ? 0.027 : 0.064)
        tone(0.003, root * 2, 0.38, 0.1, 315, 0.04)
        noise(0, 38, 240, 0.7, big ? 0.22 : 0.15, 0.008)
        if (!sub) {
          noise(0, 250, 2400, step ? 0.18 : 0.59, 0.069)
          noise(0, 930, 12400, step ? 0.04 : 0.41, 0.015)
          ring(0.004, 163 + rnd() * 50, 0.46, 0.1, wood)
        }
        if (big) {
          noise(0.004, 95, 690, 0.53, 0.21, 0.034, 0.4)
          many(44, (u, v, p) =>
            noise(0.01 + 0.8 * u * u, 280, 3400, 0.26 * (1 - u), 0.003 + 0.021 * v, 0.0003, p),
          )
        }
        if (step) noise(0.15 + 0.12 * rnd(), 88, 770, 0.62, 0.089, 0.009, 0.06)
        break
      }
      case 'fire':
      case 'crack':
      case 'zap': {
        const z = k === 'zap',
          fire = k === 'fire'
        noise(0, fire ? 61 : 250, fire ? 830 : 6300, 0.42, 0.22, fire ? 0.165 : 0.002)
        noise(0.002, 1600, 10800, 0.22, 0.096)
        many(39, (u, v, p) => {
          const at = 0.87 * (z ? u : u * u)
          noise(at, 600, 9500, 0.5 * (1 - at), 0.002 + 0.014 * v, 0.0004, p)
          if (z) tone(at, 310 + 1300 * v, 0.6 * (1 - at), 0.018, 1700 * v, 0.012, p)
        })
        if (z) tone(0.001, 99, 0.67, 0.21, 906, 0.033)
        break
      }
      case 'ice':
      case 'spark': {
        if (k === 'ice') {
          noise(0, 620, 5600, 0.83, 0.037)
          ring(0.003, 812, 0.42, 0.17, metal)
        }
        many(k === 'ice' ? 38 : 21, (u, v, p) => {
          const ice = k === 'ice',
            at = 0.79 * (ice ? u * u : u)
          const f = ice
            ? 741 + 3800 * v
            : 523.25 * 2 ** ([0, 4, 7, 12, 14, 19, 24][Math.floor(v * 7)] / 12)
          ring(at, f, (0.21 + 0.31 * rnd()) * (1 - at), 0.036 + 0.061 * rnd(), bell)
          if (ice) noise(at, 1200, 10700, 0.28 * (1 - at), 0.008, 0.0003, p)
          else tone(at + 0.106, f * 1.004, 0.071, 0.073, 0, 0.02, p, 0.009)
        })
        break
      }
      case 'chime':
      case 'coin':
      case 'up':
      case 'down':
      case 'reward':
      case 'heal': {
        const notes = {
          chime: [0, 7, 12],
          coin: [0, 12],
          up: [0, 7],
          down: [0, -5],
          reward: [0, 4, 7, 14, 19],
          heal: [0, 7, 12, 16, 19],
        }[k]
        const f = k === 'heal' ? 261.63 : k === 'coin' ? 987.77 : k === 'reward' ? 523.25 : 659.25
        notes.forEach((q, i) => {
          const at = i * (k === 'heal' ? 0.043 : notes.length === 2 ? 0.19 : 0.105),
            freq = f * 2 ** (q / 12)
          if (k === 'heal') {
            tone(at, freq, 0.58, 0.32, -freq * 0.12, 0.038, 0.4 * (-1) ** i, 0.136)
            tone(at, freq * 1.007, 0.27, 0.27, 0, 0.08, -0.35 * (-1) ** i, 0.09)
          } else {
            ring(at, freq, 0.81, i === notes.length - 1 ? 0.16 : 0.105, bell)
            tone(at, freq * 1.004, 0.18, 0.086, freq * 0.22, 0.007, 0.3 * (-1) ** i)
          }
        })
        if (k === 'coin') ring(0.03, 1220, 0.22, 0.086, metal)
        break
      }
      case 'laser':
      case 'jump':
      case 'power':
      case 'blip':
      case 'bubble': {
        const [f, b, d, g] = {
          laser: [99, 1850, 0.18, 0.101],
          jump: [880, -689, 0.28, 0.32],
          power: [869, -796, 0.7, 0.5],
          blip: [689, 135, 0.21, 0.08],
          bubble: [1060, -828, 0.13, 0.169],
        }[k]
        const a = k === 'power' ? 0.44 : 0.004
        for (const [m, v] of [
          [1, 0.8],
          [2, 0.22],
          [1.008, 0.29],
          [0.5, 0.22],
        ])
          tone(0, f * m * drift, v, d, b * m, g, (rnd() - 0.5) * 0.68, a)
        noise(0, 740, 6100, 0.133, 0.087)
        if (k === 'laser') tone(0.19, 123, 0.19, 0.154, 987, 0.099, -0.45)
        if (k === 'bubble')
          many(6, (u, v, p) => tone(u * 0.61, 800 + v * 1800, 0.16, 0.024, -560, 0.034, p))
        break
      }
      case 'wood':
      case 'click':
        noise(0, 1100, 8200, 0.43, 0.026)
        ring(0, (k === 'click' ? 603 : 159) * drift, 0.92, 0.129, wood)
        ring(0.16 + rnd() * 0.09, (k === 'click' ? 930 : 375) * drift, 0.39, 0.065, wood)
        tone(0.001, 172, 0.52, 0.144, 329, 0.054)
        break
      case 'grass':
      case 'grit':
      case 'splash': {
        const water = k === 'splash',
          grass = k === 'grass'
        noise(0, grass ? 1100 : 180, 4900, 0.29, 0.206, 0.042)
        if (water) {
          noise(0.016, 110, 750, 0.49, 0.136, 0.024)
          tone(0, 214, 0.62, 0.087, -136, 0.091)
        }
        many(water ? 85 : 41, (u, v, p) => {
          const at = 0.012 + 0.84 * u ** 1.63,
            f = 340 + v * (grass ? 3100 : 1650)
          noise(at, f, f * 2.6, 0.42 * (1 - at), 0.009 + 0.027 * rnd(), 0.001, p)
          if (water) tone(at, f, 0.27 * (1 - at), 0.02, -f * 0.36, 0.021, p)
          else if (!grass) ring(at, f, 0.33 * (1 - at), 0.026, wood)
        })
        break
      }
      case 'wind':
      case 'surf':
      case 'rain':
      case 'embers':
      case 'hum': {
        const seconds = n / RATE,
          rain = k === 'rain',
          surf = k === 'surf',
          wind = k === 'wind'
        for (const p of [-0.71, 0.71]) {
          noise(0, 57, rain ? 890 : 356, rain ? 0.12 : 0.4, 15, 0.004, p)
          noise(0, 440, 3700, rain ? 0.24 : 0.145, 17, 0.004, p)
          noise(0, 3800, 11400, rain ? 0.138 : 0.045, 19, 0.004, p)
        }
        if (rain || k === 'embers')
          many(seconds * (rain ? 83 : 19), (u, v, p) => {
            const f = 480 + v * 4170
            noise(
              u,
              f * 0.53,
              f * 2.49,
              0.12 + 0.59 * rnd() ** 4,
              (0.002 + rnd() * 0.013) / seconds,
              0.00011 / seconds,
              p,
              0.085 / seconds,
            )
            if (rain)
              tone(
                u,
                f,
                0.096,
                0.006 / seconds,
                -f * 0.34,
                0.009 / seconds,
                p,
                0.0008 / seconds,
                0.05 / seconds,
              )
          })
        if (wind)
          many(seconds * 1.8, (u, v, p) =>
            noise(
              u * 0.91,
              340 + 490 * v,
              374 + 490 * v,
              0.36,
              1.19 / seconds,
              0.7 / seconds,
              p,
              2 / seconds,
            ),
          )
        if (k === 'hum')
          for (const f of [68, 69, 134, 263]) tone(0, f, 0.49, 29, 0, 0.09, rnd() - 0.5)
        for (let i = 0; i < n; i++) {
          const t = i / RATE,
            swell =
              0.73 +
              (surf ? 0.52 : 0.145) * Math.sin((TAU * t) / (surf ? 4.2 : 3.2)) +
              0.066 * Math.sin(t * 4.7)
          out[0][i] *= swell
          out[1][i] *= swell
        }
        break
      }
      default: {
        let phase = 0,
          state = 0
        add(0, 1, 1, 5, 0.01, 0, (u) => {
          const hz = clamp(pitch * (l.hz + (l.endHz - l.hz) * u), 18, 19000)
          phase += (TAU * hz) / RATE
          if (k === 'noise') {
            state += (1 - Math.exp((-TAU * hz) / RATE)) * (2 * rnd() - 1 - state)
            return state
          }
          const s = Math.sin(phase)
          if (k === 'sine') return s
          // Limit the odd harmonics below Nyquist for pitched game-console tones.
          let x = s
          for (let h = 3; h <= 17 && hz * h < 21000; h += 2)
            x += Math.sin(h * phase) * (k === 'square' ? 1 / h : (h % 4 === 1 ? 1 : -1) / (h * h))
          return x
        })
      }
    }
    return out
  }

  function peak(data) {
    let pk = 0
    for (const ch of data) for (let j = 0; j < ch.length; j++) pk = Math.max(pk, Math.abs(ch[j]))
    return pk
  }
  function render(input) {
    const spec = validate(input)
    const n = Math.round(spec.duration * RATE),
      extra = spec.loop ? Math.min(16800, Math.floor(n * 0.21)) : 0
    const size = n + extra
    const bus = [new Float32Array(size), new Float32Array(size)]
    spec.layers.forEach((l, i) => {
      if (!l.gain || l.muted) return
      const at = Math.round((n * l.start) / 100)
      const count = Math.round(((n - at) * l.span) / 100) + (l.span === 100 ? extra : 0)
      const data = voice(l, count, spec.pitch, spec.seed + i * 997)
      const pk = peak(data)
      if (!pk) return
      for (let c = 0; c < 2; c++) {
        const gain = ((l.gain / 100) ** 1.4 * Math.sqrt(1 + ((c ? 1 : -1) * l.pan) / 100)) / pk
        const source = data[c],
          dest = bus[c]
        for (let j = 0; j < count; j++) dest[j + at] += gain * source[l.reverse ? count - j - 1 : j]
      }
    })
    // Early reflections and four damped comb tails per channel.
    const room = spec.reverb / 100
    const cutoff = 1 - Math.exp((-TAU * 460 * 38 ** (spec.brightness / 100)) / RATE)
    for (let c = 0; c < 2; c++) {
      const x = bus[c]
      if (room) {
        const dry = x.slice()
        for (const delay of c ? [811, 1493, 1933, 2543] : [661, 1301, 1783, 2281]) {
          const line = new Float32Array(delay)
          let lp = 0
          for (let j = 0; j < size; j++) {
            const d = j % delay
            lp += 0.44 * (line[d] - lp)
            line[d] = dry[j] + lp * (0.23 + 0.56 * room)
            x[j] += lp * room * 0.265
          }
        }
      }
      let low = 0,
        hp = 0
      for (let j = 0; j < size; j++) {
        low += cutoff * (x[j] - low)
        hp += 0.0033 * (low - hp)
        x[j] = low - hp
      }
      for (let i = 0; i < extra; i++) {
        const a = (Math.PI * 0.5 * i) / (extra - 1)
        x[i] = x[i] * Math.sin(a) + x[n + i] * Math.cos(a)
      }
    }
    const audio = bus.slice(0, spec.channels).map((c) => c.slice(0, n))
    const max = peak(audio)
    if (!max) return audio
    let top = 0
    const a = Math.max(16, n * 0.005 * spec.attack),
      b = Math.max(70, n * 0.005 * spec.release)
    for (let j = 0; j < n; j++) {
      const env = spec.loop ? 1 : Math.sin(Math.PI * 0.5 * Math.min(1, j / a, (n - j - 1) / b))
      for (let c = 0; c < audio.length; c++) {
        const val = spec.channels === 1 ? (bus[0][j] + bus[1][j]) * 0.5 : bus[c][j]
        const y = Math.tanh((val * 1.35) / max) * env
        audio[c][j] = y
        top = Math.max(top, Math.abs(y))
      }
    }
    // Respect faders even for solo layers. Leave room when mixing multiple takes.
    const level = Math.max(...spec.layers.map((l) => (l.muted ? 0 : l.gain))) / 100
    const factor = ((spec.loop ? 0.42 : 0.774) * level) / Math.max(0.0001, top)
    for (const ch of audio) for (let j = 0; j < n; j++) ch[j] *= factor
    return audio
  }
  function wav(audio, bits = 24) {
    const count = audio[0].length,
      channels = audio.length,
      stride = (channels * bits) / 8
    const size = count * stride
    const data = new Uint8Array(44 + size + (size % 2)),
      view = new DataView(data.buffer)
    function str(i, s) {
      for (let j = 0; j < s.length; j++) data[i + j] = s.charCodeAt(j)
    }
    function u16(i, n) {
      view.setUint16(i, n, true)
    }
    function u32(i, n) {
      view.setUint32(i, n, true)
    }
    str(0, 'RIFF')
    u32(4, data.length - 8)
    str(8, 'WAVEfmt ')
    u32(16, 16)
    u16(20, 1)
    u16(22, channels)
    u32(24, RATE)
    u32(28, RATE * stride)
    u16(32, stride)
    u16(34, bits)
    str(36, 'data')
    u32(40, size)
    let offset = 44
    for (let i = 0; i < count; i++)
      for (const c of audio) {
        const x = Math.round(clamp(c[i], -1, 1) * (2 ** (bits - 1) - 1))
        data[offset++] = x
        data[offset++] = x >> 8
        if (bits === 24) data[offset++] = x >> 16
      }
    return data
  }
  return { names, groups, library, byID, layer, preset, validate, random, render, peak, wav, RATE }
})()
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameSFX
  if (require.main === module) {
    const fs = require('node:fs')
    const [cmd, key, out] = process.argv.slice(2)
    try {
      if (cmd === 'list') for (const e of GameSFX.library) console.log(e.id, ...e.label)
      else if (cmd === 'preset' && out?.endsWith('.json'))
        fs.writeFileSync(out, JSON.stringify(GameSFX.preset(key), null, 2), { flag: 'wx' })
      else if (cmd === 'render' && out?.endsWith('.wav')) {
        if (!key.endsWith('.json') || fs.statSync(key).size > 65536 || !fs.statSync(key).isFile())
          throw Error('Expected a studio JSON file up to 64 KiB')
        const audio = GameSFX.render(JSON.parse(fs.readFileSync(key, 'utf8')))
        if (!GameSFX.peak(audio)) throw Error('Silent design')
        fs.writeFileSync(out, GameSFX.wav(audio), { flag: 'wx' })
      } else
        throw Error('Usage: node studio.js list | preset ID out.json | render design.json out.wav')
    } catch (err) {
      console.error(err.message)
      process.exitCode = 1
    }
  }
}
