import { Mesh, MeshBasicMaterial, SphereGeometry } from 'three'
import type { Group } from 'three'
import { CREAM, DARK, YELLOW } from '../models.ts'
import { Batch, shade } from '../Shapes.ts'
import type { Door } from '../story/parcels.ts'
import { SATURDAY } from '../story/Story.ts'
import { doorX, FRONT, KERB, pane } from './Street.ts'
import type { Stage } from './Street.ts'

const RED = 0xd8352b, BLUE = 0x3f7fd0, PAPER = 0xfff6e4, SOIL = 0x5a4232, BLOOM = [0xe85d9e, 0xffbe3d, 0x7f6fe0, 0xffffff, 0xe8623a]
const STRANGERS: [number, number, number?][] = [[0x6b7f5a, 0x4a3a30], [0xa85d6e, 0xcfc8bc, 0x7d4452], [0x5d6f8f, 0x8a5a3a], [0xc7a25a, 0x2f2a2c, 0x8a6b3a], [0x7a5f8c, 0xd9d4c8], [0x8f8a80, 0x5a3b2a], [0x46786f, 0x9a6a42, 0x35584f]]

function boots(b: Batch, x: number, y: number, z: number) { for (const s of [-1, 1]) b.cylinder(RED, 0.13, 0.36, { x: x + s * 0.17, y, z }, 8, 0.15).box(RED, 0.24, 0.14, 0.4, { x: x + s * 0.17, y, z: z + 0.1 }).box(DARK, 0.26, 0.04, 0.42, { x: x + s * 0.17, y: y - 0.02, z: z + 0.1 }) }
/** A photograph of the river. */
function photo(b: Batch, x: number, y: number, z: number, n: number, w = 0.42) { b.box(PAPER, w, w * 0.78, 0.03, { x, y, z }).box([0x6f7f8c, 0x59697a, 0x83919b][n % 3], w * 0.84, w * 0.36, 0.035, { x, y: y + w * 0.08, z }).box([0xb4b9b6, 0xa3aaa9][n % 2], w * 0.84, w * 0.24, 0.035, { x, y: y + w * 0.44, z }) }
function bird(s: Stage) {
  const body = new Batch().blob(0xc9ccd6, 0.2, { sx: 1.6, sy: 0.8 }).blob(0x7f8796, 0.11, { x: 0.33, y: 0.1 }).mesh(s.material), wings = [-1, 1].map(v => { const w = new Batch().box(0xe6e8ee, 0.32, 0.03, 0.6, { z: v * 0.3 }).mesh(s.material); body.add(w); return w })
  s.root.add(body); return { body, wings }
}
/** A flock going round, and round. */
function flock(s: Stage, n: number, x: number, z: number, y: number, r: number) {
  const birds = Array.from({ length: n }, () => bird(s))
  s.moves.push(t => birds.forEach(({ body, wings }, i) => {
    const a = -t * 0.55 - i * 0.24 - (i % 3) * 0.06, q = r + (i % 3) * 0.8
    body.position.set(x + Math.cos(a) * q, y + Math.sin(t * 0.7 + i) * 0.5 + (i % 2) * 0.6, z + Math.sin(a) * q * 0.62); body.rotation.y = -a + Math.PI / 2 + Math.PI
    wings.forEach((w, k) => { w.rotation.x = (k ? 1 : -1) * Math.sin(t * 13 + i) * 0.7 })
  }))
}
/** Things that drift up and start again: smoke, and music. */
function rising(s: Stage, make: (i: number) => Mesh, n: number, x: number, y: number, z: number, high: number, seconds: number, sway: number) {
  const list = Array.from({ length: n }, (_, i) => { const m = make(i); s.root.add(m); return m })
  s.moves.push(t => list.forEach((m, i) => { const k = (t / seconds + i / n) % 1; m.position.set(x + Math.sin(t * 0.8 + i * 2) * sway * k + k * sway, y + k * high, z + Math.cos(i * 3) * 0.4); m.scale.setScalar(Math.sin(Math.PI * k) * (0.6 + k * 0.6)) }))
}
const note = () => new Batch().blob(YELLOW, 0.2, { x: -0.12, sx: 1.2 }).box(YELLOW, 0.07, 0.85, 0.07, { x: 0.08 }).box(YELLOW, 0.36, 0.13, 0.07, { x: 0.24, y: 0.72, rz: -0.3 }).mesh(new MeshBasicMaterial({ vertexColors: true }), false)
function crowd(s: Stage, list: [number, number, number][]) { list.forEach(([x, z, ry], i) => { const [coat, hair, hat] = STRANGERS[i % STRANGERS.length]; s.person(coat, hair, x, z, ry, hat, 0.94 + (i % 3) * 0.05) }) }
/** A bed of earth, with a label for each row. In flower, if somebody forgot to tell it that it's November. */
function bed(b: Batch, x: number, z: number, w: number, d: number, y: number, flowers: boolean) {
  b.box(SOIL, w, 0.12, d, { x, y, z })
  for (let i = 0; i < 5; i++) {
    const u = x - w / 2 + (i + 0.5) * w / 5
    b.box(shade(SOIL, 0.75), 0.1, 0.05, d * 0.9, { x: u + w / 10, y: y + 0.12, z }).box(PAPER, 0.24, 0.3, 0.03, { x: u, y: y + 0.24, z: z + d * 0.42, rx: -0.3 })
    if (flowers) for (let k = 0; k < 4; k++) b.cylinder(0x5d8a45, 0.03, 0.4, { x: u, y: y + 0.1, z: z - d * 0.4 + k * d * 0.24 }, 5).blob(BLOOM[(i + k) % 5], 0.17, { x: u, y: y + 0.55, z: z - d * 0.4 + k * d * 0.24 })
  }
}

/** What each choice adds to the street or takes away. The windows and doors that light up are in Street.ts. */
export function change(s: Stage, flags: Set<string>, day: number) {
  const { b, glow } = s, has = (f: string) => flags.has(f), at = (d: Door, draw: (x: number) => void) => { s.offset({ x: doorX(d), y: KERB, z: FRONT }); draw(doorX(d)); s.offset() }, saturday = day === SATURDAY
  const speaking = has('speaking'), ida = doorX('ida'), len = doorX('len'), gate = -2.3

  // 1: the dance shoes
  if (has('1:carol')) { rising(s, note, 5, doorX('carol') + 1.6, 6, FRONT + 4.2, 4.6, 6, 1.6); at('carol', () => { pane(s, 2.2, 3.85, 3.03, true, 1.3, 0.85); b.cylinder(0x4a2a3a, 0.2, 0.55, { x: 2.2, y: 3.85, z: 3.2 }, 8, 0.05).blob(0x4a2a3a, 0.11, { x: 2.2, y: 4.5, z: 3.2 }) }) }
  if (has('1:ida')) { const priya = s.someone('bells', doorX('bells') + 0.2, -6); s.moves.push(t => { const k = t * 0.9 % 4; priya.rotation.y = k < 1 ? k * Math.PI * 2 : Math.sin(t * 2) * 0.3; priya.position.y = KERB + (k < 1 ? 0.22 : Math.abs(Math.sin(t * 3)) * 0.08); priya.position.x = doorX('bells') + Math.sin(t * 0.5) * 0.5 }) }
  // 2: the pigeon clock
  if (has('2:len')) { flock(s, 9, doorX('bells'), 8, 11, 7.5); at('len', () => b.box(0x8a6b4c, 2.4, 1.7, 1.6, { x: 3.4, z: 5 }).gable(0x5d7d56, 0x8a6b4c, 2.7, 0.7, 2, { x: 3.4, y: 1.7, z: 5 }).box(DARK, 1.6, 0.5, 0.06, { x: 3.4, y: 0.9, z: 5.8 })) }
  if (has('2:sam')) { at('sam', () => b.box(0xb58a5c, 2.6, 1.6, 1.7, { x: -1.4, y: 6.3, z: 1.6 }).box(0x4b6fa5, 2.9, 0.14, 2, { x: -1.4, y: 7.9, z: 1.6, rx: 0.12 }).box(DARK, 1.7, 0.6, 0.06, { x: -1.4, y: 7, z: 2.46 }).box(0x8a6b4c, 1.9, 0.08, 0.5, { x: -1.4, y: 6.9, z: 2.6 }).box(0x8a6b4c, 0.1, 6.6, 0.1, { x: 1.2, z: 4, rx: -0.12 }).box(0x8a6b4c, 0.1, 6.6, 0.1, { x: 1.8, z: 4, rx: -0.12 })); flock(s, 4, doorX('sam') - 1, FRONT + 3, 11.5, 4) }
  // 3: the blue silk
  if (has('3:ida')) at('ida', () => { if (!saturday) b.cylinder(BLUE, 0.42, 0.5, { x: -2.4, y: 3.05, z: 3.2 }, 8, 0.16).cylinder(BLUE, 0.2, 0.35, { x: -2.4, y: 3.5, z: 3.2 }, 8, 0.24) })
  if (has('3:len')) at('len', () => glow.box(BLUE, 1.5, 0.95, 0.06, { x: -2.4, y: 1.2, z: 3.12 }))
  // 4: the red wellingtons
  if (has('4:six') && !has('9:vane')) at('six', () => boots(b, 0.95, 0.06, 3.7))
  if (has('4:bells')) at('bells', () => { boots(b, 1.05, 0.06, 3.7); for (const v of [-1, 1]) b.cylinder(0x3c5a44, 0.17, 0.6, { x: 1.75 + v * 0.21, y: 0.06, z: 3.6 }, 8).box(0x3c5a44, 0.3, 0.18, 0.5, { x: 1.75 + v * 0.21, y: 0.06, z: 3.72 }) })
  if (has('4:oduya')) at('oduya', () => { boots(b, 3, 1.06, 3.5); b.box(CREAM, 1.7, 0.08, 0.4, { x: 3, y: 0.98, z: 3.45 }); if (day >= 4) glow.box(PAPER, 0.62, 0.42, 0.04, { x: -0.45, y: 1.3, z: 3.42, rz: 0.1 }).box(RED, 0.12, 0.13, 0.05, { x: -0.24, y: 1.55, z: 3.43, rz: 0.1 }) })
  // 5: the brass plate
  if (has('5:vane') && !['9:vane', '9:oduya', '9:bells'].some(has)) { at('six', () => b.box(CREAM, 0.16, 3, 0.16, { x: 3.2, z: 6.2 }).box(RED, 2.3, 1.1, 0.1, { x: 3.2, y: 2.1, z: 6.25 })); s.sign('SOLD', '#fff6e4', 1.7, doorX('six') + 3.2, KERB + 2.65, FRONT + 6.33) }
  if (has('5:oduya')) { at('oduya', () => b.box(0x8f6a22, 1.9, 0.95, 0.06, { x: -1.9, y: 1.65, z: 3.4 }).box(0xe2b04a, 1.78, 0.83, 0.09, { x: -1.9, y: 1.71, z: 3.4 })); s.sign('VANE & HART', '#4a3410', 1.55, doorX('oduya') - 1.9, KERB + 2.13, FRONT + 3.47); crowd(s, [[doorX('oduya') - 2.8, -5.7, 2.8], [doorX('oduya') - 1.5, -5.4, 3.4]]) }
  // 6: the letter
  if (has('6:ida')) rising(s, () => new Mesh(new SphereGeometry(0.42, 7, 6), new MeshBasicMaterial({ color: 0x9a93a8 })), 7, ida + 2.7, 8.9, FRONT, 5.5, 7, 1.5)
  if (has('6:len') && !speaking && !saturday) { const m = s.someone('len', len - 0.9, gate, -Math.PI / 2); s.moves.push(t => { m.rotation.y = -Math.PI / 2 + Math.sin(t * 0.4) * 0.15 }) }
  if (has('6:vane')) { for (let i = 0; i < 11; i++) glow.box(PAPER, 0.42, 0.56, 0.04, { x: -38 + i * 7.7, y: 0.7 + (i % 3) * 0.08, z: -3.34, rz: (i % 5 - 2) * 0.08 }); crowd(s, [[doorX('vane') - 5.6, -2.5, 2.7], [doorX('vane') - 4.4, -2.2, 3.5]]) }
  if (speaking) { if (saturday) { s.stand.ida = ida + APART_HALF - 0.8; s.stand.len = len - APART_HALF + 0.8 } else { s.someone('ida', ida + APART_HALF - 0.7, gate, Math.PI / 2 - 0.3); s.someone('len', len - APART_HALF + 0.7, gate, -Math.PI / 2 + 0.3) } }
  if (saturday && has('3:ida') && (speaking || has('6:ida'))) s.wear.ida = BLUE
  // 7: the photographs
  if (has('7:oduya')) { for (let i = 0; i < 4; i++) { const x = -16.5 + i * 3.1; b.box(0x6b5140, 0.12, 2.1, 0.12, { x: x - 1.2, y: KERB, z: 12.4 }).box(0x6b5140, 0.12, 2.1, 0.12, { x: x + 1.2, y: KERB, z: 12.4 }).box(0xd8cdb8, 2.7, 1.6, 0.1, { x, y: 0.75, z: 12.4 }); for (let k = 0; k < 8; k++) photo(glow, x - 0.93 + (k % 4) * 0.62, 0.95 + Math.floor(k / 4) * 0.66, 12.47, i + k, 0.5) } crowd(s, [[-15.2, 14.4, 3.3], [-10.4, 14.1, 2.8], [-9.3, 14.3, 3.5]]) }
  if (has('7:pym')) at('pym', () => { b.box(0xd8cdb8, 1.7, 2.1, 0.08, { x: 0.6, y: 0.7, z: 3.12 }); for (let k = 0; k < 12; k++) if (k !== 7) photo(glow, 0.08 + (k % 3) * 0.52, 0.8 + Math.floor(k / 3) * 0.48, 3.18, k, 0.44) })
  if (has('7:carol')) at('carol', () => { for (let k = 0; k < 7; k++) { photo(glow, -3 + k * 0.67, 1.86, 3.42, k, 0.52); glow.box(0xffe08a, 0.5, 0.13, 0.03, { x: -3 + k * 0.67, y: 1.7, z: 3.43, rz: (k % 3 - 1) * 0.12 }) } })
  // 8: the seeds
  if (has('8:bells')) at('bells', () => bed(b, -3.1, 5.3, 3.4, 1.5, 0.04, saturday))
  if (has('8:ida') || has('8:len')) { bed(b, -4, 12.8, 3.8, 1.9, KERB, saturday); b.box(0x8a6b4c, 0.08, 1.3, 0.08, { x: -1.9, y: KERB, z: 12.2, rz: 0.1 }).box(0x8f949c, 0.3, 0.4, 0.06, { x: -1.9, y: KERB, z: 12.2, rz: 0.1 }); if (!saturday && !speaking) { const who = has('8:ida') ? 'ida' : 'len', m = s.someone(who, -6.6, 12.6, Math.PI / 2); s.moves.push(t => { m.rotation.x = Math.max(0, Math.sin(t * 2)) * 0.25 }) } }
  // 9: the deeds
  if (has('9:vane')) at('six', () => {
    b.box(0x7a6a58, 10.6, 0.06, 12.4, { z: 1 }); for (let i = 0; i < 46; i++) { const v = s.rand(); b.box([0xc4c0b0, 0x6b6064, 0x9b6250, 0x8a6b4c][i % 4], 0.3 + v * 1, 0.2 + s.rand() * 0.5, 0.3 + s.rand() * 0.8, { x: (s.rand() - 0.5) * 6.6, y: 0.05, z: (s.rand() - 0.5) * 6, ry: v * 6 }) }
    for (let i = 0; i < 8; i++) if (i !== 4) b.box(0x8f949c, 1.25, 1.7, 0.06, { x: -4.6 + i * 1.32, y: 0.1, z: 7 }).box(shade(0x8f949c, 0.7), 0.1, 2, 0.1, { x: -5.25 + i * 1.32, z: 7 })
    b.box(DARK, 2.6, 0.7, 0.6, { x: 2.5, z: 3.6 }).box(DARK, 2.6, 0.7, 0.6, { x: 2.5, z: 5.4 }).box(YELLOW, 2.3, 1.1, 2.1, { x: 2.6, y: 0.7, z: 4.5 }).box(0x2c3f4d, 1.2, 1.1, 1.3, { x: 2.8, y: 1.8, z: 4.5 }).box(YELLOW, 1.3, 0.12, 1.4, { x: 2.8, y: 2.9, z: 4.5 }).box(YELLOW, 2.9, 0.34, 0.34, { x: 0.4, y: 2.2, z: 4.5, rz: -0.5 }).box(YELLOW, 0.3, 1.9, 0.3, { x: -1, y: 1, z: 4.5, rz: -0.25 }).box(DARK, 0.8, 0.7, 1, { x: -1.3, y: 0.4, z: 4.5 })
  })
  if (has('9:bells') && !saturday) { at('six', () => glow.box(PAPER, 1.3, 0.8, 0.05, { x: 2.4, y: 1.25, z: 3.16 })); s.sign('TO LET', '#a8322a', 1.1, doorX('six') + 2.4, KERB + 1.65, FRONT + 3.22) }
  if (has('harts') && saturday) { const x = doorX('six'); s.person(0xd8352b, 0x8a5a3a, x + 0.4, -2.5, 0); s.person(0x4a7a5a, 0x6b4a32, x - 0.8, -2.6, 0.2); s.person(0xd8352b, 0xb5552f, x + 1.4, -2.3, -0.3, undefined, 0.58); b.box(0x4f8f9a, 4, 0.8, 1.8, { x: x + 4.6, y: 0.35, z: 1.4 }).taper(0x2c3f4d, 2.4, 0.7, 1.6, 1.7, 1.3, { x: x + 4.5, y: 1.15, z: 1.4 }).box(0x4f8f9a, 1.7, 0.08, 1.3, { x: x + 4.5, y: 1.85, z: 1.4 }); for (const u of [-1.3, 1.3]) for (const v of [-0.85, 0.85]) b.cylinder(DARK, 0.36, 0.24, { x: x + 4.6 + u, y: 0.36, z: 1.4 + v - 0.12, rx: Math.PI / 2 }, 12) }
  // 10: the medal
  if (has('10:sam') && !saturday) medal(s.someone('sam', doorX('sam') + 1.2, gate, 0.2))
  if (has('10:len') && !saturday && !speaking) { const a = s.someone('len', -0.55, 12.9, 0.35), c = s.someone('sam', 0.55, 12.9, -0.35); for (const m of [a, c]) m.position.y = 0.45; medal(c) }
  // 11: the key
  if (has('11:town')) { const x = doorX('pym') - 2.1; crowd(s, [[x - 0.5, -5.6, 3], [x + 0.6, -4.6, 3.3], [x - 0.3, -3.6, 2.9], [x + 0.5, -2.6, 3.4], [x + 1.9, -2.2, 3.6]]) }
  if (has('told')) { if (saturday) { if (!has('12:green')) gathering(s) } else { const m = s.someone('pym', 6.4, 13.6); s.moves.push(t => { const k = Math.sin(t * 0.35); m.position.x = 6.4 + k * 3; m.rotation.y = Math.cos(t * 0.35) > 0 ? Math.PI / 2 : -Math.PI / 2 }) } }
  // 12: his own account
  if (has('12:pym')) { const x = doorX('pym') + 3; for (const v of [-0.7, 0.7]) b.box(0x8a6b4c, 0.6, 0.1, 0.6, { x: x + v, y: 0.6, z: -4.6 }).box(0x8a6b4c, 0.6, 0.8, 0.08, { x: x + v, y: 0.6, z: -4.9 }).box(DARK, 0.5, 0.5, 0.5, { x: x + v, y: KERB, z: -4.6 }); b.box(PAPER, 0.4, 0.03, 0.55, { x: x + 0.7, y: 0.71, z: -4.55, ry: 0.2 }) }
  if (has('12:green')) { for (let i = 0; i < 4; i++) glow.box(PAPER, 0.42, 0.6, 0.03, { x: 3.75 + i * 0.5, y: 1.55, z: 12.62, rz: (i % 2 - 0.5) * 0.06 }); gathering(s) }
}
const APART_HALF = 5.8
function gathering(s: Stage) { crowd(s, [[2.6, 14.6, 2.7], [3.7, 14.9, 3], [4.9, 15, 3.2], [6.1, 14.6, 3.6], [7.2, 13.8, 4]]) }
/** Pinned on. */
export function medal(who: Mesh | Group) { who.add(new Batch().box(0x3f7fd0, 0.16, 0.2, 0.04, { x: 0.16, y: 1.12, z: 0.42, rx: -0.15 }).cylinder(YELLOW, 0.12, 0.05, { x: 0.16, y: 1.02, z: 0.42, rx: Math.PI / 2 - 0.15 }, 10).mesh(new MeshBasicMaterial({ vertexColors: true }), false)) }
