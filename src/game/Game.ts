import { PerspectiveCamera, Plane, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three'
import { Haptics } from '../Haptics'
import type { Door, Person } from '../story/parcels'
import { PEOPLE } from '../story/people'
import { MORNINGS } from '../story/after'
import { SATURDAY, Story, STREET } from '../story/Story'
import { doorX, ENDS, FRONT, Street } from '../town/Street'
import { UI } from '../ui/UI'
import { Hands } from './Parcel'
import { Sound } from './Sound'
import { blank, loadEnded, loadMuted, loadSave, saveEnded, saveMuted, writeSave } from './Storage'
import type { Save } from './Storage'

const FOV = 24
type Mode = 'title' | 'morning' | 'street' | 'drive' | 'talk' | 'hands' | 'end'
interface View { offset: Vector3; mid: Vector3 }
const named = (at: Door) => at === 'six' ? 'on the step' : at === 'bells' ? 'with the Bells' : `with ${PEOPLE[at as Person].name.split(' ')[0].replace(/^Mrs?$/, PEOPLE[at as Person].name)}`

export class Game {
  readonly renderer: WebGLRenderer
  readonly ui: UI
  story = new Story()
  mode: Mode = 'title'
  private save: Save = blank()
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 1, 400)
  private views: Record<'title' | 'street' | 'talk', View> = { title: { offset: new Vector3(), mid: new Vector3() }, street: { offset: new Vector3(), mid: new Vector3() }, talk: { offset: new Vector3(), mid: new Vector3() } }
  private street: Street
  private hands = new Hands()
  private haptics: Haptics
  private sound?: Sound
  private muted = loadMuted()
  private paused = false
  /** Where the camera is along the street, where it's going, and how far it has come in to a door. */
  private x: number = ENDS[0]
  private to: number = ENDS[0]
  private near = 0
  private at?: Exclude<Door, 'keep'>
  private out = 0
  private talking = 0
  private drive?: { from: number; to: number; t: number; seconds: number; then: () => void }
  private rubbing = false
  private rubbed = 0
  private turned = false
  private drag?: { id: number; x: number; y: number; moved: number; rub: boolean }
  private keys = new Set<string>()
  private stop = 0
  private last = 0
  private time = 0
  private ratio = Math.min(devicePixelRatio, 2)
  private slow = 0
  private controller = new AbortController()
  private canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement, parent: HTMLElement) {
    this.canvas = canvas
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.street = new Street(this.scene, this.renderer)
    this.ui = new UI(parent, {
      start: () => this.begin(), carryOn: () => this.carryOn(), goTo: at => this.goTo(at), look: at => { this.to = doorX(at) }, hands: () => this.pickUp(), notebook: () => this.notebook(), pause: () => this.pause(), resume: () => this.pause(),
      menu: () => this.title(), mute: () => this.mute(), shake: () => this.shake(), flip: () => this.flip(), rub: on => { this.rubbing = on }, keep: () => this.confirm('keep'), putAway: () => this.putAway(),
    })
    this.ui.muted(this.muted)
    this.haptics = new Haptics(this.ui.field)
    this.hands.onRead = row => this.read(row)
    const { signal } = this.controller, sizer = new ResizeObserver(() => this.resize())
    sizer.observe(canvas); signal.addEventListener('abort', () => sizer.disconnect())
    document.addEventListener('visibilitychange', () => { this.last = performance.now(); if (document.hidden) { this.letGo(); this.sound?.air(false, 0) } }, { signal })
    addEventListener('blur', () => this.letGo(), { signal })
    const wake = () => this.wake()
    addEventListener('pointerdown', wake, { signal }); addEventListener('keydown', wake, { signal })
    addEventListener('keydown', e => this.key(e), { signal }); addEventListener('keyup', e => this.keys.delete(e.code), { signal })
    const { field } = this.ui
    field.addEventListener('pointerdown', e => this.down(e), { signal }); field.addEventListener('pointermove', e => this.move(e), { signal })
    field.addEventListener('pointerup', e => this.up(e), { signal }); field.addEventListener('pointercancel', () => { this.drag = undefined }, { signal })
    field.addEventListener('wheel', e => { if (this.mode === 'street') this.pan((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.03) }, { signal, passive: true })
    this.title(); this.resize()
    this.renderer.setAnimationLoop(() => this.frame())
  }
  private letGo() { this.rubbing = false; this.drag = undefined; this.keys.clear(); this.haptics.stop() }

  // Input
  private key(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const book = document.body.dataset.screen === 'book'
    if (e.code === 'KeyM' && !e.repeat) this.mute()
    else if (book) { if (e.code === 'Escape' || e.code === 'KeyN') this.ui.shut(); else return }
    else if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat && this.mode !== 'title' && this.mode !== 'morning' && this.mode !== 'end') { if (this.mode === 'hands' && e.code === 'Escape') this.putAway(); else this.pause() }
    else if (this.paused) return
    else if (e.code === 'KeyN' && ['street', 'talk', 'hands'].includes(this.mode)) this.notebook()
    else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(e.code) && (this.mode === 'street' || this.mode === 'hands')) this.keys.add(e.code)
    else if (this.mode === 'hands' && e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) this.keys.add(e.code)
    else return
    e.preventDefault()
  }
  private point(e: PointerEvent): [number, number] { const r = this.canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2] }
  private down(e: PointerEvent) {
    if (this.drag || e.button || this.paused) return
    try { this.ui.field.setPointerCapture(e.pointerId) } catch { /* it has already gone */ }
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, rub: this.mode === 'hands' && this.hands.on(...this.point(e)) }
    if (this.drag.rub) this.rubAt(e)
  }
  private move(e: PointerEvent) {
    const d = this.drag
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    d.x = e.clientX; d.y = e.clientY; d.moved += Math.hypot(dx, dy)
    if (this.mode === 'street') this.pan(-dx * this.metre, true); else if (this.mode === 'hands') { if (d.rub) this.rubAt(e); else this.hands.turn(dx * 0.008, dy * 0.008) }
  }
  private up(e: PointerEvent) {
    const d = this.drag
    if (!d || d.id !== e.pointerId) return
    this.drag = undefined; this.haptics.stop()
    if (d.moved > 10 || this.mode !== 'street') return
    const ray = new Raycaster(), hit = new Vector3(); ray.setFromCamera(new Vector2(...this.point(e)), this.camera)
    if (!ray.ray.intersectPlane(new Plane(new Vector3(0, 0, 1), -FRONT - 3), hit)) return
    if (hit.y > -4) this.goTo(STREET.reduce((a, b) => Math.abs(doorX(b) - hit.x) < Math.abs(doorX(a) - hit.x) ? b : a)) // a house, or its garden
  }
  private rubAt(e: PointerEvent) { if (this.hands.rubAt(...this.point(e))) { this.sound?.play('rub'); this.haptics.play([12]) } }
  private pan(by: number, now = false) { this.to = Math.max(ENDS[0] - 3, Math.min(ENDS[1] + 3, this.to + by)); if (now) this.x = this.to }
  private wake() { try { this.sound ??= new Sound(this.muted); this.sound.wake() } catch { /* sound is optional */ } }

  // The story
  private store() { this.save.choices = this.story.choices; writeSave(this.save) }
  private note(words: string, who?: Person, n = this.story.parcel?.n ?? 0) { if (!this.save.notes.some(m => m.words === words && m.who === who && m.n === n)) this.save.notes.push({ n, day: this.story.day, who, words }) }
  private get left() { return this.story.parcel ? Math.max(0, 11 - Object.keys(this.story.choices).length) : 0 }
  private rebuild() { this.street.build(this.story.flags, this.story.day, this.left) }
  title() {
    this.save = loadSave(); this.story = new Story(this.save.choices)
    const started = Object.keys(this.save.choices).length || this.save.notes.length || Object.keys(this.save.rubbed).length
    this.mode = 'title'; this.paused = false; this.near = this.out = this.stop = 0; this.at = this.drive = undefined; this.letGo(); this.sound?.air(false, 0)
    this.rebuild(); this.x = this.to = doorX('len'); this.street.truck.position.x = doorX('len') + 1
    this.ui.title(started ? MORNINGS[this.story.day - 1].title : undefined); this.resize()
  }
  begin() { this.save = blank(); this.story = new Story(); this.store(); this.wake(); this.sound?.play('tap'); this.ui.fade(() => this.morning()) }
  carryOn() { this.wake(); this.sound?.play('tap'); this.ui.fade(() => this.morning()) }
  morning() {
    this.mode = 'morning'; this.at = undefined; this.near = this.out = this.stop = 0
    this.rebuild(); this.x = this.to = this.street.truck.position.x = ENDS[0]; this.sound?.play('morning')
    this.ui.morning(this.story.day, () => { this.sound?.play('tap'); if (this.story.day === SATURDAY) this.pass(); else this.pickUp() })
    this.look()
  }
  /** Back to the street, to choose a door. */
  private outside(hint = '') { this.mode = 'street'; this.at = undefined; this.ui.held(this.story.parcel, this.rubs); this.ui.hint(hint); this.ui.screen('street') }
  private get rubs() { const p = this.story.parcel; return p ? this.save.rubbed[p.n] ??= [] : [] }

  pickUp() {
    const p = this.story.parcel
    if (!p || this.story.day === SATURDAY) return
    this.mode = 'hands'; this.turned = false; this.hands.hold(p, this.rubs); this.sound?.play('page')
    this.ui.hands(p, this.rubs, false, p.n === 12); this.ui.note(this.save.shaken.includes(p.n) ? p.shake : p.n === 1 ? 'Rub the mud off the label. Some letters won’t come back.' : ''); this.ui.screen('hands'); this.look()
  }
  private read(row: number) { const p = this.story.parcel!; if (this.rubs.includes(row)) return; this.rubs.push(row); this.store(); this.sound?.play('read'); this.haptics.play([30]); this.ui.hands(p, this.rubs, this.turned, p.n === 12) }
  private shake() { const p = this.story.parcel!; this.hands.shake(); this.sound?.play(p.sound); this.haptics.play([40, 60, 40, 60, 40]); this.ui.note(p.shake); if (!this.save.shaken.includes(p.n)) { this.save.shaken.push(p.n); this.store() } }
  private flip() { const p = this.story.parcel!; this.turned = this.hands.flip(); this.sound?.play('page'); this.ui.hands(p, this.rubs, this.turned, p.n === 12) }
  private putAway() { this.sound?.play('page'); this.letGo(); if (this.at) this.meet(this.at, false); else this.outside(this.story.parcel?.n === 1 ? 'Pick a door, and ask about it' : '') }

  goTo(at: Exclude<Door, 'keep'>) {
    if (this.mode !== 'street') return
    this.mode = 'drive'; this.ui.screen('drive')
    this.driveTo(doorX(at) - 1.5, () => this.meet(at, true))
  }
  private driveTo(x: number, then: () => void, pace = 1) {
    const from = this.street.truck.position.x, far = Math.abs(x - from)
    this.at = undefined; this.to = x + 1.5
    if (far > 1) this.sound?.play('drive', Math.min(1, far / 60))
    this.drive = { from, to: x, t: 0, seconds: far < 1 ? 0.05 : (0.9 + far / 26) * pace, then }
  }
  /** At somebody's gate. */
  private meet(at: Exclude<Door, 'keep'>, knock: boolean) {
    const { story, sound } = this, p = story.parcel!
    this.mode = 'talk'; this.at = at
    if (at === 'green') { this.ui.talk('The green', [{ words: 'There’s a bench, and a board with nothing much on it.', aside: true }], [{ text: 'Pin it up here', go: () => this.confirm(at) }, { text: 'Drive on', kind: 'plain', go: () => this.leaveDoor() }]); this.look(); return }
    if (knock) sound?.play('knock')
    const buttons = [{ text: at === 'six' ? 'Leave it here' : `Leave it ${named(at)}`, go: () => this.confirm(at) }, { text: 'Drive on', kind: 'plain' as const, go: () => this.leaveDoor() }, { text: 'Look at it again', kind: 'link' as const, go: () => this.pickUp() }]
    if (at === 'six') this.ui.talk('Number 6', [{ words: story.flags.has('9:vane') ? 'There’s no door to knock on.' : story.flags.has('9:oduya') || story.flags.has('9:bells') ? 'It has been swept. There’s nobody in yet.' : 'Nobody answers. The windows are boarded up.', aside: true }], buttons)
    else {
      const line = story.says(at)!, news = story.news(at), said = [...(news ? [{ words: news }] : []), { words: line.words }]
      this.note(line.words, at); if (news) this.note(news, at, 0); this.store()
      if (knock) { sound?.play('door'); sound?.mumble(PEOPLE[at].voice, said.map(s => s.words).join(' ')); this.talking = Math.min(4, 0.6 + said[0].words.length * 0.03) }
      this.ui.talk(PEOPLE[at].name, said, p.n === 12 && at === 'pym' ? [{ text: 'Give it back to him', go: () => this.confirm(at) }, ...buttons.slice(1)] : buttons)
    }
    this.look()
  }
  private leaveDoor() { this.sound?.play('shut'); this.outside() }
  private confirm(at: Door) {
    const { story, ui } = this
    this.sound?.play('tap')
    if (!story.takes(at)) { // they won't have it, and there may be something in the way they say so
      const words = story.refusal(at), who = at === 'six' ? undefined : at as Person
      if (who) { this.sound?.mumble(PEOPLE[who].voice, words); this.talking = 1.5; this.note(words, who); this.store() }
      ui.talk(who ? PEOPLE[who].name : 'Number 6', [{ words, aside: !who }], [{ text: 'Drive on', go: () => this.leaveDoor() }, { text: 'Look at it again', kind: 'link', go: () => this.pickUp() }]); return
    }
    const back = () => { this.sound?.play('tap'); if (at === 'keep') this.pickUp(); else this.meet(at, false) }
    ui.talk(at === 'keep' ? 'The driver’s seat' : at === 'six' ? 'Number 6' : at === 'green' ? 'The green' : PEOPLE[at].name, [{ words: at === 'keep' ? 'You could just keep it.' : at === 'green' ? 'You could pin it up, where everybody would see.' : `Leave it ${named(at)}?`, aside: true }, { words: 'Once it’s done, it’s done.', aside: true }], [{ text: at === 'keep' ? 'Keep it' : at === 'green' ? 'Pin it up' : 'Leave it', go: () => this.deliver(at) }, { text: 'Not yet', kind: 'plain', go: back }])
  }
  private deliver(at: Door) {
    const { story } = this, n = story.parcel!.n, taken = story.leave(at)!, who = at === 'six' || at === 'keep' || at === 'green' ? undefined : at
    if (at === 'keep') this.mode = 'talk'
    this.note(taken.then, undefined, n); if (taken.words && who) this.note(taken.words, who, n)
    this.store(); this.street.cargo(this.left); this.sound?.play('leave'); this.haptics.play([60, 60, 90])
    if (taken.words && who) { this.sound?.mumble(PEOPLE[who].voice, taken.words); this.talking = 1.8 }
    this.ui.talk(who ? PEOPLE[who].name : at === 'six' ? 'Number 6' : at === 'green' ? 'The green' : 'The driver’s seat', [...(taken.words ? [{ words: taken.words }] : []), { words: taken.then, aside: true }],
      [story.done ? { text: 'Go home', go: () => this.home() } : { text: 'Next parcel', go: () => { this.sound?.play('shut'); this.at = undefined; this.pickUp() } }])
  }
  private home() { this.sound?.play('night'); this.story.sleep(); this.ui.fade(() => this.morning()) }
  /** Saturday: once down the street, slowly, past everybody. */
  private pass() {
    const at = STREET[this.stop++]
    if (!at) { this.finish(); return }
    this.mode = 'drive'; this.ui.screen('drive')
    this.driveTo(doorX(at) - 1.5, () => {
      this.mode = 'talk'; this.at = at; const words = this.story.last(at), harts = at === 'six' && this.story.flags.has('harts'), who = at === 'six' ? undefined : at
      if (who) { this.sound?.mumble(PEOPLE[who].voice, words); this.talking = 2 }
      this.ui.talk(who ? PEOPLE[who].name : harts ? 'Rosie and Daniel Hart' : 'Number 6', [{ words, aside: !who && !harts }], [{ text: this.stop < STREET.length ? 'Drive on' : 'Drive home', go: () => { this.sound?.play('tap'); this.pass() } }]); this.look()
    }, 1.7)
  }
  private finish() { const before = loadEnded(); saveEnded(before + 1); this.mode = 'end'; this.sound?.play('morning'); this.ui.end(this.story.choices, before); writeSave(blank()) }
  private notebook() { this.sound?.play('page'); this.letGo(); this.ui.notebook(this.save.notes, this.story.choices, Math.min(12, this.story.parcel?.n ?? 12), this.save.rubbed, this.save.shaken, () => this.sound?.play('page')) }
  pause() {
    if (this.paused) { this.paused = false; this.ui.screen(this.mode as 'street'); this.last = performance.now() }
    else if (this.mode !== 'title') { this.paused = true; this.letGo(); this.sound?.air(false, 0); this.ui.screen('paused'); (this.ui.root.querySelector('.resume') as HTMLElement).focus({ preventScroll: true }) }
  }
  private mute() { this.muted = !this.muted; saveMuted(this.muted); this.sound?.setMuted(this.muted); this.ui.muted(this.muted) }

  // Drawing
  private resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h) return
    this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.look(); this.draw()
  }
  /** Works out where to stand so that each view fits the room there is. */
  private look() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, tall = h > w
    if (!w || !h) return
    this.views.title = this.fit(this.ui.room('title'), tall ? 15 : 17, FRONT - 1, 9, 6.4); this.views.street = this.fit(this.ui.room('street'), tall ? 19 : 25, FRONT - 1, tall ? 15.5 : 14.8, 7); if (this.mode === 'talk' || this.mode === 'drive') this.views.talk = this.at === 'green' ? this.fit(this.ui.room('talk'), tall ? 9 : 11, 7, 15.5, 2) : this.fit(this.ui.room('talk'), tall ? 10 : 11, FRONT + 1, 1, 5.6)
    this.hands.resize(w / h, this.ui.room('hands'))
  }
  private fit([top, right, bottom, left]: [number, number, number, number], wide: number, back: number, front: number, high: number): View {
    const camera = new PerspectiveCamera(FOV, this.camera.aspect, 1, 400), from = new Vector3(0, 0.63, 0.777), up = new Vector3(0, 0.777, -0.63), mid = new Vector3(0, 0, (back + front) / 2), p = new Vector3(), tan = Math.tan(FOV * Math.PI / 360)
    let far = 50
    for (let i = 0; i < 14; i++) {
      camera.position.copy(mid).addScaledVector(from, far); camera.lookAt(mid); camera.updateMatrixWorld()
      let [r, b, t] = [-9, 9, -9]
      for (const [y, z] of [[0, front], [high, back + 1], [high * 0.6, back + 4]]) { p.set(mid.x + wide / 2, y, z).project(camera); r = Math.max(r, p.x); b = Math.min(b, p.y); t = Math.max(t, p.y) }
      const L = left * 2 - 1, R = 1 - right * 2, B = bottom * 2 - 1, T = 1 - top * 2
      mid.addScaledVector(up, ((b + t) / 2 - (B + T) / 2) * tan * far)
      far *= Math.max(r * 2 / (R - L), (t - b) / (T - B)) ** 0.9
    }
    mid.x = -(left - right) * tan * far * camera.aspect
    return { mid, offset: mid.clone().addScaledVector(from, far) }
  }
  private get metre() { return 2 * Math.tan(FOV * Math.PI / 360) * this.views.street.offset.distanceTo(this.views.street.mid) * this.camera.aspect / this.canvas.clientWidth }
  private frame() {
    const now = performance.now(), raw = (now - this.last) / 1000, dt = Math.min(0.1, raw)
    this.last = now
    if (this.paused || document.hidden) return
    this.time += dt
    const { street, keys } = this
    if (this.mode === 'street') { const k = +(keys.has('ArrowRight') || keys.has('KeyD')) - +(keys.has('ArrowLeft') || keys.has('KeyA')); if (k) this.pan(k * dt * 24) }
    if (this.mode === 'hands') {
      const k = (a: string, b: string, c: string, d: string) => +(keys.has(a) || keys.has(b)) - +(keys.has(c) || keys.has(d)); this.hands.turn(k('ArrowRight', 'KeyD', 'ArrowLeft', 'KeyA') * dt * 2, k('ArrowDown', 'KeyS', 'ArrowUp', 'KeyW') * dt * 2)
      if ((this.rubbing || keys.has('Space')) && (this.rubbed -= dt) <= 0) { this.rubbed = 0.045; if (this.hands.rubNext()) this.sound?.play('rub') }
      this.hands.update(dt, this.time)
    }
    if (this.drive) { const d = this.drive; d.t += dt / d.seconds; const t = Math.min(1, d.t), e = t * t * (3 - 2 * t); street.truck.position.x = d.from + (d.to - d.from) * e; street.truck.position.y = Math.abs(Math.sin(this.time * 24)) * 0.03 * (t < 1 ? 1 : 0); if (t >= 1) { this.drive = undefined; d.then() } }
    const out = this.at && this.mode === 'talk' ? 1 : 0; if (this.at) this.who = this.at
    this.out += Math.sign(out - this.out) * Math.min(Math.abs(out - this.out), dt * 2.4); this.talking = Math.max(0, this.talking - dt)
    if (this.who && this.story.day < SATURDAY && this.mode !== 'title') { if (this.met && this.met !== this.who) street.answer(this.met, 0, 0, false); this.met = this.who; street.answer(this.who, this.out, this.time, this.talking > 0) }
    const ease = 1 - Math.exp(-dt * 5)
    this.near += ((this.mode === 'talk' || this.mode === 'hands' && this.at ? 1 : 0) - this.near) * ease; this.x += (this.to - this.x) * (this.drag ? 1 : ease)
    street.update(this.time, dt, this.x)
    this.sound?.air(this.mode !== 'title', this.mode !== 'title' && this.story.flags.has('1:carol') ? Math.max(0, 1 - Math.abs(this.x - doorX('carol')) / 26) : 0)
    this.draw(); this.adapt(raw)
  }
  private who?: Door
  private met?: Door
  private draw() {
    if (this.mode === 'hands') { this.renderer.render(this.hands.scene, this.hands.camera); return }
    const a = this.mode === 'title' ? this.views.title : this.views.street, b = this.views.talk, { camera } = this, mid = new Vector3().lerpVectors(a.mid, b.mid, this.near)
    camera.position.lerpVectors(a.offset, b.offset, this.near); camera.position.x += this.x; mid.x += this.x; camera.lookAt(mid); camera.updateMatrixWorld()
    this.renderer.render(this.scene, camera)
    const p = new Vector3(), w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (this.mode === 'street') this.ui.place(at => { p.set(doorX(at), at === 'green' ? 0.4 : 0.5, at === 'green' ? 11 : -1.6).project(camera); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h] }, this.story.day === 5)
  }
  /** Lowers the resolution, a step at a time, if the device can't keep up. */
  private adapt(raw: number) {
    this.slow = raw > 0.2 ? this.slow : this.slow * 0.98 + raw * 0.02
    if (this.slow > 1 / 45 && this.ratio > 1) { this.ratio = Math.max(1, this.ratio - 0.25); this.slow = 1 / 60; this.resize() }
  }
  /** For ?day= and for looking at the town: everything up to that day, left with these people or with the first who'd have it. */
  jump(day: number, choices: Partial<Record<number, Door>> = {}) {
    this.save = blank(); this.story = new Story()
    while (this.story.day < day && this.story.parcel) { const p = this.story.parcel, want = choices[p.n]; this.story.leave(want && p.doors[want] ? want : Object.keys(p.doors)[0] as Door); this.story.sleep() }
    this.morning()
  }
  dispose() { this.controller.abort(); this.renderer.setAnimationLoop(null); this.sound?.dispose(); this.renderer.dispose(); this.ui.root.remove() }
}
