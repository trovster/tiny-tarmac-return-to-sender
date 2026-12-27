import type { Choices } from '../story/Story.ts'
import type { Person } from '../story/parcels.ts'

const NS = 'tt-sender'
/** Something written in the notebook: said by somebody, or what happened when a parcel was left. */
export interface Note { n: number; day: number; who?: Person; words: string }
/** The town is worked out from the choices. The rest is the notebook: it only records what you've seen and heard. */
export interface Save { choices: Choices; notes: Note[]; rubbed: Record<number, number[]>; shaken: number[] }
export const blank = (): Save => ({ choices: {}, notes: [], rubbed: {}, shaken: [] })

function read<T>(key: string, fallback: T, valid: (v: T) => boolean): T {
  try {
    const v = localStorage.getItem(`${NS}:${key}`), value = v === null ? fallback : JSON.parse(v) as T
    return valid(value) ? value : fallback
  } catch { return fallback }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(`${NS}:${key}`, JSON.stringify(value)) } catch { /* private mode or full: nothing to save to */ }
}
const object = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v)
export const loadSave = () => read<Save>('save', blank(), v => object(v) && object(v.choices) && object(v.rubbed) && Object.values(v.rubbed).every(Array.isArray) && Array.isArray(v.shaken) && Array.isArray(v.notes) && v.notes.every(n => object(n) && typeof n.words === 'string'))
export const writeSave = (save: Save) => write('save', save)
/** How many times it has been played to the end. */
export const loadEnded = () => read('ended', 0, Number.isFinite)
export const saveEnded = (times: number) => write('ended', times)
export const loadMuted = () => read('muted', false, v => typeof v === 'boolean')
export const saveMuted = (on: boolean) => write('muted', on)
