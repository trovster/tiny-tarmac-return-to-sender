import { icons } from './icons'
import { LOGO } from './logo'
import type { Note } from '../game/Storage'
import { MORNINGS, PLACES } from '../story/after'
import { PARCELS } from '../story/parcels'
import type { Door, Parcel, Person } from '../story/parcels'
import { PEOPLE } from '../story/people'
import { DOORS, read, STREET } from '../story/Story'
import type { Choices } from '../story/Story'

/** *Leaning* is the only markup there is. */
const rich = (s: string) => s.replace(/&/g, '&amp;').replace(/\*([^*]+)\*/g, '<em>$1</em>')
const tag = (at: Door) => at === 'six' ? ['6', 'Number 6'] : at === 'green' ? ['', 'The green'] : at === 'pym' ? ['', 'Sorting office'] : at === 'carol' ? ['5', 'Carol'] : at === 'oduya' ? ['4', 'Mrs Oduya'] : [PEOPLE[at as Person].door.replace('Number ', ''), PEOPLE[at as Person].tag]
/** A label as text, with gaps. Screen readers are told what the gaps are. */
const spoken = (s: string) => s.replace(/·+/g, m => ` [${m.length} missing] `).replace(/░+/g, ' [mud] ').replace(/\s+/g, ' ').trim()
const label = (p: Parcel, rubbed: number[]) => [...p.label.map((l, i) => read(l, rubbed.includes(i)))]
const lines = (list: string[]) => list.map(l => `<span aria-hidden="true">${l}</span><span class="hear">${spoken(l)}.</span>`).join('')

export interface Button { text: string; kind?: 'plain' | 'link'; go: () => void }
export interface Actions { start(): void; carryOn(): void; goTo(at: Exclude<Door, 'keep'>): void; look(at: Door): void; hands(): void; notebook(): void; pause(): void; resume(): void; menu(): void; mute(): void; shake(): void; flip(): void; rub(on: boolean): void; keep(): void; putAway(): void }

export class UI {
  readonly root = document.createElement('div')
  readonly field: HTMLElement
  private $ = <T extends HTMLElement>(s: string) => this.root.querySelector<T>(s)!
  private tags = new Map<Door, HTMLElement>()
  private back?: HTMLElement
  private closeNotes: () => void = () => {}
  constructor(parent: HTMLElement, a: Actions) {
    this.root.className = 'ui'
    this.root.innerHTML = `
      <div class="field"></div>
      <nav class="tags" aria-label="Church Row">${DOORS.filter(d => d !== 'keep').map(d => { const [n, name] = tag(d); return `<button class="tag" data-at="${d}">${n ? `<b>${n}</b>` : ''}<span>${name}</span></button>` }).join('')}</nav>
      <section class="title" aria-label="Title screen">
        <h1 class="lockup">${LOGO}</h1>
        <div class="modes"><button class="mode carry"><b>Carry on</b><small></small></button><button class="mode start"><b>Start</b><small>Twelve parcels, five days, one street</small></button></div>
      </section>
      <section class="bar" aria-label="In the truck"><button class="card held"><span class="box">${icons.box}</span><span><small></small><b></b></span></button><p class="hint" role="status"></p></section>
      <section class="talk panel" aria-live="polite" hidden><h2></h2><div class="said"></div><div class="do"></div></section>
      <section class="hands panel" aria-label="The parcel" hidden>
        <div class="label" role="group" aria-label="What the label says"></div><p class="note" role="status"></p>
        <div class="do"><button class="big plain rub">${icons.rub} Rub</button><button class="big plain flip">${icons.flip} Turn over</button><button class="big plain shake">${icons.shake} Shake</button><button class="big plain keep">Keep it</button><button class="big away">Ask around</button></div>
      </section>
      <nav class="tools" aria-label="Game controls"><button class="notes" aria-label="Notebook">${icons.notes}</button><button class="mute"></button><button class="pause" aria-label="Pause">${icons.pause}</button></nav>
      <section class="sheet morning" hidden><div><h2></h2><div class="words"></div><button class="big on">${icons.play} Start the engine</button></div></section>
      <section class="sheet paused" aria-label="Paused" hidden><div><h2>Engine off</h2><button class="big resume">${icons.play} Carry on</button><button class="link menu">Stop for now</button><p class="small">It’s all kept, as you left it.</p></div></section>
      <section class="sheet book" aria-label="Notebook" hidden><div><header><h2>Notebook</h2><div class="by" role="group" aria-label="Arrange by"><button class="parcels" aria-pressed="true">Parcels</button><button class="people" aria-pressed="false">People</button></div><button class="shut" aria-label="Close the notebook">${icons.close}</button></header><div class="pages" tabindex="0"></div></div></section>
      <section class="sheet end" aria-label="The end" hidden><div><h2>The end</h2><p class="small"></p><ol class="left"></ol><button class="big again">${icons.reset} Go round again</button><button class="link menu">Clock off</button></div></section>
      <div class="dark"></div>`
    parent.append(this.root)
    this.field = this.$('.field')
    this.root.querySelectorAll<HTMLElement>('.tag').forEach(el => { const at = el.dataset.at as Exclude<Door, 'keep'>; this.tags.set(at, el); el.addEventListener('click', () => a.goTo(at)); el.addEventListener('focus', () => { if (el.matches(':focus-visible')) a.look(at) }) })
    const on = (s: string, f: () => void) => this.root.querySelectorAll(s).forEach(el => el.addEventListener('click', f))
    on('.carry', a.carryOn); on('.start, .again', a.start); on('.held', a.hands); on('.notes', a.notebook); on('.pause', a.pause); on('.resume', a.resume); on('.menu', a.menu); on('.mute', a.mute); on('.shake', a.shake); on('.flip', a.flip); on('.keep', a.keep); on('.away', a.putAway); on('.shut', () => this.closeNotes())
    const rub = this.$('.rub'), stop = () => a.rub(false)
    rub.addEventListener('pointerdown', () => a.rub(true)); for (const e of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) rub.addEventListener(e, stop)
    rub.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') { a.rub(true); e.preventDefault() } }); rub.addEventListener('keyup', stop)
    rub.addEventListener('click', e => { if (!e.detail) { a.rub(true); setTimeout(stop, 700) } }) // a screen reader's press
    const touch = () => document.body.classList.add('touch')
    if (matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).get('touch') === '1') touch()
    addEventListener('touchstart', touch, { once: true, passive: true })
    this.root.addEventListener('contextmenu', e => e.preventDefault())
  }
  /** Shows one screen, and lets nothing else be reached. */
  screen(name: 'title' | 'morning' | 'street' | 'drive' | 'talk' | 'hands' | 'paused' | 'book' | 'end') {
    document.body.dataset.screen = name
    for (const s of ['talk', 'hands', 'morning', 'paused', 'book', 'end']) this.$(`.${s}.${s === 'talk' || s === 'hands' ? 'panel' : 'sheet'}`).hidden = s !== name
    this.$('.title').inert = name !== 'title'; this.$('.bar').inert = this.$('.tags').inert = name !== 'street'; this.$('.tools .notes').hidden = this.$('.tools .pause').hidden = !['street', 'talk', 'hands', 'drive'].includes(name)
  }
  /** What is covered at each edge, as shares of the screen: top, right, bottom and left. */
  room(of: 'title' | 'street' | 'talk' | 'hands'): [number, number, number, number] {
    const w = this.root.clientWidth, h = this.root.clientHeight, tall = h > w
    if (of === 'title') return tall ? [0.4, 0, 0.27, 0] : [0, 0, 0, 0.44]
    if (of === 'street') return tall ? [0.07, 0, 0.13, 0] : [0.02, 0, 90 / h, 0]
    const el = this.$(`.${of}.panel`)
    return tall ? [of === 'talk' ? 0.05 : 0.07, 0, el.hidden ? 0.4 : Math.min(0.62, el.offsetHeight / h), 0] : [0.02, el.hidden ? 0.42 : el.offsetWidth / w, 0.02, 0]
  }
  title(day: string | undefined) {
    this.screen('title'); this.$('.carry').hidden = !day; this.$('.carry small').textContent = day ?? ''
    this.$('.start b').textContent = day ? 'Start again' : 'Start'
  }
  morning(day: number, go: () => void) {
    const { title, words } = MORNINGS[day - 1], b = this.$<HTMLButtonElement>('.morning .on')
    this.$('.morning h2').textContent = title; this.$('.morning .words').innerHTML = words.map(w => `<p>${rich(w)}</p>`).join(''); b.onclick = go
    this.screen('morning'); b.focus({ preventScroll: true })
  }
  held(p: Parcel | undefined, rubbed: number[]) {
    this.$('.held').hidden = !p
    if (p) { this.$('.held small').textContent = `Parcel ${p.n} of 12`; this.$('.held b').innerHTML = lines(label(p, rubbed).slice(0, 1)) }
  }
  hint(text: string) { this.$('.hint').textContent = text }
  hands(p: Parcel, rubbed: number[], turned: boolean, last: boolean) {
    this.$('.hands .label').innerHTML = turned ? `<small>Underneath: received</small>${lines([read(p.stamp.text, rubbed.includes(p.label.length))])}` : lines(label(p, rubbed))
    this.$('.keep').hidden = !last; this.$('.flip').lastChild!.textContent = turned ? ' Turn back' : ' Turn over'
  }
  note(text: string) { this.$('.hands .note').innerHTML = rich(text) }
  talk(name: string, said: { words: string; aside?: boolean }[], buttons: Button[]) {
    this.$('.talk h2').textContent = name; this.$('.said').innerHTML = said.map(s => `<p class="${s.aside ? 'aside' : ''}">${rich(s.words)}</p>`).join('')
    const box = this.$('.talk .do'); box.innerHTML = ''
    for (const b of buttons) { const el = document.createElement('button'); el.className = b.kind === 'link' ? 'link' : `big ${b.kind ?? ''}`; el.textContent = b.text; el.addEventListener('click', b.go); box.append(el) }
    this.screen('talk'); (box.firstElementChild as HTMLElement).focus({ preventScroll: true }); this.$('.said').scrollTop = 0
  }
  notebook(notes: Note[], choices: Choices, now: number, rubbed: Record<number, number[]>, shaken: number[], shut: () => void) {
    this.back = document.activeElement as HTMLElement; const last = document.body.dataset.screen as 'street'
    const pages = this.$('.pages'), draw = (people: boolean) => {
      this.$('.by .parcels').setAttribute('aria-pressed', `${!people}`); this.$('.by .people').setAttribute('aria-pressed', `${people}`)
      const line = (n: Note, by: string) => `<p>${by ? `<b>${by}</b> ` : ''}${rich(n.words)}</p>`
      pages.innerHTML = people
        ? STREET.filter((w): w is Person => w !== 'six').map(w => [w, notes.filter(n => n.who === w)] as const).filter(([, l]) => l.length).map(([w, l]) => `<article><h3>${PEOPLE[w].name}</h3>${l.map(n => line(n, n.n ? `${n.n}.` : MORNINGS[n.day - 1].title.slice(0, 3) + '.')).join('')}</article>`).join('') || '<p>Nobody has said anything yet.</p>'
        : PARCELS.filter(p => p.n <= now).reverse().map(p => {
          const r = rubbed[p.n] ?? [], at = choices[p.n]
          return `<article><h3>${p.n}. <small>${MORNINGS[p.day - 1].title}</small></h3><div class="label">${lines(label(p, r))}</div>${r.includes(p.label.length) ? `<p class="aside">Received ${read(p.stamp.text, true)}.</p>` : ''}${shaken.includes(p.n) ? `<p class="aside">${p.shake}</p>` : ''}${notes.filter(n => n.n === p.n && n.who).map(n => line(n, PEOPLE[n.who!].tag + '.')).join('')}${at ? `<p class="went">You left it with ${PLACES[at]}. ${notes.filter(n => n.n === p.n && !n.who).map(n => rich(n.words)).join(' ')}</p>` : ''}</article>`
        }).join('')
      pages.scrollTop = 0
    }
    this.$('.by .parcels').onclick = () => draw(false); this.$('.by .people').onclick = () => draw(true)
    this.closeNotes = () => { this.screen(last); this.back?.focus({ preventScroll: true }); shut() }
    draw(false); this.screen('book'); this.$('.shut').focus({ preventScroll: true })
  }
  shut() { this.closeNotes() }
  end(choices: Choices, before: number) {
    const MEANT = { harts: 'the Harts', stephen: 'Stephen Fitch', you: 'you' } as Record<string, string>
    this.$('.end .small').textContent = before ? 'Twelve parcels, delivered. This time, here’s who they were meant for.' : 'Twelve parcels, delivered. Nobody’s marking it.'
    this.$('.left').innerHTML = PARCELS.map(p => `<li><span>${PLACES[choices[p.n]!].replace(/^./, c => c.toUpperCase())}</span>${before ? `<small>meant for ${MEANT[p.meant] ?? PLACES[p.meant as Person]}</small>` : ''}</li>`).join('')
    this.screen('end'); this.$('.again').focus({ preventScroll: true })
  }
  /** Fades to black and back, with something done in the middle. */
  fade(then: () => void) { const d = this.$('.dark'); d.classList.add('on'); setTimeout(() => { then(); d.classList.remove('on') }, 700) }
  muted(on: boolean) { const b = this.$('.mute'); b.innerHTML = on ? icons.muted : icons.sound; b.setAttribute('aria-label', on ? 'Unmute' : 'Mute') }
  /** Puts the names over the gates. */
  place(spot: (at: Door) => [number, number], friday: boolean) {
    const w = this.root.clientWidth
    for (const [at, el] of this.tags) { const [x, y] = spot(at), off = at === 'green' && !friday; el.hidden = off; if (!off) { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; el.style.opacity = x < -40 || x > w + 40 ? '0' : '1' } }
  }
}
