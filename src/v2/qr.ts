/* ============================================================
   A small QR code maker (text of up to 106 letters; error correction M),
   so no outside service sees who shares what. Returns rows of true (black)
   and false (white), without the white border.
   ============================================================ */
const ECC = [0, 10, 16, 26, 18, 24, 16]     // correction bytes in each block, for sizes 1 to 6
const BLOCKS = [0, 1, 1, 1, 2, 2, 4]
const DATA = [0, 16, 28, 44, 64, 86, 108]   // data bytes in all

/** multiply in the number field QR codes use */
const mul = (a: number, b: number) => {
  let z = 0
  for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((b >>> i) & 1) * a }
  return z
}
function correction(data: number[], n: number) {
  const g: number[] = Array(n - 1).fill(0).concat(1)
  for (let i = 0, root = 1; i < n; i++, root = mul(root, 2))
    for (let j = 0; j < n; j++) { g[j] = mul(g[j], root); if (j + 1 < n) g[j] ^= g[j + 1] }
  const r: number[] = Array(n).fill(0)
  for (const b of data) { const f = b ^ r.shift()!; r.push(0); g.forEach((c, i) => { r[i] ^= mul(c, f) }) }
  return r
}
const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0, (_, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
  (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0,
]

export function qr(text: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)]
  const v = DATA.findIndex(d => d >= bytes.length + 2)
  if (v < 1) throw new Error('Too long for a QR code')

  // the text as bits: kind (bytes), length, bytes, then filling
  const bits: number[] = []
  const put = (val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1) }
  put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8))
  put(0, Math.min(4, DATA[v] * 8 - bits.length))
  while (bits.length % 8) bits.push(0)
  for (let p = 0xec; bits.length < DATA[v] * 8; p ^= 0xec ^ 0x11) put(p, 8)
  const all = Array.from({ length: DATA[v] }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b) => a * 2 + b, 0))

  // split into blocks, add the correction bytes, and deal them out in turn
  const len = DATA[v] / BLOCKS[v]
  const blocks = Array.from({ length: BLOCKS[v] }, (_, i) => all.slice(i * len, (i + 1) * len))
  const fixes = blocks.map(b => correction(b, ECC[v]))
  const stream: number[] = []
  for (let i = 0; i < len; i++) blocks.forEach(b => stream.push(b[i]))
  for (let i = 0; i < ECC[v]; i++) fixes.forEach(b => stream.push(b[i]))

  // the fixed patterns
  const n = v * 4 + 17
  const on = Array.from({ length: n }, () => Array<boolean>(n).fill(false))
  const fixed = Array.from({ length: n }, () => Array<boolean>(n).fill(false))
  const set = (x: number, y: number, b: boolean) => { if (x >= 0 && y >= 0 && x < n && y < n) { on[y][x] = b; fixed[y][x] = true } }
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0) }
  const ring = (cx: number, cy: number, r: number, white: number[]) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) set(cx + x, cy + y, !white.includes(Math.max(Math.abs(x), Math.abs(y))))
  }
  ring(3, 3, 4, [2, 4]); ring(n - 4, 3, 4, [2, 4]); ring(3, n - 4, 4, [2, 4])
  if (v > 1) ring(n - 7, n - 7, 2, [1])
  const format = (mask: number) => {
    let rem = mask
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const f = ((mask << 10) | rem) ^ 0x5412, b = (i: number) => ((f >>> i) & 1) === 1
    for (let i = 0; i <= 5; i++) set(8, i, b(i))
    set(8, 7, b(6)); set(8, 8, b(7)); set(7, 8, b(8))
    for (let i = 9; i < 15; i++) set(14 - i, 8, b(i))
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, b(i))
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, b(i))
    set(8, n - 8, true)
  }
  format(0)

  // the bytes, in a zigzag from the bottom right
  let k = 0
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let s = 0; s < n; s++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - s : s
      if (!fixed[y][x] && k < stream.length * 8) { on[y][x] = ((stream[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++ }
    }
  }

  // eight ways to mix black and white: keep the one that is easiest to scan
  const flip = (m: number) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fixed[y][x] && MASKS[m](x, y)) on[y][x] = !on[y][x] }
  const score = () => {
    let p = 0, black = 0
    for (let a = 0; a < n; a++) for (const at of [(i: number) => on[a][i], (i: number) => on[i][a]]) {
      let run = 1
      for (let i = 1; i <= n; i++) if (i < n && at(i) === at(i - 1)) run++; else { if (run >= 5) p += run - 2; run = 1 }
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (on[y][x]) black++
      if (x && y && on[y][x] === on[y - 1][x] && on[y][x] === on[y][x - 1] && on[y][x] === on[y - 1][x - 1]) p += 3
    }
    return p + Math.floor(Math.abs(black / (n * n) - .5) * 20) * 10
  }
  let best = 0, low = Infinity
  for (let m = 0; m < 8; m++) { flip(m); format(m); const s = score(); if (s < low) { low = s; best = m } flip(m) }
  flip(best); format(best)
  return on
}
