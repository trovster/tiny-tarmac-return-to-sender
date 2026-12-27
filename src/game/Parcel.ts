import { CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, SRGBColorSpace, Vector2 } from 'three'
import { Batch, flat, seeded, shade } from '../Shapes'
import type { Parcel } from '../story/parcels'

const W = 1024, H = 640, BINS = 32
interface Row { text: string; y: number; size: number; x: number; width: number; bins: boolean[]; read: boolean; fade: number }

/**
 * A label in a canvas: the lettering, and mud over it that a cloth takes off. A letter that has gone for good is only a stain. There
 * is nothing under it, so no amount of rubbing gives it away.
 */
class Label {
  readonly mesh: Mesh<PlaneGeometry, MeshBasicMaterial>
  readonly rows: Row[]
  private ink = document.createElement('canvas')
  private mud = document.createElement('canvas')
  private out = document.createElement('canvas')
  private map: CanvasTexture
  private changed = true
  constructor(lines: string[], width: number, stamp: boolean, seed: number, read: boolean[]) {
    for (const c of [this.ink, this.mud, this.out]) { c.width = W; c.height = H }
    const ctx = this.ink.getContext('2d')!, rand = seeded(seed * 971 + 3), size = stamp ? 120 : lines.length < 3 ? 150 : 122
    if (!stamp) { ctx.fillStyle = '#fbf2dc'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#c9553f'; ctx.lineWidth = 12; ctx.strokeRect(26, 26, W - 52, H - 52) }
    else { ctx.strokeStyle = '#7a2f3d'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 480, 215, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 452, 190, 0, 0, 7); ctx.stroke() }
    ctx.textBaseline = 'middle'
    this.rows = lines.map((line, i) => {
      const y = stamp ? H / 2 + 34 : H / 2 + (i - (lines.length - 1) / 2) * (lines.length < 3 ? 210 : 172), text = line.replace(/[{}]/g, ''), small = stamp ? 1 : Math.min(1, 880 / (size * 0.6 * text.length))
      ctx.font = stamp ? `900 italic ${size}px Barlow` : `700 ${size * small}px "Courier New", monospace`
      const wide = (s: string) => stamp ? ctx.measureText(s).width : size * small * 0.6 * s.length, width = wide(text), x = stamp ? (W - width) / 2 : 74
      let u = x
      for (const c of text) {
        const w = wide(c), v = y + (stamp ? 0 : (rand() - 0.5) * 7)
        ctx.fillStyle = stamp ? '#7a2f3d' : '#34304a'
        if (c === '·') { for (let k = 0; k < 9; k++) { ctx.fillStyle = `rgba(${150 + rand() * 40},${130 + rand() * 30},${100 + rand() * 20},.22)`; ctx.beginPath(); ctx.ellipse(u + w * (0.2 + rand() * 0.6), v + (rand() - 0.5) * size * 0.6, w * (0.25 + rand() * 0.4), size * (0.12 + rand() * 0.22), rand() * 3, 0, 7); ctx.fill() } }
        else if (c === '%') { ctx.fillText('2', u, v); ctx.globalAlpha = 0.72; ctx.fillText('7', u, v); ctx.globalAlpha = 1 } // it could be either
        else ctx.fillText(c, u, v)
        u += w
      }
      return { text: line, y, size: size * small, x, width, bins: Array<boolean>(BINS).fill(read[i]), read: read[i], fade: read[i] ? 1 : 0 }
    })
    if (stamp) { ctx.fillStyle = '#7a2f3d'; ctx.font = '700 62px Barlow'; ctx.textAlign = 'center'; ctx.fillText('RECEIVED', W / 2, H / 2 - 88) }
    // Mud: thick over what has to be rubbed, and only splashes elsewhere.
    const m = this.mud.getContext('2d')!, colour = stamp ? [104, 78, 54] : [122, 96, 70]
    const blot = (x: number, y: number, r: number, a: number) => { const d = rand() * 26 - 13; m.fillStyle = `rgba(${colour.map(c => Math.round(c + d)).join()},${a})`; m.beginPath(); m.ellipse(x, y, r * (0.8 + rand() * 0.6), r * (0.6 + rand() * 0.4), rand() * 3, 0, 7); m.fill() }
    for (let i = 0; i < 26; i++) blot(rand() * W, rand() * H, 6 + rand() * 26, 0.3)
    for (const r of this.rows) {
      let i = 0, dirty = false
      for (const c of r.text) {
        if (c === '{' || c === '}') { dirty = c === '{'; continue }
        const w = r.width / r.text.replace(/[{}]/g, '').length, u = r.x + (i++ + 0.5) * w
        for (let k = 0; k < (dirty ? 16 : 2); k++) blot(u + (rand() - 0.5) * w * 1.2, r.y + (rand() - 0.5) * r.size * 0.85, dirty ? 26 + rand() * 24 : 12 + rand() * 14, dirty ? 0.85 : 0.25)
      }
      if (r.read) this.clean(r)
    }
    this.map = new CanvasTexture(this.out); this.map.colorSpace = SRGBColorSpace; this.map.anisotropy = 8
    this.mesh = new Mesh(new PlaneGeometry(width, width * H / W), new MeshBasicMaterial({ map: this.map, transparent: stamp, color: 0xf2ece2 }))
  }
  private clean(r: Row, alpha = 1) { const m = this.mud.getContext('2d')!; m.save(); m.globalCompositeOperation = 'destination-out'; m.globalAlpha = alpha; m.fillRect(0, r.y - r.size * 0.86, W, r.size * 1.72); m.restore(); this.changed = true }
  /** Rubs at a point, each 0 to 1 from the top left. Gives the row that has just become clear, or -1. */
  rub(u: number, v: number) {
    const m = this.mud.getContext('2d')!, x = u * W, y = v * H, R = 74
    m.save(); m.globalCompositeOperation = 'destination-out'
    const soft = m.createRadialGradient(x, y, R * 0.3, x, y, R); soft.addColorStop(0, 'rgba(0,0,0,.75)'); soft.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = soft; m.fillRect(x - R, y - R, R * 2, R * 2); m.restore(); this.changed = true
    let done = -1
    this.rows.forEach((r, i) => {
      if (r.read || Math.abs(y - r.y) > r.size * 0.75) return
      for (let k = 0; k < BINS; k++) if (Math.abs(r.x + (k + 0.5) / BINS * r.width - x) < R * 0.8) r.bins[k] = true
      if (r.bins.filter(Boolean).length >= BINS * 0.8) { r.read = true; done = i }
    })
    return done
  }
  /** For the button and the keyboard: where the cloth goes next. */
  next(): [number, number] | undefined { const r = this.rows.find(r => !r.read && r.text.includes('{')); if (!r) return; const k = r.bins.indexOf(false); return [(r.x + (k + 0.5) / BINS * r.width) / W, r.y / H] }
  update(dt: number) {
    for (const r of this.rows) if (r.read && r.fade < 1) { r.fade += dt * 2; this.clean(r, Math.min(1, dt * 9)); if (r.fade >= 1) this.clean(r) }
    if (!this.changed) return
    this.changed = false
    const o = this.out.getContext('2d')!; o.clearRect(0, 0, W, H); o.drawImage(this.ink, 0, 0); o.drawImage(this.mud, 0, 0); this.map.needsUpdate = true
  }
  dispose() { this.map.dispose(); this.mesh.geometry.dispose(); this.mesh.material.dispose() }
}

/** The parcel in your hands. It can be turned, rubbed and shaken, and not opened. */
export class Hands {
  readonly scene = new Scene()
  readonly camera = new PerspectiveCamera(30, 1, 0.1, 60)
  private group = new Group()
  private labels: Label[] = []
  private ray = new Raycaster()
  private yaw = 0.22
  private pitch = 0
  private over = 0
  private turned = false
  private shaking = 0
  private n = 0
  /** Called when a line has come up: the lines of the label first, then the stamp. */
  onRead: (row: number) => void = () => {}
  private lines = 0
  constructor() {
    const sun = new DirectionalLight(0xffe2c0, 2.3); sun.position.set(-3, 6, 5)
    this.scene.background = new Color(0x39305c); this.scene.add(sun, new HemisphereLight(0xb9b0e8, 0x6a5560, 1.7), this.group)
  }
  hold(p: Parcel, rubbed: number[]) {
    this.yaw = 0.22; this.pitch = 0; this.over = 0; this.turned = false; this.shaking = 0
    if (this.n === p.n) return
    this.n = p.n; this.lines = p.label.length
    for (const l of this.labels) l.dispose()
    this.group.clear()
    const [w, h, d] = p.size, b = new Batch(), size = 2.5 / w ** 0.72, band = p.string ? 0x9c7a4a : 0xd8b26a, t = p.string ? 0.045 : 0.3
    b.box(p.colour, w, h, d, { y: -h / 2 }).box(shade(p.colour, 0.9), w + 0.01, h * 0.02, d + 0.01, { y: h * 0.18 })
    b.box(band, t, h + 0.03, d + 0.03, { y: -h / 2 - 0.015, x: p.string ? w * 0.06 : 0 }); if (p.string) b.box(band, w + 0.03, h + 0.034, t, { y: -h / 2 - 0.017, z: d * 0.04 }).blob(band, 0.09, { x: w * 0.47, y: h / 2, z: d * 0.04 })
    for (const v of [-1, 1]) for (const u of [-1, 1]) b.box(shade(p.colour, 0.72), 0.12, h * 0.4, 0.12, { x: u * (w / 2 - 0.05), z: v * (d / 2 - 0.05), y: v * u > 0 ? -h / 2 - 0.006 : h * 0.1 + 0.006 }) // knocked corners
    const box = b.mesh(flat(), false), label = new Label(p.label, Math.min(w * 0.86, d * 1.42), false, p.n, p.label.map((_, i) => rubbed.includes(i))), stamp = new Label([p.stamp.text], Math.min(w * 0.8, d * 1.3), true, p.n + 40, [rubbed.includes(p.label.length)])
    label.mesh.rotation.x = -Math.PI / 2; label.mesh.position.y = h / 2 + 0.03; stamp.mesh.rotation.x = Math.PI / 2; stamp.mesh.position.y = -h / 2 - 0.03
    this.labels = [label, stamp]; this.group.add(box, label.mesh, stamp.mesh); this.group.scale.setScalar(size)
  }
  resize(aspect: number, room: [number, number, number, number]) { // room is what is covered at each edge, as shares: top, right, bottom, left
    const { camera } = this, [t, r, b, l] = room, wide = 1 - l - r, high = 1 - t - b
    camera.aspect = aspect; camera.position.set(0, 0, Math.max(8.6, 3.5 / Math.tan(15 * Math.PI / 180) / Math.max(0.2, high) * 0.62, 3.1 / (Math.tan(15 * Math.PI / 180) * aspect * wide) * 0.62)); camera.updateProjectionMatrix(); camera.setViewOffset(1000 * aspect, 1000, (r - l) * 500 * aspect, (b - t) * 500, 1000 * aspect, 1000)
  }
  /** What is under a finger, `x` and `y` from -1 to 1: a place on a label, or nothing. */
  private hit(x: number, y: number) {
    this.ray.setFromCamera(new Vector2(x, y), this.camera)
    const h = this.ray.intersectObjects(this.group.children, false)[0], i = this.labels.findIndex(l => l.mesh === h?.object)
    return i < 0 || !h.uv ? undefined : { i, u: h.uv.x, v: 1 - h.uv.y }
  }
  on(x: number, y: number) { return !!this.hit(x, y) }
  rubAt(x: number, y: number) { const h = this.hit(x, y); if (h) this.rub(h.i, h.u, h.v); return !!h }
  private rub(i: number, u: number, v: number) { const row = this.labels[i].rub(u, v); if (row >= 0) this.onRead(i * this.lines + row) }
  /** A little more, wherever it needs it, on the side that is showing. False when there is no more to come. */
  rubNext() { const i = +this.turned, at = this.labels[i].next(); if (at) this.rub(i, ...at); return !!at }
  turn(dx: number, dy: number) { this.yaw += dx; this.pitch = Math.max(-0.7, Math.min(0.7, this.pitch + dy)) }
  flip() { this.turned = !this.turned; this.yaw = this.turned ? 0 : 0.22; this.pitch = 0; return this.turned }
  shake() { this.shaking = 1 }
  update(dt: number, t: number) {
    this.over += ((this.turned ? 1 : 0) - this.over) * (1 - Math.exp(-dt * 7)); this.shaking = Math.max(0, this.shaking - dt * 1.5)
    const s = Math.sin(t * 46) * this.shaking
    this.group.rotation.set(1.16 + this.pitch - this.over * (Math.PI + 0.1) + s * 0.05, this.yaw * (1 - this.over), Math.sin(t * 0.8) * 0.015 + s * 0.06 + this.over * this.yaw, 'XYZ'); this.group.position.set(s * 0.12, Math.sin(t * 1.1) * 0.04 + Math.abs(s) * 0.1, 0)
    for (const l of this.labels) l.update(dt)
  }
}
