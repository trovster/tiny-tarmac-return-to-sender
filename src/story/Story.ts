import { LAST, NEWS } from './after.ts'
import { PARCELS } from './parcels.ts'
import type { Door, Parcel, Person } from './parcels.ts'
import { PEOPLE } from './people.ts'
import type { Line } from './people.ts'

export type Choices = Partial<Record<number, Door>>
export const SATURDAY = 6
/** Along the street, from the left. */
export const STREET: (Person | 'six')[] = ['pym', 'ida', 'len', 'bells', 'oduya', 'carol', 'six', 'vane', 'sam']
export const DOORS: Door[] = [...STREET, 'green', 'keep']

const met = (conditions: string[], flags: Set<string>) => conditions.every(c => c.split('|').some(f => flags.has(f)))
/** The first of those with the most conditions. */
const best = <T extends { if: string[] }>(list: T[], flags: Set<string>) => list.filter(l => met(l.if, flags)).reduce<T | undefined>((a, b) => !a || b.if.length > a.if.length ? b : a, undefined)

/** Everything that follows from a set of choices. */
export function flagsOf(choices: Choices, before = Infinity) {
  const flags = new Set<string>()
  for (const p of PARCELS) { const at = choices[p.n]; if (at && p.day < before) flags.add(`${p.n}:${at}`) }
  const has = (f: string) => flags.has(f)
  if (has('3:ida') && has('6:len')) flags.add('speaking')
  if (has('9:oduya') && (has('4:oduya') || has('5:oduya'))) flags.add('harts')
  if ([...flags].some(f => f.startsWith('11:') && f !== '11:pym')) flags.add('11:town')
  if (has('7:pym') && has('11:pym')) flags.add('told')
  return flags
}

/** The rules. There are no meshes and no words of its own here: the town is worked out from the choices, every time. */
export class Story {
  choices: Choices = {}
  /** The day you have woken up to. It only moves on when you go home. */
  day = 1

  constructor(choices: Choices = {}) {
    for (const p of PARCELS) { const at = choices[p.n]; if (!at || !p.doors[at]) break; this.choices[p.n] = at } // in order, with no gaps
    this.day = this.parcel?.day ?? SATURDAY
  }
  /** The one you're holding: the first that hasn't been left anywhere. */
  get parcel(): Parcel | undefined { return PARCELS.find(p => !this.choices[p.n]) }
  /** Nothing more to do today. */
  get done() { return this.day < SATURDAY && this.parcel?.day !== this.day }
  /** How the town is this morning: only what you did before today shows. */
  get flags() { return flagsOf(this.choices, this.day) }
  says(who: Person, p = this.parcel): Line | undefined { return p && PEOPLE[who].says[p.n - 1] }
  /** What they have noticed since yesterday. */
  news(who: Person) {
    const { flags, day } = this, yesterday = flagsOf(this.choices, day - 1)
    return best(NEWS.filter(n => n.who === who && (n.day ? n.day === day : !met(n.if, yesterday))), flags)?.words
  }
  takes(at: Door) { return !!this.parcel?.doors[at] }
  /** Why they won't have it. */
  refusal(at: Door) {
    const p = this.parcel!
    if (at === 'six') return p.n === 9 ? 'Nobody answers. It has to be signed for.' : p.n === 5 ? 'Nobody answers. There are four small holes by the door, where a plate might have gone.' : 'Nobody answers.'
    if (at === 'green' || at === 'keep') return ''
    const r = PEOPLE[at]
    return r.noTo?.[p.n] ?? r.no[p.n % r.no.length]
  }
  /** There is no undo. */
  leave(at: Door) {
    const p = this.parcel, taken = p?.doors[at]
    if (!p || !taken || p.day !== this.day) return
    this.choices[p.n] = at
    return taken
  }
  sleep() { if (this.done) this.day++ }
  last(who: Person | 'six') { return best(LAST[who], flagsOf(this.choices))!.words }
}
/** A label as text, with what hasn't been rubbed up yet as `░`. */
export const read = (line: string, rubbed: boolean) => line.replace(/\{([^}]*)\}/g, (_, s: string) => rubbed ? s : s.replace(/[^\s]/g, '░')).replace('%', '2 (or 7)')
