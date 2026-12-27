import { Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, PCFShadowMap, PointLight, SpotLight, Vector3 } from 'three'
import type { Scene, WebGLRenderer } from 'three'
import { CARD, CREAM, DARK, FLOOR, GLASS, truck, words, YELLOW } from '../models.ts'
import { Batch, flat, seeded, shade } from '../Shapes.ts'
import type { Colour } from '../Shapes.ts'
import type { Door, Person } from '../story/parcels.ts'
import { PEOPLE } from '../story/people.ts'
import { SATURDAY, STREET } from '../story/Story.ts'
import { change } from './changes.ts'

export const GRASS = 0x87964f, KERB = 0.12, APART = 11.6, FRONT = -10.8
const HEDGE = 0x5f7440, PAVING = 0xa39a90, TARMAC = 0x4b4c57, LEAVES = [0xc9662b, 0xd98f36, 0xa8442a, 0xe0ac4e], FLOWERS = [0xe8d9a0, 0xd9a6b8, 0xc77f45, 0x9a7fd0]
/** Where each door is along the street. The green is across the road from the school. */
export const doorX = (at: Door) => at === 'green' || at === 'keep' ? 0 : (STREET.indexOf(at) - 4) * APART
export const ENDS = [doorX('pym'), doorX('sam')] as const

/** The light each day: later and darker until Saturday, which is morning. */
const LIGHT = [
  { sun: 0xffb98a, power: 2.4, from: [-0.75, 0.62, 0.3], sky: 0xa89ad6, earth: 0x5e4a62, fill: 1.65, back: 0x74628e, lamps: 10 },
  { sun: 0xffaa80, power: 2.2, from: [-0.82, 0.54, 0.3], sky: 0x9a8fd0, earth: 0x5a4660, fill: 1.55, back: 0x6a5a86, lamps: 12 },
  { sun: 0xff9b7c, power: 1.9, from: [-0.88, 0.46, 0.3], sky: 0x8d86cc, earth: 0x54425e, fill: 1.5, back: 0x5d5080, lamps: 14 },
  { sun: 0xe58c88, power: 1.6, from: [-0.92, 0.42, 0.32], sky: 0x7f7cc6, earth: 0x4c3e5c, fill: 1.45, back: 0x4c4474, lamps: 16 },
  { sun: 0xa99ae0, power: 1.3, from: [-0.6, 0.7, 0.35], sky: 0x7276c2, earth: 0x443a5a, fill: 1.4, back: 0x3a3866, lamps: 19 },
  { sun: 0xfff0cf, power: 3, from: [0.72, 0.72, 0.42], sky: 0xc4dcf0, earth: 0x8b8468, fill: 1.75, back: 0xb9d3e4, lamps: 0 },
] as const

/** What the drawing of a day is collected in. `b` is lit, and `glow` isn't. Anything that moves goes in `moves`. */
export class Stage {
  b = new Batch()
  glow = new Batch()
  root = new Group()
  moves: ((t: number, dt: number) => void)[] = []
  /** Where people are, about the town. They go in when they come to their own door. */
  about: Partial<Record<Person, Mesh[]>> = {}
  /** On Saturday: standing somewhere other than their own gate, or wearing something new. */
  stand: Partial<Record<Person, number>> = {}
  wear: Partial<Record<Person, number>> = {}
  readonly material = flat()
  readonly bright = new MeshBasicMaterial({ vertexColors: true })
  readonly rand = seeded(77)
  readonly pick = <T>(list: readonly T[]) => list[Math.floor(this.rand() * list.length)]
  offset(place?: Batch['offset']) { this.b.offset = this.glow.offset = place }
  /** Adds one neighbour, about 1.8 m tall and mostly coat, who can be moved. */
  person(coat: number, hair: number, x: number, z: number, ry = 0, hat?: number, size = 1) {
    const m = figure(coat, hair, hat).mesh(this.material); m.position.set(x, KERB, z); m.rotation.y = ry; m.scale.setScalar(size); this.root.add(m)
    return m
  }
  someone(who: Person, x: number, z: number, ry = 0) {
    const p = PEOPLE[who], m = this.person(this.wear[who] ?? p.coat, p.hair, x, z, ry, p.hat, who === 'sam' ? 0.92 : 1);
    (this.about[who] ??= []).push(m); return m
  }
  sign(text: string, colour: string, width: number, x: number, y: number, z: number) { const m = words(text, colour, width); m.position.set(x, y, z); this.root.add(m); return m }
}
export function figure(coat: number, hair: number, hat?: number) {
  const b = new Batch()
  b.box(DARK, 0.5, 0.35, 0.4).cylinder(coat, 0.52, 1.25, { y: 0.3 }, 10, 0.3).cylinder(shade(coat, 0.75), 0.34, 0.16, { y: 1.46 }, 10)
  b.blob(0xd9a27c, 0.36, { y: 1.9 }, 2).blob(hair, 0.38, { y: 2.0, z: -0.09, sy: 0.9 }, 2)
  for (const s of [-1, 1]) b.box(shade(coat, 0.88), 0.17, 0.75, 0.2, { x: s * 0.43, y: 0.75, z: 0.12, rx: -0.5, rz: s * 0.2 }).blob(DARK, 0.045, { x: s * 0.13, y: 1.93, z: 0.33 })
  if (hat) b.cylinder(hat, 0.5, 0.08, { y: 2.16 }, 12).cylinder(hat, 0.3, 0.3, { y: 2.2 }, 12, 0.24)
  return b
}
function tree({ b, rand, pick }: { b: Batch; rand: () => number; pick: <T>(l: readonly T[]) => T }, x: number, z: number, r: number, colour: number) {
  b.cylinder(0x6b5140, 0.2, r * 1.3, { x, z }, 6).blob(shade(colour, 0.7), r, { x, z, y: r * 1.5, sy: 0.75, ry: rand() * 6 })
  for (let i = 0, a = rand() * 6; i < 6; i++, a += 1.05 + rand() * 0.3) b.blob(shade(colour, 0.85 + rand() * 0.3), r * (0.42 + rand() * 0.16), { x: x + Math.cos(a) * r * 0.62, y: r * (1.75 + rand() * 0.35), z: z + Math.sin(a) * r * 0.62, sy: 0.85, ry: rand() * 6 })
  for (let i = 0; i < 16; i++) b.quad(pick(LEAVES), 0.24 + rand() * 0.2, 0.2, x + (rand() - 0.5) * r * 4, z + (rand() - 0.5) * r * 4, KERB + 0.06 + i * 0.001, rand() * 3)
}
/** A window in a frame, on the front of a house. */
export function pane(s: Stage, x: number, y: number, z: number, lit: boolean, w = 1.5, h = 1.2) {
  s.b.box(CREAM, w + 0.25, h + 0.25, 0.1, { x, y: y - 0.12, z });
  (lit ? s.glow : s.b).box(lit ? 0xffcf73 : GLASS, w, h, 0.12, { x, y, z: z + 0.02 })
  s.b.box(CREAM, 0.08, h, 0.05, { x, y, z: z + 0.1 }).box(CREAM, w, 0.08, 0.05, { x, y: y + h * 0.5, z: z + 0.1 })
}
function garden(s: Stage, gate = 1.4) {
  const { b, rand } = s
  b.box(shade(GRASS, 0.92 + rand() * 0.14), 10.8, 0.04, 12.4, { z: 1 }).box(0xc9b795, 1.5, 0.06, 5, { z: 4.6 })
  for (const v of [-1, 1]) {
    for (let i = 0; i < 4; i++) b.box(shade(HEDGE, 0.86 + rand() * 0.28), 1.12, 1 + rand() * 0.15, 0.8, { x: v * (gate + i * 1.12), z: 7 })
    for (let i = 0; i < 9; i++) b.box(shade(HEDGE, 0.86 + rand() * 0.28), 0.6, 1.1 + rand() * 0.2, 1.4, { x: v * 5.4, z: -5 + i * 1.4 })
  }
}
function roof(b: Batch, colour: Colour, wall: Colour, w: number, h: number, d: number, y: number) {
  b.gable(colour, wall, w, h, d, { y })
  for (const s of [-1, 1]) for (const v of [0.24, 0.46, 0.68, 0.9]) b.box(shade(colour, 0.8), w, 0.05, 0.09, { y: y + h * (1 - v) + 0.02, z: s * v * d / 2 })
  b.box(shade(colour, 0.7), w + 0.1, 0.2, 0.36, { y: y + h - 0.1 })
}
/** A cottage with its front to the street (+z), and a garden with a gate. The windows are left, right and upstairs. */
function cottage(s: Stage, wall: Colour, slate: Colour, door: Colour, home: [boolean, boolean, boolean], shut = false) {
  const { b } = s
  garden(s)
  b.box(wall, 7.6, 4.6, 6).box(shade(wall, 0.8), 7.7, 0.35, 6.1); roof(b, slate, wall, 8.4, 2.9, 7.2, 4.6)
  b.box(shade(wall, 0.72), 1.1, 2.2, 1.2, { x: 2.7, y: 6.1 }).cylinder(0xa86f50, 0.2, 0.55, { x: 2.7, y: 8.3 }, 7)
  b.box(CREAM, 1.5, 2.5, 0.12, { z: 3.02 }).box(door, 1.2, 2.3, 0.16, { z: 3.05 }).box(DARK, 0.5, 0.1, 0.05, { y: 1.15, z: 3.15 }).box(YELLOW, 0.1, 0.1, 0.1, { x: 0.42, y: 1, z: 3.16 })
  b.taper(slate, 2.2, 0.5, 1.3, 1.9, 0.3, { y: 2.65, z: 3.4 })
  ;([[-2.4, 1], [2.4, 1], [-2.4, 3.05]] as const).forEach(([u, v], i) => { pane(s, u, v + 0.04, 3.02, home[i]); if (shut) for (const r of [-0.5, 0.5]) b.box(0x8a7358, 1.9, 0.2, 0.06, { x: u, y: v + 0.6 + r * 0.6, z: 3.16, rz: r * 0.3 }) })
  if (!shut) for (const v of [-1, 1]) for (let i = 0; i < 6; i++) b.blob(s.pick(FLOWERS), 0.17, { x: v * (1.5 + i * 0.42), y: 0.28, z: 3.7 + (i % 2) * 0.3 })
}
function school(s: Stage) {
  const { b } = s, wall = 0xb06a52
  garden(s, 1.6)
  b.box(wall, 9, 4.2, 6.4).box(CREAM, 9.1, 0.3, 6.5, { y: 3.4 }); roof(b, 0x5d6472, wall, 9.6, 3.2, 7.6, 4.2)
  b.box(CREAM, 1.3, 1.5, 1.3, { y: 7 }).taper(0x5d6472, 1.8, 1.1, 1.8, 0.1, 0.1, { y: 8.5 }).box(DARK, 0.8, 0.9, 1.34, { y: 7.3 }).cone(YELLOW, 0.3, 0.5, { y: 7.4, z: 0.6 }, 8)
  b.box(CREAM, 2.1, 2.8, 0.12, { z: 3.22 }).box(0x3c6b5c, 1.8, 2.6, 0.16, { z: 3.25 }).box(CREAM, 0.06, 2.6, 0.05, { z: 3.35 })
  b.box(0x3c6b5c, 3.4, 0.72, 0.14, { y: 3.97, z: 3.92 })
  for (const x of [-3, 3]) pane(s, x, 1, 3.22, true, 1.9, 1.7)
}
function bakery(s: Stage) {
  const { b } = s, wall = 0xe9d6bd
  b.box(PAVING, 10.8, 0.05, 12.4, { z: 1 }).box(wall, 8, 5, 6).box(shade(wall, 0.8), 8.1, 0.35, 6.1); roof(b, 0x8a6d60, wall, 8.6, 2.8, 7.2, 5)
  b.box(shade(wall, 0.72), 1.3, 2.4, 1.3, { x: -2.6, y: 6.1 }).cylinder(0xa86f50, 0.26, 0.6, { x: -2.6, y: 8.5 }, 7)
  b.box(0x8a3f5a, 7.6, 0.75, 0.2, { y: 2.95, z: 3.05 }); for (let i = 0; i < 11; i++) b.box(i % 2 ? CREAM : 0xd86b52, 0.66, 0.1, 1.7, { x: -3.3 + i * 0.66, y: 2.75, z: 3.75, rx: 0.42 })
  b.box(CREAM, 1.4, 2.4, 0.12, { x: 2.6, z: 3.02 }).box(0x8a3f5a, 1.1, 2.2, 0.16, { x: 2.6, z: 3.05 })
  s.b.box(CREAM, 4.8, 2.1, 0.1, { x: -1, y: 0.5, z: 3.02 }); s.glow.box(0xffd68a, 4.5, 1.8, 0.12, { x: -1, y: 0.65, z: 3.04 })
  for (const y of [0.75, 1.35]) { b.box(0x8a6b4c, 4.4, 0.07, 0.4, { x: -1, y: y - 0.06, z: 3.2 }); for (let i = 0; i < 6; i++) b.blob(shade(0xc98a4a, 0.85 + s.rand() * 0.3), 0.23, { x: -2.8 + i * 0.72, y: y + 0.13, z: 3.25, sy: 0.7 }) }
  for (const x of [-2.2, 2.2]) pane(s, x, 3.85, 3.02, x < 0, 1.3, 0.85)
}
function office(s: Stage, open: boolean) {
  const { b } = s, wall = 0x9b6250
  b.box(PAVING, 10.8, 0.05, 12.4, { z: 1 }).box(wall, 9, 5.2, 6.2).box(CREAM, 9.2, 0.4, 6.4, { y: 5.2 }).box(shade(wall, 0.8), 9.1, 0.4, 6.3); roof(b, 0x4f5262, wall, 9.4, 2.2, 6.8, 5.6)
  b.box(CREAM, 3.5, 3.1, 0.14, { x: -2.1, z: 3.12 })
  if (open) { s.glow.box(0xffc868, 3.1, 2.9, 0.16, { x: -2.1, z: 3.13 }); for (const v of [-1, 1]) b.box(0xa8322a, 0.12, 2.9, 1.5, { x: -2.1 + v * 1.6, z: 3.9, ry: v * 0.25 }); for (const y of [0.7, 1.4, 2.1]) b.box(0x8a6b4c, 2.7, 0.08, 0.1, { x: -2.1, y, z: 3.24 }) }
  else { b.box(0xa8322a, 3.1, 2.9, 0.18, { x: -2.1, z: 3.13 }); for (const x of [-2.1, -2.9, -1.3]) b.box(0x7d241e, 0.06, 2.9, 0.06, { x, z: 3.24 }) }
  b.box(CREAM, 1.5, 2.5, 0.12, { x: 2.3, z: 3.12 }).box(0xa8322a, 1.2, 2.3, 0.16, { x: 2.3, z: 3.15 }); pane(s, 2.3, 3.6, 3.12, true, 1.5, 1.1); pane(s, -2.1, 3.6, 3.12, false, 1.5, 1.1)
  b.box(0x7d241e, 7, 0.95, 0.16, { y: 5.15, z: 3.58 })
  // Planks: they're mending the floor.
  for (let i = 0; i < 4; i++) b.box(shade(0xc39a68, 0.9 + s.rand() * 0.2), 3.4, 0.12, 0.3, { x: -2.6 + i * 0.1, y: 0.05 + i * 0.12, z: 5.6 + (i % 2) * 0.16, ry: 0.06 * i })
}

/** The town, as it is on one morning. It is drawn afresh each day from what has been chosen. */
export class Street {
  readonly root = new Group()
  readonly truck: Group
  readonly set!: Stage
  private people = new Map<Door, Mesh>()
  private sun = new DirectionalLight()
  private sky = new HemisphereLight()
  private porches: PointLight[] = []
  private beam = new SpotLight(0xfff0c4, 3, 0, 0.42, 0.8, 0)
  private load = new Group()
  private scene: Scene

  constructor(scene: Scene, renderer: WebGLRenderer) {
    this.scene = scene
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap
    const { sun } = this, c = sun.shadow.camera
    sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sun.shadow.normalBias = 0.06; sun.shadow.bias = -0.0004; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 160
    this.truck = truck(); this.truck.rotation.y = Math.PI / 2; this.truck.position.set(ENDS[0], 0, 5.9)
    this.load.rotation.y = -Math.PI / 2; this.truck.add(this.load)
    this.beam.position.set(0, 1.7, 4.2); this.beam.target.position.set(0, 0, 12); this.truck.add(this.beam, this.beam.target)
    for (let i = 0; i < 3; i++) { const p = new PointLight(0xffb45a, 0, 7.5, 1.6); this.porches.push(p); scene.add(p) } // only the doors in view
    scene.add(this.root, this.truck, sun, sun.target, this.sky)
  }
  build(flags: Set<string>, day: number, left: number) {
    this.root.traverse(o => { if (o instanceof Mesh) o.geometry.dispose() }); this.root.clear(); this.people.clear()
    const s = new Stage(), { b } = s, L = LIGHT[day - 1], has = (f: string) => flags.has(f), morning = day === SATURDAY;
    (this as { set: Stage }).set = s; this.root.add(s.root)
    this.scene.background = new Color(L.back); this.sun.color.set(L.sun); this.sun.intensity = L.power; this.dir.set(L.from[0], L.from[1], L.from[2]).normalize(); this.sky.color.set(L.sky); this.sky.groundColor.set(L.earth); this.sky.intensity = L.fill; this.lamps = L.lamps; this.beam.intensity = morning ? 0 : 3; this.home = has('9:oduya') || has('9:bells')
    // The street, both pavements, and the green on the near side.
    b.box(TARMAC, 190, 0.1, 8, { y: -0.1, z: 4 })
    for (let i = 0; i < 110; i++) b.quad(shade(TARMAC, 0.84 + s.rand() * 0.3), 1.5 + s.rand() * 5, 0.5 + s.rand() * 1.5, -70 + s.rand() * 140, 0.8 + s.rand() * 6.4, 0.004 + i * 0.0002)
    for (let x = -74; x < 74; x += 4.6) b.quad(0xd8d2c4, 2.4, 0.17, x, 4, 0.03)
    for (const [z, v] of [[-1.7, 1], [9.7, -1]]) { b.box(PAVING, 190, KERB, 3.4, { z }).box(0xc4bbae, 190, KERB + 0.02, 0.26, { z: z + v * 1.62 }); for (let x = -74; x < 74; x += 1.6) b.quad(shade(PAVING, 0.84), 0.06, 3.1, x, z - v * 0.13, KERB + 0.004) }
    b.box(shade(GRASS, 0.95), 190, KERB, 40, { z: 31.4 }).box(shade(GRASS, 0.85), 190, KERB - 0.02, 60, { z: -33.4 })
    const at = (d: Door, draw: () => void) => { s.offset({ x: doorX(d), z: FRONT, y: KERB }); draw(); s.offset() }
    at('pym', () => office(s, has('11:pym') || has('11:town')))
    at('ida', () => cottage(s, 0xd8c3a0, 0x7a6158, 0x5d7d56, [true, false, has('3:ida')]))
    at('len', () => cottage(s, 0xb9886a, 0x5d6472, 0x4f6f7a, [has('3:len'), true, false]))
    at('bells', () => cottage(s, 0xe6d9c0, 0x6d6670, 0xc6a353, [true, true, has('9:bells') || day === 1]))
    at('oduya', () => school(s))
    at('carol', () => bakery(s))
    if (!has('9:vane')) at('six', () => cottage(s, 0xc4c0b0, 0x6b6064, has('9:oduya') ? 0xdf3b30 : 0x77756c, has('harts') ? [true, true, true] : has('9:oduya') || has('9:bells') ? [true, false, false] : [false, false, false], !has('9:oduya') && !has('9:bells')))
    at('vane', () => cottage(s, 0x9f9aa4, 0x4a4754, 0x26272d, [false, true, false]))
    at('sam', () => cottage(s, 0xcdbfb2, 0x8a6d60, 0x4b6fa5, [true, false, true]))
    s.sign('SORTING OFFICE', '#efe2c4', 6.4, doorX('pym'), KERB + 5.62, FRONT + 3.7)
    s.sign('DANCE’S', '#f3ead6', 2.3, doorX('carol'), KERB + 3.33, FRONT + 3.2)
    s.sign('SCHOOL', '#f3ead6', 2.7, doorX('oduya'), KERB + 4.33, FRONT + 4.02)
    for (const [i, x] of [-40.5, -29, -17.4, -5.8, 5.8, 17.4, 29, 40.6].entries()) tree(s, x, -8.6 + (i % 3) * 0.4, 1.6 + (i % 3) * 0.15, LEAVES[i % 4])
    for (const [i, x] of [-46, -34, -21.5, 13, 22, 35, 47].entries()) tree(s, x, 14.6 + (i % 3), 2 + (i % 2) * 0.2, LEAVES[(i + 1) % 4])
    for (let i = 0; i < 15; i++) tree(s, -52 + i * 7.6, -20.5 - (i % 3), 2.4 + (i % 3) * 0.3, LEAVES[i * 7 % 4])
    for (let i = 0; i < 130; i++) b.quad(s.pick(LEAVES), 0.28, 0.2, -56 + s.rand() * 112, s.rand() < 0.6 ? 0.2 + s.rand() * 0.8 : 7.2 + s.rand() * 0.7, 0.05 + i * 0.0003, s.rand() * 3)
    // A postbox outside the office, a cat that is somewhere else every day, and a bench and a noticeboard on the green.
    const px = doorX('pym') + 5.2
    b.cylinder(0xc9322a, 0.5, 1.9, { x: px, y: KERB, z: -1.2 }, 14).cylinder(0x9f2620, 0.6, 0.2, { x: px, y: 2, z: -1.2 }, 14).box(DARK, 0.5, 0.1, 0.1, { x: px, y: 1.65, z: -0.72 })
    const cx = [-32.4, 9.2, -14, 26, 2, -23.4][day - 1]
    b.blob(0x2f3138, 0.3, { x: cx, y: 1.4, z: -3.8, sx: 1.5 }).blob(0x2f3138, 0.2, { x: cx + 0.4, y: 1.72, z: -3.7 }).cone(0x2f3138, 0.08, 0.17, { x: cx + 0.32, y: 1.86, z: -3.7 }, 4).cone(0x2f3138, 0.08, 0.17, { x: cx + 0.5, y: 1.86, z: -3.7 }, 4)
    b.box(0x8a6b4c, 3, 0.12, 0.8, { x: 0, y: 0.75, z: 12.6 }).box(0x8a6b4c, 3, 0.6, 0.12, { x: 0, y: 0.95, z: 13.05, rx: 0.15 }); for (const x of [-1.2, 1.2]) b.box(DARK, 0.14, 0.75, 0.7, { x, y: KERB, z: 12.7 })
    b.box(0x6b5140, 0.16, 2.3, 0.16, { x: 3.4, z: 12.5, y: KERB }).box(0x6b5140, 0.16, 2.3, 0.16, { x: 5.6, z: 12.5, y: KERB }).box(0x8a6b4c, 2.4, 1.3, 0.12, { x: 4.5, y: 1.2, z: 12.5 }).box(0xb99a6c, 2.1, 1.05, 0.14, { x: 4.5, y: 1.32, z: 12.52 })
    change(s, flags, day)
    this.root.add(s.b.mesh(s.material), s.glow.mesh(s.bright, false))
    // Whoever answers each door, waiting behind it.
    for (const who of STREET) if (who !== 'six') { const m = s.someone(who, doorX(who), FRONT + 3.4); s.about[who]!.pop(); m.visible = false; this.people.set(who, m); if (who === 'bells') { const joe = figure(0x6f8f5a, 0x7a5236).mesh(s.material); joe.position.set(-1, 0, -0.3); joe.rotation.y = 0.3; m.add(joe) } }
    if (morning) for (const who of STREET) if (who !== 'six') { const m = this.people.get(who)!; m.visible = true; m.position.set(s.stand[who] ?? doorX(who) + 0.4, KERB, -2.4); for (const o of s.about[who] ?? []) o.visible = false; m.rotation.y = 0 }
    this.cargo(left)
  }
  private dir = new Vector3(-1, 1, 1).normalize()
  private lamps = 10
  /** Whether anybody lights the lamp at number 6. */
  private home = false
  /** How many parcels are still on the truck. */
  cargo(left: number) {
    this.load.clear()
    const b = new Batch(), rand = seeded(5)
    for (let i = 0; i < left; i++) { const w = 1.15 + rand() * 0.5; b.offset = { x: 0.4 - (i % 4) * 1.35 + rand() * 0.1, z: ((i >> 2) % 2 ? 0.7 : -0.6) + rand() * 0.1, y: FLOOR + (i > 7 ? 1 : 0), ry: (rand() - 0.5) * 0.5 }; b.box(shade(CARD, 0.9 + rand() * 0.2), w, w * 0.6, w).box(YELLOW, w * 0.17, w * 0.6 + 0.03, w + 0.03).box(0xfff6e4, w * 0.4, 0.03, w * 0.28, { x: w * 0.24, y: w * 0.6 + 0.02, z: w * 0.28 }) }
    b.offset = undefined; if (left) this.load.add(b.mesh())
  }
  /** Somebody comes to the gate, or goes back in: `out` is 0 to 1. */
  answer(at: Door, out: number, t: number, talking: boolean) {
    const m = this.people.get(at)
    if (!m) return
    for (const o of this.set.about[at as Person] ?? []) o.visible = out < 0.02
    m.visible = out > 0.02; m.position.z = FRONT + 3.4 + out * 5.2; m.position.y = KERB + Math.abs(Math.sin(out * 14)) * 0.09 * (out < 1 ? 1 : 0) + (talking ? Math.abs(Math.sin(t * 9)) * 0.05 : 0); m.rotation.y = Math.sin(t * 1.3) * 0.08
  }
  update(t: number, dt: number, x: number) {
    for (const move of this.set.moves) move(t, dt)
    this.sun.target.position.set(x, 0, 0); this.sun.position.copy(this.dir).multiplyScalar(75).add(this.sun.target.position)
    const near = STREET.map(d => doorX(d)).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))
    this.porches.forEach((p, i) => { p.position.set(near[i], 3, -6.4); p.intensity = near[i] === doorX('six') && !this.home ? 0 : this.lamps })
  }
}
