import { useEffect, useRef } from 'react'
import { img } from '../shared'
import { canMove } from './motion'

/* ============================================================
   The "C" of the Change logo with a round Earth turning inside it;
   with world, the whole logo on the world map (the client's picture),
   its Earth turning too. The Earth is drawn here in code (no picture file):
   simplified coastlines are painted on a flat map once, and each
   frame wraps that map round a ball.
   ============================================================ */

/** Coastlines as "longitude,latitude" points, simplified by hand. */
const LAND = [
  // North and Central America, Greenland and the northern islands
  '-168,66 -162,70 -156,71 -141,70 -128,70 -115,69 -108,68 -96,68 -94,72 -90,69 -82,68 -86,65 -94,61 -94,58 -88,56.5 -82,55 -82,52 -79,51.5 -79,55 -77,57 -78,62 -73,62 -69,59 -65,60 -61,56 -56,53 -56,51.5 -60,50 -66,50 -70,47 -65,49 -64,46 -60,46 -66,43.5 -70,43.5 -70,41.5 -74,40.5 -76,37 -76,35 -81,31.5 -80,27 -80.5,25 -82,27 -83,30 -89,30 -94,29.5 -97,27.5 -97.5,22 -95,18.5 -91,18.5 -90.5,21 -87,21.5 -88,16 -84,15.8 -83.5,11 -81,8.8 -79,9.5 -77.5,8.5 -80,7.3 -83,8.3 -86,11 -88,13 -94,16 -97,15.8 -102,18 -105.5,20.5 -106,23 -109,26 -113,31 -114.7,31.5 -112,27.5 -109.5,23 -112,25 -115,28.5 -117,32.5 -121,35 -124,40 -124,47 -123,49 -128,51.5 -131,55 -135,58.5 -140,60 -147,61 -152,59 -158,56.5 -164,54.7 -158,58.5 -162,59 -166,61.5 -161,64.5 -166,64.7',
  '-73,78 -60,82 -35,83.5 -20,81.5 -20,75 -22,71 -32,68 -40,65 -43,60 -48,61 -53,66 -54,70 -58,75',
  '-80,73.5 -72,71 -62,66 -66,62 -72,64.5 -74,68 -88,70.5 -88,73.5', '-117,71 -105,73 -101,69.5 -114,69',
  '-90,77 -88,81 -70,83 -62,82 -76,78.5 -80,76', '-125,72 -120,74 -116,73 -122,71', '-59,47.6 -56,51.5 -53,47',
  '-85,22 -80,23 -74,20 -77.5,20', '-74.4,18.4 -72,19.9 -68.4,18.6 -71,17.8',
  // South America
  '-77.5,8.5 -75,11 -71.7,12.3 -72,11 -68,11 -62,10.6 -60,8.5 -52,5 -50,0 -44,-2.5 -40,-3 -35,-6 -35,-9 -39,-13 -39,-18 -41,-22 -45,-23.5 -48.5,-26 -49,-29 -53,-34 -58,-34.5 -57,-37 -62,-39 -65,-41 -63.5,-42.5 -67,-46 -66,-48 -69,-51 -68.5,-53 -65.5,-55 -69,-55.5 -74,-52 -75.5,-47 -73,-42 -73.5,-37 -71.5,-32 -70.5,-25 -70,-18.5 -76,-14 -79,-8 -81,-5 -80,-2.5 -80,1 -77.5,3.5 -77.5,7',
  // Africa and Madagascar
  '-6,35.8 -2,35 10,37.2 11,33.5 15,32.3 20,31 21,32.8 29,31 32.5,31 34,27.5 37,21 39,16 43,11.7 51,12 48,5 41,-2 39,-6 40.5,-11 40.5,-15 35,-20 35.5,-24 32.8,-26 31,-30 26,-34 20,-34.8 18,-33 15,-27 14.5,-22 12,-17 13.5,-12 12,-6 9,-1 9.5,4 6,4.3 2,6.3 -4,5.2 -8,4.4 -13,8.5 -17,14.7 -16.5,20 -16,24 -13,27.7 -9.7,30 -9,32.8',
  '49.3,-12 50.3,-15.7 47,-25 44,-25 43.5,-22 44.5,-16.5',
  // Europe and Asia
  '-9,37 -9,43 -1.5,43.5 -1.5,46 -4.7,48.5 1.5,50.2 4,52 8,54 8.3,57 10.5,57.7 10,55 14,54 19,54.5 21,57 24,57.2 24,59.2 30,60 25,60.2 21.5,61 21.5,63 25.5,65 22,65.8 17.5,62 17,60.5 19,60 16.5,57 14.5,55.5 12.8,55.6 11,59 8,58 5.3,59 5,62 10,64 14,67.5 20,70 26,71 31,70 40,67.5 41,66.5 33,66.6 37,64 40,64.7 44,66.2 44,68.5 54,68.5 60,69.5 67,69 67,72.5 72,73 72,67 74,68 75,72.5 80,73.5 88,75.2 104,77.7 113,74 127,73 140,72.5 152,71 160,69.7 170,69.8 180,68.9 190,66.1 187,64.4 177.5,62.5 170,60 163,60 162,56.5 157,51 156,57 163,62 155,59.3 142,59.2 135.5,54.7 141,53 140,48.5 135.5,44 131,42.8 127.5,40 129.4,36 126.5,34.5 126.5,37.7 125,39.6 121.5,40.5 118,39 122.5,37 119.3,35 122,31 121.5,28.5 117,23.5 110.5,21 108,21.5 105.7,19 109,13 107,10.5 105,8.7 105,10.5 102.5,12 101,13.4 99.3,10.5 103.3,4.5 104,1.4 101,3 98.3,8.5 98.6,13 97.3,17 94.4,16 94,19 91,22.5 87,21.3 82.3,16.6 80.2,15.5 80,12 77.5,8 74.7,13 72.8,19.5 72.5,21.3 70,21 67,24.8 61.5,25 57,27 51.5,28 48.5,30 50.5,26.5 54,24.2 56.3,26.2 59.7,22.5 55,17.5 45,12.7 43,13 42.5,17 39,21.5 35,28 34.5,31.5 36,36 30.5,36.5 27.3,37 26.3,40 23.5,40.5 24,37.8 22.5,36.5 20,39.7 19.4,41.8 15,44.5 13.6,45.5 12.4,44.3 16,41.8 18.4,40 16.8,39.5 15.7,38 12.5,41.5 9,44.3 4,43.5 3,41.8 -.3,39 -2,36.8 -5.5,36',
  // islands
  '-5.5,50 1.3,51.2 .3,53 -2,55.8 -2,57.6 -5,58.6 -5.5,56 -3,54.5 -5,52', '-10,52 -6.2,52.3 -6,55 -10,54', '-24,65.5 -22,64 -18.5,63.4 -13.7,65 -16,66.5 -20,65.8',
  '80,9.7 81.8,7 80.3,6 79.8,8', '130,31.3 131,34 135.7,35.6 139.8,38.6 140,41.3 142,39.5 140.8,35.7 137,34.6 132,33', '140,42 141.8,45.4 145,43.5 143,42',
  '142,46 142,53.5 143.5,53 143.3,49', '120.2,23 121.5,25.2 121,22', '120.3,18.5 122.2,18.4 121.7,14 124,12.7 120.3,14.5', '122,7 125.5,9.7 126.4,7 125.5,5.7',
  '95.3,5.6 98,4.3 106,-3 105.7,-5.8 102,-4 98.7,1.7', '105.3,-6.8 108.5,-6.7 114.4,-7.8 114.4,-8.7 108,-7.8', '109,1.5 111.3,2.5 115.5,5.5 117,7 119,5.2 117.8,1 116,-4 110.2,-2.9',
  '119.5,-5.5 119.3,-1 120,1 125,1.5 121,.4 121,-1 123.3,-1 121.5,-2 122.5,-5 121,-2.8 120.4,-5.5', '131,-1 134,-.9 135,-3.3 138,-1.7 145,-4.3 147.5,-6 150.8,-10.5 147,-9.7 143,-9 138,-8.3 138,-5.7 133,-4',
  // Australia, Tasmania, New Zealand
  '114,-22 114,-26 115.7,-32 115,-34.3 118,-35 123.5,-34 129,-31.7 132,-32 136,-34.8 138,-33 138,-35.7 140.5,-38 146.3,-39 150,-37.5 153,-32 153.3,-25 149,-20.5 146,-19 145.3,-15 142.5,-10.8 141.5,-14 140.8,-17.5 136,-15.5 136.7,-12.2 132.5,-11.3 130,-14 128,-15 125.5,-14.2 122.2,-18 118,-20.5',
  '144.7,-40.8 148.2,-40.9 147,-43.6 146,-43.5', '172.8,-34.5 178.3,-37.8 175.3,-41.5 173.9,-39.3 174.8,-37', '172.7,-40.6 174.2,-41.5 170.7,-45.9 168.5,-46.6 166.6,-45.8',
  '52,71.5 57,75 68,77 57,72 55,70.7', '12,79.5 22,80.3 20,77.5 16,76.7',
  // Antarctica
  '-180,-78 -150,-77 -130,-74 -100,-73 -75,-73 -60,-64 -62,-74 -40,-78 -20,-74 0,-70 50,-67 80,-68 110,-66 140,-66.5 165,-71 170,-78 180,-78 180,-90 -180,-90',
]
/** Black Sea, Caspian Sea */
const SEAS = ['28,42 28.5,44 31,46.5 33,46 33.5,44.6 35.5,45.2 39,47 37.5,45 41.5,42.5 41.5,41.3 35,42 31,41.2', '47,45 51,47 53,45 50.5,44.5 54,41 54,37 49.5,37.5 49.5,40.5']
const HOME = { lon: 80.65, lat: 16.5 }   // Vijayawada
const MW = 1440, MH = 720
const D = Math.PI / 180

/** The flat map: how much land (0–255) there is at each spot. */
let flat: Uint8Array | null = null
function map() {
  if (flat) return flat
  const c = document.createElement('canvas')
  c.width = MW; c.height = MH
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.lineJoin = 'round'; g.lineWidth = 3
  const paint = (s: string) => {
    for (const off of [0, -360]) {   // twice, for land that crosses the date line
      g.beginPath()
      s.split(' ').forEach(p => { const [x, y] = p.split(',').map(Number); g.lineTo((x + off + 180) / 360 * MW, (90 - y) / 180 * MH) })
      g.closePath(); g.fill(); g.stroke()
    }
  }
  LAND.forEach(paint)
  g.globalCompositeOperation = 'destination-out'
  SEAS.forEach(paint)
  const px = g.getImageData(0, 0, MW, MH).data
  flat = new Uint8Array(MW * MH)
  for (let i = 0; i < flat.length; i++) flat[i] = px[i * 4 + 3]
  return flat
}

const TILT = 14 * D          // leans towards us a little, so India sits near the middle
const TURN = 360 / 26        // degrees a second

export default function LogoGlobe({ world = false }: { world?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext('2d')
    if (!cv || !g) return
    const land = map()
    let n = 0, raf = 0, last = 0, lon = 62, seen = false
    let row = new Int32Array(0), side = new Float32Array(0), edge = new Float32Array(0), light = new Float32Array(0)
    let pic: ImageData | null = null

    /** for every dot of the ball: which line of the map it shows, how far round it is, and how lit it is */
    const size = () => {
      const want = Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1))
      if (!want || want === n) return
      n = cv.width = cv.height = want
      row = new Int32Array(n * n); side = new Float32Array(n * n); edge = new Float32Array(n * n); light = new Float32Array(n * n)
      pic = g.createImageData(n, n)
      const R = n / 2
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const k = j * n + i, x = (i + .5 - R) / R, y = (R - j - .5) / R, d = Math.hypot(x, y)
        edge[k] = Math.max(0, Math.min(1, (1 - d) * R + .5))
        if (!edge[k]) continue
        const z = Math.sqrt(Math.max(0, 1 - d * d))
        const y1 = y * Math.cos(TILT) + z * Math.sin(TILT), z1 = -y * Math.sin(TILT) + z * Math.cos(TILT)
        row[k] = Math.min(MH - 1, Math.floor((.5 - Math.asin(Math.max(-1, Math.min(1, y1))) / Math.PI) * MH)) * MW
        side[k] = Math.atan2(x, z1) / (2 * Math.PI) * MW
        light[k] = Math.max(0, Math.min(1, .3 + .75 * (z * .72 - x * .42 + y * .5)))
      }
      draw()
    }
    const draw = () => {
      if (!pic) return
      const px = pic.data, shift = (lon + 180) / 360 * MW + MW * 2, rim = 1.5 / (n / 2)
      for (let k = 0; k < edge.length; k++) {
        const a = edge[k], o = k * 4
        if (!a) { px[o + 3] = 0; continue }
        const u = side[k] + shift, f = u - Math.floor(u), c = Math.floor(u) % MW
        const t = (land[row[k] + c] * (1 - f) + land[row[k] + (c + 1) % MW] * f) / 255
        const l = light[k]
        const sea = 196 + 58 * l, soil = 6 + 40 * l        // near-white sea, near-black land, as in the logo
        const v = sea + (soil - sea) * t
        px[o] = px[o + 1] = px[o + 2] = v; px[o + 3] = a * 255
      }
      g.putImageData(pic, 0, 0)
      // the thin ring round the globe
      g.beginPath(); g.arc(n / 2, n / 2, n / 2 * (1 - rim), 0, 7); g.lineWidth = n * .012; g.strokeStyle = '#111'; g.stroke()
      // Vijayawada, in the logo yellow
      const la = HOME.lat * D, lo = (HOME.lon - lon) * D
      const hx = Math.cos(la) * Math.sin(lo), hy = Math.sin(la), hz = Math.cos(la) * Math.cos(lo)
      const sy = hy * Math.cos(TILT) - hz * Math.sin(TILT), sz = hy * Math.sin(TILT) + hz * Math.cos(TILT)
      if (sz > 0) {
        g.globalAlpha = Math.min(1, sz * 3)
        g.beginPath(); g.arc(n / 2 + hx * n / 2, n / 2 - sy * n / 2, n * .032, 0, 7); g.fillStyle = '#f6d469'; g.fill()
        g.lineWidth = n * .012; g.strokeStyle = '#000'; g.stroke()
        g.globalAlpha = 1
      }
    }
    const frame = (now: number) => {
      raf = 0
      if (last) lon = (lon - Math.min(.05, (now - last) / 1000) * TURN + 540) % 360 - 180
      last = now
      draw()
      if (seen) raf = requestAnimationFrame(frame); else last = 0
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting && canMove()
      if (seen && !raf) raf = requestAnimationFrame(frame)
    })
    io.observe(cv)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [])
  if (!world) return (
    <div className="fx-cmark" aria-hidden="true">
      <svg viewBox="0 0 300 400"><path d="M292 41A190 190 0 1 0 292 359L250 293A108 108 0 1 1 250 107Z" /></svg>
      <canvas ref={ref} />
    </div>
  )
  return (
    <div className="fx-cglobe">
      <img src={img('change-world-logo')} alt="The Change logo on a map of the world. Registration number 54/2023 BK4." width={1050} height={600} />
      <canvas ref={ref} aria-hidden="true" />
    </div>
  )
}
