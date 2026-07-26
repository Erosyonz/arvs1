#!/usr/bin/env node
const fs = require('fs')
const zlib = require('zlib')

const width = 1200
const height = 630
// RGB solid background color (e.g., #2563EB blue)
const r = 37
const g = 99
const b = 235

function crc32(buf) {
  let table = crc32.table
  if (!table) {
    table = crc32.table = new Uint32Array(256)
    for (let n = 0; n < 256; n++) {
      let c = n
      for (let k = 0; k < 8; k++) c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1))
      table[n] = c >>> 0
    }
  }
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff]
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type)
  const crcBuf = Buffer.alloc(4)
  const crc = crc32(Buffer.concat([typeBuf, data]))
  crcBuf.writeUInt32BE(crc, 0)
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

// PNG signature
const sig = Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A])

// IHDR
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(width, 0)
ihdr.writeUInt32BE(height, 4)
ihdr.writeUInt8(8, 8) // bit depth
ihdr.writeUInt8(2, 9) // color type RGB
ihdr.writeUInt8(0, 10) // compression
ihdr.writeUInt8(0, 11) // filter
ihdr.writeUInt8(0, 12) // interlace

// Build raw image data: each scanline starts with filter byte 0
const row = Buffer.alloc(1 + 3 * width)
row[0] = 0
for (let x = 0; x < width; x++) {
  const idx = 1 + x * 3
  row[idx] = r
  row[idx+1] = g
  row[idx+2] = b
}

const raw = Buffer.alloc(row.length * height)
for (let y = 0; y < height; y++) row.copy(raw, y * row.length)

const compressed = zlib.deflateSync(raw)

const ihdrChunk = chunk('IHDR', ihdr)
const idatChunk = chunk('IDAT', compressed)
const iendChunk = chunk('IEND', Buffer.alloc(0))

const out = Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk])
fs.writeFileSync('public/preview.png', out)
console.log('Wrote public/preview.png', width, 'x', height)
