;(() => {
  'use strict'
  const S = GameSFX,
    $ = (id) => document.getElementById(id)
  const storageKey = 'game-sfx-studio:v1:'
  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(storageKey + key)) ?? fallback
    } catch {
      return fallback
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(storageKey + key, JSON.stringify(value))
      return true
    } catch {
      notify(t('브라우저 저장 공간을 확인하세요', 'Check browser storage'))
      return false
    }
  }
  let lang = read('lang', 0) === 1 ? 1 : 0
  const t = (ko, en) => (lang ? en : ko)
  const translate = (s) => s.split('|')[lang]
  const el = (tag, cls = '', text = '') => {
    const x = document.createElement(tag)
    if (cls) x.className = cls
    x.textContent = text
    return x
  }
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const attrs = {
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.85',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    }
    for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v)
    for (const [tag, props] of shapes[name]) {
      const child = document.createElementNS(svg.namespaceURI, tag)
      for (const [k, v] of Object.entries(props)) child.setAttribute(k, v)
      svg.append(child)
    }
    return svg
  }
  function hint(node, title) {
    node.title = title
    node.setAttribute('aria-label', title)
  }
  function button(title, action, symbol, cls = 'btn') {
    const b = el('button', cls)
    if (symbol) b.append(icon(symbol))
    if (cls.includes('icon')) hint(b, title)
    else b.append(title)
    b.onclick = action
    return b
  }
  function select(items, value, fn) {
    const s = el('select')
    for (const [key, title] of items) s.add(new Option(title, key))
    s.value = value
    s.onchange = () => fn(s.value)
    return s
  }
  function input(value, action) {
    const field = el('input')
    field.value = value
    field.oninput = () => action(field.value)
    return field
  }
  function label(title, node) {
    const wrap = el('label', '', title)
    wrap.append(node)
    return wrap
  }
  function option(title, value, fn) {
    const f = el('input')
    f.type = 'checkbox'
    f.checked = value
    f.onchange = () => fn(f.checked)
    const wrap = el('label')
    wrap.append(f, ' ' + title)
    return wrap
  }
  let timer
  function notify(text) {
    $('toast').textContent = text
    clearTimeout(timer)
    timer = setTimeout(() => ($('toast').textContent = ''), 2900)
  }
  function modal(title, ...children) {
    $('dialogTitle').textContent = title
    $('content').replaceChildren(...children)
    if (!$('dialog').open) $('dialog').showModal()
  }
  const close = () => $('dialog').close()
  $('close').onclick = close
  $('dialog').onclick = (e) => {
    const r = $('dialog').getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      close()
  }
  document.querySelectorAll('[data-i]').forEach((node) => node.replaceWith(icon(node.dataset.i)))
  const clone = (o) => JSON.parse(JSON.stringify(o))
  const linkedSound = new URLSearchParams(location.search).get('sound')
  let spec = S.preset(S.byID(linkedSound) ? linkedSound : 'slash'),
    base = clone(spec),
    currentSave = null,
    comparison = null,
    showSaved = false,
    likesOnly = false
  let favorites = read('likes', [])
  favorites = new Set(
    Array.isArray(favorites) ? favorites.map((id) => S.byID(id)?.id).filter(Boolean) : [],
  )
  let vault = read('vault', [])
  vault = Array.isArray(vault)
    ? vault.slice(0, 80).filter((value) => {
        try {
          S.validate(value)
          return true
        } catch {
          return false
        }
      })
    : []
  const title = (x) => x.name || S.byID(x.id).label[lang]
  const undo = [],
    redo = []
  function snapshot() {
    return { spec: clone(spec), base, currentSave, comparison }
  }
  function remember() {
    undo.push(snapshot())
    if (undo.length > 60) undo.shift()
    redo.length = 0
    historyUI()
  }
  function historyUI() {
    $('undo').disabled = !undo.length
    $('redo').disabled = !redo.length
  }
  function historyMove(from, to) {
    if (!from.length) return
    to.push(snapshot())
    ;({ spec, base, currentSave, comparison } = from.pop())
    refresh()
  }
  $('undo').onclick = () => historyMove(undo, redo)
  $('redo').onclick = () => historyMove(redo, undo)
  function openSound(data, saved = null, autoplay = true) {
    remember()
    spec = clone(data)
    base = clone(data)
    currentSave = saved
    comparison = null
    libraryOpen(false)
    refresh()
    if (autoplay) play()
  }
  function libraryOpen(on) {
    $('library').classList.toggle('open', on)
    if (window.matchMedia('(max-width:840px)').matches) {
      document.querySelector('main').inert = on
      document.querySelector('header').inert = on
      if (on) $('presets').focus()
    }
  }
  $('browse').onclick = () => libraryOpen(true)
  $('closeLib').onclick = $('shade').onclick = () => libraryOpen(false)
  window.addEventListener('resize', () => {
    if (innerWidth > 840) {
      document.querySelector('main').inert = false
      document.querySelector('header').inert = false
      $('library').classList.remove('open')
    }
  })
  const colors = {
    sword: '#e1daff',
    fire: '#ffe3d0',
    coin: '#fff0be',
    boot: '#ffe8d8',
    heart: '#ffdce9',
    boom: '#ffdfce',
    ice: '#d4efff',
    gun: '#e8dbff',
    cloud: '#deeaff',
    shield: '#ffeac6',
    potion: '#ffdef6',
    cursor: '#dedfff',
    star: '#fff1bd',
    bolt: '#ffeec5',
    wave: '#cff3ff',
    leaf: '#def5cb',
    drop: '#dbeaff',
    crystal: '#f1dfff',
    bow: '#fce3b9',
    axe: '#dee6ff',
    fang: '#f4d4ee',
    clock: '#e5dcff',
    harp: '#ffeabd',
    book: '#e3deff',
    bag: '#f6e2c7',
    woodbox: '#ffe4bc',
    feather: '#d4efff',
    bell: '#fff0ad',
    radar: '#cff3da',
    bot: '#e0dcfd',
    door: '#ffdeca',
    key: '#fff3c7',
    drum: '#ffdde8',
  }
  function list(reset = false) {
    $('presets').classList.toggle('chosen', !showSaved)
    $('saved').classList.toggle('chosen', showSaved)
    $('favorites').classList.toggle('on', likesOnly && !showSaved)
    $('favorites').classList.add('fav')
    $('favorites').disabled = showSaved
    const q = $('search').value.toLowerCase().trim(),
      group = $('category').value
    const entries = (showSaved ? vault : S.library).filter((e) => {
      const info = S.byID(e.id)
      return (
        (group === '' || +group === info.group) &&
        (showSaved || !likesOnly || favorites.has(e.id)) &&
        [...info.label, e.id, e.name || '', ...S.groups[info.group]]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
    })
    const result = showSaved
      ? t('저장한 소리', 'Saved')
      : likesOnly
        ? t('즐겨찾기', 'Favorites')
        : t('기본 효과음', 'Base sounds')
    $('count').textContent = result + '  ·  ' + entries.length
    const rows = $('rows'),
      scroll = rows.scrollTop
    const nodes = document.createDocumentFragment()
    if (!entries.length)
      nodes.append(
        el(
          'p',
          'empty',
          showSaved && !vault.length
            ? t('저장한 소리가 여기에 표시됩니다.', 'Save a sound to find it here.')
            : t('해당하는 소리가 없습니다.', 'No matching sounds.'),
        ),
      )
    for (const entry of entries) {
      const info = S.byID(entry.id)
      const row = el('div', 'row')
      if (showSaved ? entry === currentSave : info.id === S.byID(spec.id).id)
        row.classList.add('active')
      const pick = el('button', 'pick')
      const img = el('img')
      img.alt = ''
      img.src = 'assets/' + info.icon + '.png'
      const art = el('span', 'art')
      art.style.backgroundColor = colors[info.icon]
      art.append(img, icon('play'))
      const details = el('span', 'details')
      const d = showSaved ? entry : S.preset(entry.id)
      details.append(
        el('b', '', title(d)),
        el(
          'small',
          '',
          (showSaved ? S.styles[S.styleOf(d.id)][lang] : S.groups[info.group][lang]) +
            '  ·  ' +
            d.duration.toFixed(2) +
            's',
        ),
      )
      pick.append(art, details)
      pick.onclick = () => openSound(d, showSaved ? entry : null)
      const action = showSaved
        ? button(t('삭제', 'Delete'), () => confirmRemove(entry), 'trash-2', 'icon')
        : button(
            t('즐겨찾기', 'Favorite'),
            () => {
              if (favorites.has(entry.id)) favorites.delete(entry.id)
              else favorites.add(entry.id)
              write('likes', [...favorites])
              list()
            },
            'heart',
            'icon fav' + (favorites.has(entry.id) ? ' on' : ''),
          )
      if (!showSaved) action.setAttribute('aria-pressed', String(favorites.has(entry.id)))
      row.append(pick, action)
      nodes.append(row)
    }
    rows.replaceChildren(nodes)
    rows.scrollTop = reset ? 0 : scroll
  }
  function tab(saved) {
    showSaved = saved
    likesOnly = false
    $('search').value = ''
    $('category').value = ''
    list(true)
  }
  $('presets').onclick = () => tab(false)
  $('saved').onclick = () => tab(true)
  $('search').oninput = $('category').onchange = () => list(true)
  $('favorites').onclick = () => {
    likesOnly = !likesOnly
    list(true)
  }
  function confirmRemove(entry) {
    const yes = button(
      t('보관함에서 삭제', 'Remove from library'),
      () => {
        const next = vault.filter((x) => x !== entry)
        if (write('vault', next)) {
          vault = next
          list()
        }
        close()
      },
      'trash-2',
      'btn danger',
    )
    modal(t('저장한 소리 삭제', 'Delete saved sound'), el('p', '', title(entry)), yes)
  }
  function nameDialog(save) {
    const field = input(title(spec), () => {})
    field.maxLength = 60
    const apply = button(
      save ? t('이 브라우저에 저장', 'Save to this browser') : t('이름 변경', 'Rename'),
      () => {
        const name = field.value.trim()
        if (!name || /[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(name)) {
          field.focus()
          return
        }
        if (save) {
          if (vault.length >= 80) {
            close()
            notify(t('보관함이 가득 찼습니다 (80개)', 'Library full (80 sounds)'))
            return
          }
          const saved = { ...clone(spec), name }
          if (!write('vault', [saved, ...vault])) {
            close()
            return
          }
          vault.unshift(saved)
          currentSave = saved
          base = clone(saved)
          notify(t('보관함에 저장했습니다', 'Saved to your library'))
        } else remember()
        spec.name = name
        $('name').textContent = name
        list()
        close()
      },
      'check',
      'btn primary',
    )
    field.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) apply.click()
    }
    modal(
      save ? t('보관함에 저장', 'Save to library') : t('이름 바꾸기', 'Rename'),
      label(t('효과음 이름', 'Sound name'), field),
      apply,
    )
    field.focus()
    field.select()
  }
  $('rename').onclick = () => nameDialog(false)
  $('save').onclick = () => nameDialog(true)

  // Keep playback, the view and export in sync with the same PCM.
  let audio,
    ctx,
    gain,
    source,
    started = 0,
    cursor = 0,
    repeat = false,
    muted = false,
    frame
  const time = (s) => '0:' + s.toFixed(2).padStart(5, '0')
  function mark() {
    $('elapsed').textContent = time(cursor)
    document.querySelector('.needle').style.left = 2.5 + (95 * cursor) / spec.duration + '%'
    $('wave').setAttribute('aria-valuenow', cursor.toFixed(2))
  }
  function playing() {
    $('play').replaceChildren(icon(source ? 'pause' : 'play'))
    $('play').setAttribute('aria-pressed', String(!!source))
  }
  function halt(reset = true) {
    if (source) {
      if (!reset) cursor = (ctx.currentTime - started) % spec.duration
      source.onended = null
      source.stop()
      source.disconnect()
      source = null
    }
    cancelAnimationFrame(frame)
    if (reset) cursor = 0
    mark()
    playing()
  }
  function volume() {
    const v = +$('volume').value
    if (gain) gain.gain.value = muted ? 0 : v / 100
    $('mute').replaceChildren(icon(muted || !v ? 'volume-x' : 'volume-2'))
    fill($('volume'))
  }
  function play() {
    if (!S.peak(audio)) {
      notify(t('레이어 음량을 높여주세요', 'Unmute a layer or raise its volume'))
      return
    }
    try {
      if (!ctx) {
        ctx = new AudioContext()
        gain = ctx.createGain()
        gain.connect(ctx.destination)
        volume()
      }
      if (ctx.state !== 'running') ctx.resume()
      if (source) halt()
      if (cursor >= spec.duration - 0.00001) cursor = 0
      const buffer = ctx.createBuffer(audio.length, audio[0].length, S.RATE)
      audio.forEach((ch, i) => buffer.copyToChannel(ch, i))
      const s = ctx.createBufferSource()
      s.buffer = buffer
      s.loop = repeat
      s.connect(gain)
      started = ctx.currentTime - cursor
      s.onended = () => {
        if (source === s) {
          s.disconnect()
          source = null
          cancelAnimationFrame(frame)
          cursor = 0
          mark()
          playing()
        }
      }
      s.start(0, cursor)
      source = s
      playing()
      function tick() {
        if (source !== s) return
        cursor = Math.max(0, ctx.currentTime - started) % spec.duration
        mark()
        frame = requestAnimationFrame(tick)
      }
      tick()
    } catch {
      halt()
      notify(t('브라우저의 오디오 재생 권한을 확인하세요', 'Check audio playback permissions'))
    }
  }
  $('play').onclick = () => (source ? halt(false) : listen())
  $('rewind').onclick = () => {
    const running = !!source
    halt()
    if (running) play()
  }
  $('repeat').onclick = () => {
    repeat = !repeat
    $('repeat').classList.toggle('on', repeat)
    $('repeat').setAttribute('aria-pressed', String(repeat))
    if (source) source.loop = repeat
  }
  $('mute').onclick = () => {
    muted = !muted
    volume()
  }
  $('volume').oninput = () => {
    muted = false
    volume()
  }
  function seek(pos) {
    const go = !!source
    halt()
    cursor = Math.max(0, Math.min(spec.duration, pos))
    mark()
    if (go) play()
  }
  $('wave').onclick = (e) =>
    seek(((e.offsetX / $('wave').clientWidth - 0.025) / 0.95) * spec.duration)
  $('wave').onkeydown = (e) => {
    if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault()
      seek(cursor + (e.key === 'ArrowRight' ? 1 : -1) * spec.duration * 0.05)
    }
  }
  function draw() {
    const canvas = $('wave'),
      ratio = Math.min(devicePixelRatio || 1, 2)
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !audio) return
    canvas.width = w * ratio
    canvas.height = h * ratio
    const c = canvas.getContext('2d')
    c.scale(ratio, ratio)
    const x0 = w * 0.025,
      mid = h * 0.46,
      step = w < 500 ? 2.3 : 3.25,
      cols = Math.floor((w * 0.95) / step)
    const nums = w < 500 ? 4 : 8
    c.fillStyle = '#fcf6ff28'
    for (let i = 0; i <= nums * 4; i++) {
      const x = x0 + (i * w * 0.95) / (nums * 4)
      if (!(i % 4)) c.fillRect(x, 0, 1, h * 0.87)
      c.fillRect(x, h * 0.86, 1, i % 4 ? 3 : 6)
    }
    $('ticks').replaceChildren(
      ...Array.from({ length: nums + 1 }, (_, i) =>
        el('span', '', ((i * spec.duration) / nums).toFixed(2) + 's'),
      ),
    )
    const values = [],
      n = audio[0].length
    for (let j = 0; j < cols; j++) {
      let v = 0
      for (let i = Math.floor((n * j) / cols); i < Math.floor((n * (j + 1)) / cols); i++)
        v = Math.max(v, Math.abs(audio[0][i]), Math.abs(audio[1]?.[i] || 0))
      values.push(v)
    }
    const max = Math.max(0.001, ...values)
    const g = c.createLinearGradient(0, mid - h * 0.32, 0, mid + h * 0.32)
    g.addColorStop(0, '#efffff')
    g.addColorStop(0.47, '#f6ffff')
    g.addColorStop(1, '#c0eaff')
    c.fillStyle = g
    c.shadowColor = '#1507498c'
    c.shadowBlur = 4
    values.forEach((v, i) => {
      const size = Math.max(1.3, (v / max) ** 0.81 * h * 0.325)
      c.fillRect(x0 + (i * w * 0.95) / cols, mid - size, step * 0.72, size * 2)
    })
  }
  new ResizeObserver(draw).observe($('sky'))
  let scheduled
  function buildAudio() {
    clearTimeout(scheduled)
    scheduled = 0
    halt()
    audio = S.render(spec)
    $('total').textContent = time(spec.duration)
    $('wave').setAttribute('aria-valuemax', spec.duration)
    draw()
  }
  function changed() {
    clearTimeout(scheduled)
    halt()
    scheduled = setTimeout(buildAudio, 95)
  }
  function listen() {
    if (scheduled) buildAudio()
    play()
  }

  function fill(r) {
    r.style.setProperty('--pct', (100 * (+r.value - r.min)) / (r.max - r.min) + '%')
  }
  function slider(obj, key, lo, hi, step, title, format, symbol, global = false) {
    const box = el('div', 'knob'),
      head = el('label', '', title),
      out = el('output')
    const r = el('input')
    r.type = 'range'
    r.min = lo
    r.max = hi
    r.step = step
    r.value = obj[key]
    r.setAttribute('aria-label', title)
    if (symbol) head.prepend(icon(symbol))
    head.append(out)
    function value() {
      fill(r)
      out.textContent = format(+r.value)
      r.setAttribute('aria-valuetext', out.textContent)
    }
    value()
    let editing = false
    r.oninput = () => {
      if (global && !editing) {
        remember()
        editing = true
      }
      obj[key] = +r.value
      value()
      if (global) changed()
    }
    r.onchange = () => {
      editing = false
    }
    box.append(head, r)
    return box
  }
  const percent = (x) => x + '%',
    st = (x) => (x > 0 ? '+' : '') + x + ' st',
    hz = (x) => x + ' Hz'
  function knobs() {
    const d = spec
    const controls = [
      ['duration', 0.05, 15, 0.01, t('길이', 'Duration'), (v) => v.toFixed(2) + ' s', 'clock-3'],
      ['pitch', -12, 12, 0.5, t('음높이', 'Pitch'), st, 'music-2'],
      ['attack', 0, 100, 1, t('어택', 'Attack'), percent, 'move-right'],
      ['release', 0, 100, 1, t('릴리즈', 'Release'), percent, 'move-left'],
      ['brightness', 0, 100, 1, t('밝기', 'Brightness'), percent, 'sun'],
      ['reverb', 0, 100, 1, t('잔향', 'Reverb'), percent, 'waves'],
    ]
    $('knobs').replaceChildren(
      ...controls.map((args) => {
        const box = slider(d, ...args, true)
        const [key, min, max, step, name] = args
        const number = box.querySelector('output')
        const change = () => {
          const value = input(d[key], () => {})
          value.type = 'number'
          value.min = min
          value.max = max
          value.step = step
          value.required = true
          const apply = button(
            t('적용', 'Apply'),
            () => {
              if (!value.reportValidity()) return
              remember()
              d[key] = +value.value
              close()
              knobs()
              buildAudio()
            },
            'check',
            'btn primary',
          )
          value.onkeydown = (e) => {
            if (e.key === 'Enter') apply.click()
          }
          modal(name, label(min + ' – ' + max, value), apply)
          value.focus()
          value.select()
        }
        if (['attack', 'release'].includes(args[0]) && d.loop) {
          box.querySelector('input').disabled = true
          box.querySelector('output').textContent = t('루프', 'Loop')
        } else {
          number.setAttribute('role', 'button')
          number.tabIndex = 0
          number.onclick = change
          hint(number, name + ' · ' + t('숫자 입력', 'Enter value'))
          number.onkeydown = (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              e.stopPropagation()
              change()
            }
          }
        }
        return box
      }),
    )
  }
  function tracks() {
    const colors = ['#7653eb', '#258bc5', '#ed8b37', '#15a981', '#c25497']
    const images = ['audio-lines', 'waves', 'wind', 'music-2', 'sparkles']
    $('layerCount').textContent = spec.layers.length
    $('add').disabled = spec.layers.length >= 8
    $('tracks').replaceChildren(
      ...spec.layers.map((l, i) => {
        const row = el('div', 'track' + (l.muted ? ' off' : ''))
        row.style.setProperty('--accent', colors[i % colors.length])
        const edit = () => layerDialog(i)
        const name = S.names[l.type][lang]
        const head = el('div', 'trackHead'),
          line = el('div'),
          out = el('output', '', percent(l.gain))
        head.append(button(name, edit, null, 'trackName'), out)
        const handle = slider(
          l,
          'gain',
          0,
          100,
          1,
          name + ' ' + t('음량', 'volume'),
          percent,
          null,
          true,
        ).querySelector('input')
        handle.addEventListener('input', () => (out.textContent = percent(l.gain)))
        line.append(head, handle)
        const mute = button(
          name + ' ' + (l.muted ? t('음소거 해제', 'Unmute') : t('음소거', 'Mute')),
          () => {
            remember()
            l.muted = !l.muted
            tracks()
            buildAudio()
          },
          l.muted ? 'volume-x' : 'volume-2',
          'icon',
        )
        mute.setAttribute('aria-pressed', String(l.muted))
        row.append(
          button(name + ' ' + t('편집', 'Edit'), edit, images[i % images.length], 'icon tile'),
          line,
          mute,
          button(t('레이어 설정', 'Layer settings') + ' ' + (i + 1), edit, 'settings-2', 'icon'),
        )
        return row
      }),
    )
  }
  function layerDialog(index) {
    const adding = index == null
    const l = adding ? S.layer('sine', 55) : clone(spec.layers[index])
    const extra = el('div', 'pair')
    const curves = () => {
      extra.hidden = !['sine', 'triangle', 'square', 'noise', 'vector'].includes(l.type)
      extra.replaceChildren(
        slider(l, 'hz', 30, 12000, 1, t('시작 주파수', 'Start'), hz),
        slider(l, 'endHz', 30, 12000, 1, t('끝 주파수', 'End'), hz),
      )
    }
    curves()
    const voice = select(
      Object.entries(S.names).map(([k, v]) => [k, v[lang]]),
      l.type,
      (key) => {
        l.type = key
        curves()
      },
    )
    const pair = el('div', 'pair')
    pair.append(
      slider(l, 'gain', 0, 100, 1, t('음량', 'Gain'), percent),
      slider(l, 'pitch', -24, 24, 1, t('음높이', 'Pitch'), st),
      slider(l, 'start', 0, 95, 1, t('시작 위치', 'Start position'), percent),
      slider(l, 'span', 5, 100, 1, t('남은 구간 중 길이', 'Remaining span'), percent),
      slider(l, 'pan', -100, 100, 1, t('좌우 균형', 'Pan'), (x) =>
        x === 0 ? 'C' : (x > 0 ? 'R ' : 'L ') + Math.abs(x),
      ),
      option(t('역재생', 'Reverse'), l.reverse, (v) => (l.reverse = v)),
    )
    const act = el('div', 'pair')
    const done = button(
      t('적용', 'Apply'),
      () => {
        remember()
        if (adding) spec.layers.push(l)
        else spec.layers[index] = l
        close()
        tracks()
        buildAudio()
        play()
      },
      'check',
      'btn primary',
    )
    const remove = button(
      t('삭제', 'Delete'),
      () => {
        remember()
        spec.layers.splice(index, 1)
        close()
        tracks()
        buildAudio()
      },
      'trash-2',
      'btn danger',
    )
    remove.disabled = spec.layers.length === 1
    const preview = button(
      t('단독 재생', 'Solo'),
      () => {
        halt()
        audio = S.render({ ...spec, layers: [{ ...l, muted: false }] })
        play()
      },
      'play',
    )
    act.append(adding ? preview : remove, done)
    $('dialog').addEventListener(
      'close',
      () => {
        if (audio === soloAudio) buildAudio()
      },
      { once: true },
    )
    let soloAudio
    preview.addEventListener('click', () => {
      soloAudio = audio
    })
    const elements = [label(t('소리 선택', 'Sound'), voice), extra, pair]
    if (!adding) elements.push(preview)
    modal(adding ? t('레이어 추가', 'Add layer') : t('레이어 편집', 'Edit layer'), ...elements, act)
  }
  $('add').onclick = () => layerDialog(null)
  $('reset').onclick = () => {
    remember()
    spec = S.restyle(base, S.styleOf(spec.id))
    comparison = { start: base, last: JSON.stringify(spec) }
    refresh()
  }
  function vary(s, seed) {
    const result = clone(s),
      rnd = S.random(seed)
    result.seed = seed
    const adjust = (value, amount, lo, hi) =>
      Math.min(hi, Math.max(lo, Math.round(value + (rnd() - 0.5) * amount)))
    result.pitch = adjust(s.pitch, 7, -12, 12)
    result.brightness = adjust(s.brightness, 31, 5, 100)
    result.reverb = adjust(s.reverb, 28, 0, 100)
    for (const l of result.layers) {
      l.pitch = adjust(l.pitch, 5, -24, 24)
      if (l.gain) l.gain = adjust(l.gain, 20, 4, 100)
    }
    return result
  }
  $('vary').onclick = () => {
    remember()
    spec = vary(spec, crypto.getRandomValues(new Uint32Array(1))[0] % 1000000)
    refresh()
    play()
  }
  $('seed').onclick = () => {
    const value = input(spec.seed, () => {})
    value.type = 'number'
    value.min = 0
    value.max = 4294967295
    value.required = true
    modal(
      t('랜덤 시드', 'Random seed'),
      el(
        'p',
        '',
        t(
          '같은 설계도와 시드로 동일한 변주를 다시 만들 수 있습니다.',
          'Reuse this seed with the same design to recreate a take.',
        ),
      ),
      value,
      button(
        t('적용', 'Apply'),
        () => {
          if (!value.reportValidity()) return
          remember()
          spec.seed = +value.value
          refresh()
          close()
          play()
        },
        'check',
        'btn primary',
      ),
    )
  }
  // Compare styles against one snapshot so slider rounding and capped gains
  // don't accumulate. A manual edit becomes the anchor for the next comparison.
  function changeStyle(p) {
    if (S.styleOf(spec.id) === p) {
      halt()
      listen()
      return
    }
    const source = comparison?.last === JSON.stringify(spec) ? comparison.start : clone(spec)
    remember()
    spec = S.restyle(source, p)
    comparison = { start: source, last: JSON.stringify(spec) }
    refresh()
    play()
  }
  const styleIcons = ['audio-lines', 'weight', 'feather', 'sparkles', 'zap']
  const styleButtons = S.styles.map((_, p) => {
    const b = button('', () => changeStyle(p), styleIcons[p], 'styleChoice')
    b.append(el('span'))
    $('styles').append(b)
    return b
  })
  function displayStyles() {
    const p = S.styleOf(spec.id)
    styleButtons.forEach((b, i) => {
      b.lastChild.textContent = S.styles[i][lang]
      b.setAttribute('aria-pressed', String(i === p))
    })
  }

  function refresh() {
    displayStyles()
    $('name').textContent = title(spec)
    $('name').title = title(spec)
    $('channels').textContent = spec.channels === 1 ? 'Mono' : 'Stereo'
    $('seedValue').textContent = spec.seed
    repeat = spec.loop
    $('repeat').classList.toggle('on', repeat)
    $('repeat').setAttribute('aria-pressed', String(repeat))
    knobs()
    tracks()
    buildAudio()
    historyUI()
    volume()
    list()
  }
  function translateUI() {
    document.documentElement.lang = lang ? 'en' : 'ko'
    document
      .querySelectorAll('[data-t]')
      .forEach((node) => (node.textContent = translate(node.dataset.t)))
    document
      .querySelectorAll('[data-tip]')
      .forEach((node) => hint(node, translate(node.dataset.tip)))
    $('search').placeholder = t('효과음 검색', 'Search sounds')
    $('search').setAttribute('aria-label', $('search').placeholder)
    const group = $('category').value
    $('category').replaceChildren(
      new Option(t('전체 카테고리', 'All categories'), ''),
      ...S.groups.map((label, i) => new Option(label[lang], i)),
    )
    $('category').value = group
    refresh()
  }
  $('lang').onclick = () =>
    modal(
      t('언어', 'Language'),
      ...['한국어', 'English'].map((name, i) =>
        button(
          name,
          () => {
            lang = i
            write('lang', lang)
            translateUI()
            close()
          },
          lang === i ? 'check' : null,
        ),
      ),
    )
  function licenseLink(href, text) {
    const link = el('a', '', text)
    link.href = href
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    return link
  }
  const audioRights = [
    '기본·생성 효과음은 무료로 상업적 이용, 수정, 재배포가 가능합니다. 출처 표기는 필요 없습니다.',
    'Use, edit and redistribute preset and generated sounds for free, even commercially. No credit required.',
  ]
  const audioScope = [
    '프로젝트가 보유한 음원 권리에만 적용됩니다.',
    'Covers only the project’s rights in the audio.',
  ]
  function audioTerms() {
    const notice = el('p', 'audioTerms', t(...audioRights))
    notice.append(el('br'), licenseLink('audio-license.txt', 'CC0 1.0'), ' · ', t(...audioScope))
    return notice
  }
  $('guide').onclick = () => {
    const legal = el('p')
    legal.append(
      licenseLink(
        'https://github.com/sar1241/game-sfx-skill/blob/main/LICENSE',
        t('프로젝트 코드 · MIT', 'Project code · MIT'),
      ),
      ' · ',
      licenseLink('vendor/NOTICE.txt', t('외부 구성 요소 라이선스', 'Third-party licenses')),
    )
    modal(
      t('스튜디오 사용법', 'Studio guide'),
      el(
        'p',
        '',
        t(
          '1. 기본 효과음 200개 중 하나를 고른 뒤 파형 위에서 스타일을 바꿔 들어보세요. 레이어를 편집하거나 추가해서 나만의 소리를 만들 수 있습니다.',
          '1. Pick one of 200 sounds, then compare the five styles above the waveform. Edit or add layers to make it your own.',
        ),
      ),
      el(
        'p',
        '',
        t(
          '2. 파형을 누르면 재생 위치가 바뀝니다. 스페이스바로 재생을 전환하고, 랜덤 변주로 다른 소리를 비교하세요. 반복 버튼은 미리듣기용입니다.',
          '2. Click the waveform to seek. Use Space to play or pause, Randomize to vary a sound, and Repeat to preview it continuously.',
        ),
      ),
      el(
        'p',
        '',
        t(
          '3. 저장한 소리와 즐겨찾기는 이 브라우저에만 남습니다. 설계도 JSON 파일로 백업하거나 Codex 스킬에서 다시 렌더링할 수 있습니다.',
          '3. Saved sounds and favorites stay in this browser. Export a JSON design as a backup or render it with the Codex skill.',
        ),
      ),
      el(
        'p',
        '',
        t(
          '4. 다운로드에서 형식과 채널을 선택하세요. 발소리나 위치가 중요한 효과에는 모노, 배경음에는 스테레오를 권장합니다.',
          '4. Download in your preferred format and channel layout. Try mono for positional sounds and stereo for ambience.',
        ),
      ),
      audioTerms(),
      legal,
    )
  }
  function filename(s) {
    const stem = title(s)
      .normalize('NFC')
      .replace(/[^가-힣a-z0-9_-]+/gi, '_')
      .slice(0, 60)
    const style = S.styleOf(s.id)
    return 'sfx-' + stem + (style ? '-' + S.styles[style][1].toLowerCase() : '') + '-' + s.seed
  }
  $('design').onclick = () =>
    download(
      new Blob([JSON.stringify(spec, null, 2)], { type: 'application/json' }),
      filename(spec) + '.json',
    )
  $('load').onclick = $('import').onclick = () => $('file').click()
  $('file').onchange = async () => {
    const f = $('file').files[0]
    $('file').value = ''
    if (!f) return
    try {
      if (f.size > 65536 || !f.name.toLowerCase().endsWith('.json')) throw Error()
      const data = S.validate(JSON.parse(await f.text()))
      openSound(data, null, false)
      notify(t('설계도를 불러왔습니다', 'Design imported'))
    } catch {
      libraryOpen(false)
      notify(
        t(
          '스튜디오 설계도 JSON을 확인하세요 (최대 64 KB)',
          'Check the studio JSON design (max 64 KB)',
        ),
      )
    }
  }
  $('export').onclick = () => {
    const item = clone(spec)
    let format = 'wav'
    const types = select(
      [
        ['wav', 'WAV · 24 bit PCM'],
        ['wav16', 'WAV · 16 bit PCM'],
        ['ogg', 'OGG · Vorbis'],
        ['mp3', 'MP3 · 192 kbps'],
        ['zip', t('ZIP · WAV 변주 5개 + 설계도', 'ZIP · 5 WAV variations + designs')],
      ],
      format,
      (v) => (format = v),
    )
    const channels = select(
      [
        ['2', t('스테레오', 'Stereo')],
        ['1', t('모노', 'Mono')],
      ],
      item.channels,
      (v) => (item.channels = +v),
    )
    const loop = option(
      t('루프 파일 만들기 (경계 크로스페이드)', 'Seamless loop (crossfade)'),
      item.loop,
      (v) => (item.loop = v),
    )
    const feedback = el(
      'p',
      '',
      t(
        '게임용 원본과 반복 재생에는 WAV를 권장합니다.',
        'WAV is recommended for game masters and loops.',
      ),
    )
    const go = button(
      t('다운로드', 'Download'),
      async () => {
        const specCopy = clone(item),
          fmt = format
        go.disabled = true
        feedback.textContent = t('파일을 만들고 있습니다…', 'Preparing audio…')
        try {
          const data = S.render(specCopy)
          if (!S.peak(data)) {
            feedback.textContent = t(
              '소리가 없습니다. 레이어 음량을 확인하세요.',
              'Silent sound. Check layer volume.',
            )
            return
          }
          const stem = filename(specCopy)
          if (fmt === 'zip') {
            const files = []
            for (let i = 0; i < 5; i++) {
              if (!go.isConnected || !$('dialog').open) return
              const take = i ? vary(specCopy, (specCopy.seed + i * 971) >>> 0) : specCopy
              const key = 'take_0' + (i + 1)
              files.push(
                [key + '.wav', S.wav(i ? S.render(take) : data)],
                [key + '.json', new TextEncoder().encode(JSON.stringify(take, null, 2))],
              )
              await new Promise((resolve) => setTimeout(resolve, 0))
            }
            const terms = [
              'Game SFX Studio · CC0 1.0 Universal (CC0-1.0)',
              'https://creativecommons.org/publicdomain/zero/1.0/',
              '',
              audioRights[0],
              audioScope[0],
              '',
              audioRights[1],
              audioScope[1],
              '',
              'https://sar1241.github.io/game-sfx-skill/audio-license.txt',
              '',
            ].join('\n')
            files.push(['audio-license.txt', new TextEncoder().encode(terms)])
            if (go.isConnected) download(packFiles(files), stem + '.zip')
          } else {
            const blob = await encodeSound(data, fmt)
            if (go.isConnected && $('dialog').open)
              download(blob, stem + '.' + (fmt === 'wav16' ? 'wav' : fmt))
          }
          if (go.isConnected && $('dialog').open) {
            if (spec.channels !== specCopy.channels || spec.loop !== specCopy.loop) {
              remember()
              spec = specCopy
              refresh()
            }
            close()
          }
        } catch (error) {
          feedback.textContent = t(
            '파일을 만들 수 없습니다. WAV 형식을 선택해 주세요.',
            'Encoding failed. Try exporting WAV.',
          )
        } finally {
          go.disabled = false
        }
      },
      'download',
      'btn primary',
    )
    modal(
      t('효과음 다운로드', 'Download sound'),
      el('p', '', title(spec) + ' · ' + spec.duration.toFixed(2) + ' s · 48 kHz'),
      label(t('파일 형식', 'File format'), types),
      label(t('채널', 'Channels'), channels),
      loop,
      feedback,
      audioTerms(),
      go,
    )
  }
  document.addEventListener('keydown', (e) => {
    if ($('dialog').open) return
    if (e.key === 'Escape') {
      libraryOpen(false)
      halt()
      return
    }
    if (e.target.matches('input,select,textarea')) return
    if (e.key === ' ' && !e.repeat && !e.target.closest('.styleChoice')) {
      e.preventDefault()
      $('play').click()
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      $(e.shiftKey ? 'redo' : 'undo').click()
    }
    if (e.key === '/') {
      e.preventDefault()
      if (innerWidth <= 840) libraryOpen(true)
      $('search').focus()
    }
  })
  translateUI()
  if (linkedSound) document.querySelector('#rows .active')?.scrollIntoView({ block: 'nearest' })
})()
