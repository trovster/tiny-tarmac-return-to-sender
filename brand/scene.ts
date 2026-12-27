// The artwork: a parcel nobody knows, and the neighbours talking about it. Staged for scripts/artwork.mjs until the game can be photographed.
import { Color, MeshBasicMaterial, PointLight, SpotLight } from 'three'
import { CARD, CREAM, DARK, FLOOR, GLASS, truck, YELLOW } from '../src/models.ts'
import { Batch, seeded, shade } from '../src/Shapes.ts'
import type { Colour } from '../src/Shapes.ts'
import { ready, social, stage, words } from './stage.ts'

const rand = seeded(77), pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)]
const GRASS = 0x87964f, HEDGE = 0x5f7440, PAVING = 0xa39a90, TARMAC = 0x4b4c57, LEAVES = [0xc9662b, 0xd98f36, 0xa8442a, 0xe0ac4e], KERB = 0.12

function tree(b: Batch, x: number, z: number, r: number, colour: number) {
  b.cylinder(0x6b5140, 0.2, r * 1.3, { x, z }, 6).blob(shade(colour, 0.7), r, { x, z, y: r * 1.5, sy: 0.75, ry: rand() * 6 })
  for (let i = 0, a = rand() * 6; i < 6; i++, a += 1.05 + rand() * 0.3) b.blob(shade(colour, 0.85 + rand() * 0.3), r * (0.42 + rand() * 0.16), { x: x + Math.cos(a) * r * 0.62, y: r * (1.75 + rand() * 0.35), z: z + Math.sin(a) * r * 0.62, sy: 0.85, ry: rand() * 6 })
  for (let i = 0; i < 16; i++) b.quad(pick(LEAVES), 0.24 + rand() * 0.2, 0.2, x + (rand() - 0.5) * r * 4, z + (rand() - 0.5) * r * 4, KERB + 0.06 + i * 0.001, rand() * 3)
}
/** A cottage with its front to the street (+z), and a garden with a gate. `lit` windows have someone at home. */
function cottage(b: Batch, glass: Batch, x: number, z: number, wall: Colour, roof: Colour, door: Colour, home: [boolean, boolean, boolean]) {
  b.offset = glass.offset = { x, z, y: KERB }
  b.box(shade(GRASS, 0.92 + rand() * 0.14), 10.6, 0.04, 12.4, { z: 1 }).box(0xc9b795, 1.5, 0.06, 5, { z: 4.6 })
  b.box(wall, 7.6, 4.6, 6).box(shade(wall, 0.8), 7.7, 0.35, 6.1)
  b.gable(roof, wall, 8.4, 2.9, 7.2, { y: 4.6 })
  for (const s of [-1, 1]) for (const v of [0.24, 0.46, 0.68, 0.9]) b.box(shade(roof, 0.8), 8.4, 0.05, 0.09, { y: 4.6 + 2.9 * (1 - v) + 0.02, z: s * v * 3.6 })
  b.box(shade(roof, 0.7), 8.5, 0.2, 0.36, { y: 7.4 }).box(shade(wall, 0.72), 1.1, 2.2, 1.2, { x: 2.7, y: 6.1 }).cylinder(0xa86f50, 0.2, 0.55, { x: 2.7, y: 8.3 }, 7)
  b.box(CREAM, 1.5, 2.5, 0.12, { z: 3.02 }).box(door, 1.2, 2.3, 0.16, { z: 3.05 }).box(DARK, 0.5, 0.1, 0.05, { y: 1.15, z: 3.15 }).box(YELLOW, 0.1, 0.1, 0.1, { x: 0.42, y: 1, z: 3.16 })
  b.taper(roof, 2.2, 0.5, 1.3, 1.9, 0.3, { y: 2.65, z: 3.4 })
  ;([[-2.4, 1], [2.4, 1], [-2.4, 3.05]] as const).forEach(([u, v], i) => {
    b.box(CREAM, 1.75, 1.45, 0.1, { x: u, y: v - 0.08, z: 3.02 });
    (home[i] ? glass : b).box(home[i] ? 0xffcf73 : GLASS, 1.5, 1.2, 0.12, { x: u, y: v + 0.04, z: 3.04 })
    b.box(CREAM, 0.08, 1.2, 0.05, { x: u, y: v + 0.04, z: 3.12 }).box(CREAM, 1.5, 0.08, 0.05, { x: u, y: v + 0.6, z: 3.12 })
  })
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) b.box(shade(HEDGE, 0.86 + rand() * 0.28), 1.12, 1 + rand() * 0.15, 0.8, { x: s * (1.4 + i * 1.12), z: 7 })
    for (let i = 0; i < 9; i++) b.box(shade(HEDGE, 0.86 + rand() * 0.28), 0.6, 1.1 + rand() * 0.2, 1.4, { x: s * 5.3, z: -5 + i * 1.4 })
    for (let i = 0; i < 6; i++) b.blob(pick([0xe8d9a0, 0xd9a6b8, 0xc77f45, 0x9a7fd0]), 0.17, { x: s * (1.5 + i * 0.42), y: 0.28, z: 3.7 + (i % 2) * 0.3 })
  }
  b.offset = glass.offset = undefined
}
/** One of the neighbours, about 1.8 m tall and mostly coat. `lean` is towards whoever they are talking to. */
function neighbour(b: Batch, x: number, z: number, ry: number, coat: number, hair: number, hat?: number) {
  b.offset = { x, z, y: KERB, ry }
  b.box(DARK, 0.5, 0.35, 0.4).cylinder(coat, 0.52, 1.25, { y: 0.3 }, 10, 0.3).cylinder(shade(coat, 0.75), 0.34, 0.16, { y: 1.46 }, 10)
  b.blob(0xe9b78f, 0.36, { y: 1.9 }, 2).blob(hair, 0.38, { y: 2.0, z: -0.09, sy: 0.9 }, 2)
  for (const s of [-1, 1]) b.box(shade(coat, 0.88), 0.17, 0.75, 0.2, { x: s * 0.43, y: 0.75, z: 0.12, rx: -0.5, rz: s * 0.2 }).blob(DARK, 0.045, { x: s * 0.13, y: 1.93, z: 0.33 })
  if (hat) b.cylinder(hat, 0.5, 0.08, { y: 2.16 }, 12).cylinder(hat, 0.3, 0.3, { y: 2.2 }, 12, 0.24)
  b.offset = undefined
}

ready(() => {
  const { scene, shoot } = stage({ sun: 0xffb98a, power: 2.3, from: [-0.75, 0.62, 0.3], sky: 0x9a8fd0, earth: 0x5a4660, fill: 1.5 }, 34)
  scene.background = new Color(0x6a5a86)
  const b = new Batch(), glass = new Batch(), paper = new Batch()
  // The street, both pavements, and the green on the near side.
  b.box(TARMAC, 120, 0.1, 8, { y: -0.1, z: 4 })
  for (let i = 0; i < 60; i++) b.quad(shade(TARMAC, 0.84 + rand() * 0.3), 1.5 + rand() * 5, 0.5 + rand() * 1.5, -40 + rand() * 80, 0.8 + rand() * 6.4, 0.004 + i * 0.0004)
  for (let x = -40; x < 40; x += 4.6) b.quad(0xd8d2c4, 2.4, 0.17, x, 4, 0.03)
  for (const [z, s] of [[-1.7, 1], [9.7, -1]]) {
    b.box(PAVING, 120, KERB, 3.4, { z }).box(0xc4bbae, 120, KERB + 0.02, 0.26, { z: z + s * 1.62 })
    for (let x = -40; x < 40; x += 1.6) b.quad(shade(PAVING, 0.84), 0.06, 3.1, x, z - s * 0.13, KERB + 0.004)
  }
  b.box(shade(GRASS, 0.95), 120, KERB, 40, { z: 31.4 }).box(shade(GRASS, 0.85), 120, KERB - 0.02, 60, { z: -33.4 })
  const HOUSES: [Colour, Colour, Colour, [boolean, boolean, boolean]][] = [[0xd8c3a0, 0x7a6158, 0x5d7d56, [false, true, false]], [0xe6d9c0, 0x6d6670, 0xc6a353, [true, false, true]], [0xb9886a, 0x5d6472, 0x4f6f7a, [true, true, false]], [0xe6d9c0, 0x8a6d60, 0x8a3f5a, [false, false, true]], [0xcdbfb2, 0x6b6064, 0x4b6fa5, [true, true, true]]]
  HOUSES.forEach(([wall, roof, door, home], i) => cottage(b, glass, -23.4 + i * 11.4, -10.8, wall, roof, door, home))
  for (const [x, z, r, c] of [[5, -9, 1.9, 2], [16.8, -8.4, 1.7, 0], [-6.2, -8.2, 1.7, 1], [-17.6, -8.6, 1.8, 3], [16.4, 13.2, 2, 1], [-3, 14.6, 2.1, 0], [-14, 14, 2.2, 1], [4, -20, 2.6, 0], [13, -21, 2.8, 3], [-9, -21, 2.6, 2]] as const) tree(b, x, z, r, LEAVES[c])
  for (let i = 0; i < 60; i++) b.quad(pick(LEAVES), 0.28, 0.2, -25 + rand() * 50, rand() < 0.6 ? 0.2 + rand() * 0.8 : 7.2 + rand() * 0.7, 0.05 + i * 0.0005, rand() * 3)
  // The parcel, bigger than it ought to be, with a label the rain has been at.
  const P = { x: 9.6, z: -1.6 }, s = 2.5
  b.offset = paper.offset = { ...P, y: KERB, ry: -0.24 }
  b.box(CARD, s, s * 0.8, s).box(YELLOW, s * 0.17, s * 0.8 + 0.03, s + 0.03).box(YELLOW, s + 0.03, s * 0.8 + 0.025, s * 0.17)
  b.box(0xfff6e4, 1.75, 0.04, 1.2, { x: 0.1, y: s * 0.8 + 0.03, z: 0.35 }).box(0xfff6e4, 1.75, 1.15, 0.05, { x: 0.1, y: 0.4, z: s / 2 + 0.03 })
  for (const [y, w, x] of [[1.22, 1.1, -0.15], [0.98, 0.7, -0.35], [0.74, 1.25, -0.08]]) for (let i = 0; i < 9; i++) paper.box(shade(0x5a5f8c, 0.8 + rand() * 0.9), w / 9 * (0.7 + rand() * 0.9), 0.05 + rand() * 0.11, 0.02, { x: 0.1 + x - w / 2 + w * (i + 0.5) / 9, y: y + (rand() - 0.5) * 0.09, z: s / 2 + 0.06 })
  b.offset = paper.offset = undefined
  // The truck, waiting with its engine running and more of the same on the back.
  const t = truck(); t.rotation.y = Math.PI / 2; t.position.set(8.6, 0, 5.9); scene.add(t)
  for (const [x, z, w, y, ry] of [[4.95, 5.9, 1.9, 0, 0.1], [7.1, 6, 1.9, 0, -0.12], [6, 5.8, 1.5, 1.05, 0.3]]) { b.offset = { x: x + 0.6, z, y: FLOOR + y, ry }; b.box(shade(CARD, 0.94 + rand() * 0.12), w, w * 0.55, w).box(YELLOW, w * 0.17, w * 0.55 + 0.03, w + 0.03).box(YELLOW, w + 0.03, w * 0.55 + 0.025, w * 0.17).box(0xfff6e4, w * 0.4, 0.03, w * 0.28, { x: w * 0.24, y: w * 0.55 + 0.02, z: w * 0.28 }) }
  b.offset = undefined
  // The neighbours, who all have a theory. A postbox, and a cat.
  neighbour(b, 12.7, -1.5, -1.5, 0x4f8f86, 0xd9d4c8); neighbour(b, 5.4, -2.2, 1.35, 0x8a6fb0, 0x5a3b2a, 0xc98a3c); neighbour(b, 3.9, -1.1, 1.1, 0xd0a04a, 0x2f2a2c)
  b.cylinder(0xc9322a, 0.5, 1.9, { x: 1, y: KERB, z: -1.2 }, 14).cylinder(0x9f2620, 0.6, 0.2, { x: 1, y: 2, z: -1.2 }, 14).box(DARK, 0.5, 0.1, 0.1, { x: 1, y: 1.65, z: -0.72 })
  b.blob(0x2f3138, 0.3, { x: 7.3, y: 1.4, z: -3.8, sx: 1.5 }).blob(0x2f3138, 0.2, { x: 7.7, y: 1.72, z: -3.7 }).cone(0x2f3138, 0.08, 0.17, { x: 7.62, y: 1.86, z: -3.7 }, 4).cone(0x2f3138, 0.08, 0.17, { x: 7.8, y: 1.86, z: -3.7 }, 4)
  scene.add(b.mesh(), glass.mesh(new MeshBasicMaterial({ vertexColors: true }), false), paper.mesh(new MeshBasicMaterial({ vertexColors: true }), false))
  const from: [number, number, number] = [social ? 0.4 : 0, 27, 31], at: [number, number, number] = [from[0], 0.6, -1.6], tilt = Math.atan2(from[1] - at[1], from[2] - at[2])
  // What they are saying, turned to face the camera.
  for (const [text, x, y, z, w] of [['NOT MINE', 12.9, 4.3, -1.5, 2.6], ['NO. 7?', 4.4, 4.6, -2, 2.1]] as const) {
    const bubble = new Batch(), W = w + 0.9
    bubble.box(DARK, W + 0.24, 1.44, 0.02, { y: -0.72, z: -0.03 }).box(0xfff6e4, W, 1.2, 0.02, { y: -0.6 }).poly(DARK, [[-0.5, 0], [0.5, 0], [0, 0.8]], { y: -0.02, z: 0, rx: Math.PI / 2 })
    const m = bubble.mesh(new MeshBasicMaterial({ vertexColors: true }), false), tail = new Batch().add(new Batch().poly(0xffffff, [[-0.34, 0], [0.34, 0], [0, 0.62]]).geometry(), 0xfff6e4, { rx: Math.PI / 2, y: -0.58, z: 0.01 }).add(new Batch().poly(0xffffff, [[-0.52, 0], [0.52, 0], [0, 0.86]]).geometry(), DARK, { rx: Math.PI / 2, y: -0.66, z: -0.02 }).mesh(new MeshBasicMaterial({ vertexColors: true }), false)
    const say = words(text, '#26272d', w); say.position.z = 0.03
    m.add(tail, say); m.position.set(x, y, z); m.rotation.x = -tilt; scene.add(m)
  }
  const beam = new SpotLight(0xfff0c4, 3, 0, 0.42, 0.8, 0); beam.position.set(12.5, 1.7, 5.9); beam.target.position.set(20, 0, 5.9); scene.add(beam, beam.target)
  const lamp = new SpotLight(0xffd9a0, 1.5, 0, 0.34, 0.8, 0); lamp.position.set(9.6, 15, 2); lamp.target.position.set(P.x, 0, P.z); scene.add(lamp, lamp.target)
  for (let i = 0; i < 5; i++) { const porch = new PointLight(0xffb45a, 12, 7, 1.6); porch.position.set(-23.4 + i * 11.4, 3, -6.4); scene.add(porch) }
  shoot({ from, at, fov: social ? 24 : 22.5 })
})
