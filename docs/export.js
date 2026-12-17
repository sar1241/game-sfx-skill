'use strict'
// Store PCM files in a standard, uncompressed ZIP. Filenames are generated here.
function packFiles(files) {
  const local = [],
    central = [],
    encoder = new TextEncoder()
  const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
    return n
  })
  let offset = 0,
    centralSize = 0
  for (const [name, bytes] of files) {
    let crc = 0xffffffff
    for (const x of bytes) crc = crcTable[(crc ^ x) & 255] ^ (crc >>> 8)
    const text = encoder.encode(name)
    const header = new Uint8Array(30 + text.length)
    const view = new DataView(header.buffer)
    view.setUint32(0, 0x04034b50, true)
    view.setUint16(4, 20, true)
    view.setUint16(6, 0x800, true)
    view.setUint16(12, 33, true)
    view.setUint32(14, crc ^ 0xffffffff, true)
    view.setUint32(18, bytes.length, true)
    view.setUint32(22, bytes.length, true)
    view.setUint16(26, text.length, true)
    header.set(text, 30)
    local.push(header, bytes)
    const item = new Uint8Array(46 + text.length),
      ref = new DataView(item.buffer)
    ref.setUint32(0, 0x02014b50, true)
    ref.setUint16(4, 20, true)
    item.set(header.subarray(4, 30), 6)
    ref.setUint32(42, offset, true)
    item.set(text, 46)
    central.push(item)
    centralSize += item.length
    offset += header.length + bytes.length
  }
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, centralSize, true)
  end.setUint32(16, offset, true)
  return new Blob([...local, ...central, end], { type: 'application/zip' })
}
async function encodeSound(samples, format) {
  if (format === 'wav' || format === 'wav16')
    return new Blob([GameSFX.wav(samples, format === 'wav' ? 24 : 16)], { type: 'audio/wav' })
  if (!['mp3', 'ogg'].includes(format)) throw Error('Invalid type')
  const mp3 = format === 'mp3',
    type = mp3 ? 'audio/mpeg' : 'audio/ogg'
  const binary = await fetch('vendor/' + format + '.wasm')
  if (!binary.ok) throw Error('Encoder unavailable')
  const codec = await WasmMediaEncoder.createEncoder(type, await binary.arrayBuffer())
  codec.configure({
    sampleRate: GameSFX.RATE,
    channels: samples.length,
    ...(mp3 ? { bitrate: 192, outputSampleRate: 48000 } : { vbrQuality: 6 }),
  })
  const chunks = []
  for (let i = 0; i < samples[0].length; i += 8192) {
    chunks.push(codec.encode(samples.map((c) => c.subarray(i, i + 8192))).slice())
  }
  chunks.push(codec.finalize().slice())
  return new Blob(chunks, { type })
}
function download(blob, filename) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
