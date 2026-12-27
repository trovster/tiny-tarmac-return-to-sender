import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { modules } from './harness.mjs'

const { server, result: [{ PARCELS }, { PEOPLE }, { NEWS, LAST, MORNINGS, PLACES }, S] } = await modules(['story/parcels', 'story/people', 'story/after', 'story/Story'])
after(() => server.close())
const { Story, STREET, DOORS, SATURDAY, flagsOf, read } = S, WHO = Object.keys(PEOPLE)
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
/** What the labels really said. It's only here: the game doesn't have it. */
const TRUE = [['Miss C. Dance', '5 Church Row'], ['L. Fitch', 'Church Row'], ['I. Marsh', 'No. 1'], ['Hart', 'No. 6'], ['Vane & Hart', 'Church Row'], ['L. Fitch', 'No. 2'], ['The Editor', 'Dithering Echo'], ['The Sec.', 'Allotments'], ['Hart', 'c/o *****'], ['S. Fitch', 'Church Row'], ['W. P.'], ['Whoever', 'finds these']]
/** Every different way through, or one in `skip` of them. */
function* paths(skip = 1) {
  let i = 0
  const go = function* (n, choices) {
    if (n === PARCELS.length) { if (i++ % skip === 0) yield choices; return }
    const doors = Object.keys(PARCELS[n].doors).filter(d => n !== 10 || d === 'pym' || d === 'carol') // anybody but Pym comes to the same thing
    for (const d of doors) yield* go(n + 1, { ...choices, [n + 1]: d })
  }
  yield* go(0, {})
}

test('every parcel can go to two doors or more, and every door takes something', () => {
  assert.equal(PARCELS.length, 12)
  PARCELS.forEach((p, i) => { assert.equal(p.n, i + 1); assert.ok(Object.keys(p.doors).length >= 2, `${p.n}`); assert.ok(!i || p.day >= PARCELS[i - 1].day) })
  for (const d of DOORS) assert.ok(PARCELS.some(p => p.doors[d]) && PLACES[d], d)
  assert.equal(MORNINGS.length, SATURDAY)
})
test('what is left of each label fits what it said, and the gaps are the right length', () => {
  PARCELS.forEach((p, i) => TRUE[i].forEach((said, j) => {
    const left = p.label[j].replace(/[{}]/g, '').replace('%', '2')
    assert.equal(left.length, said.length, `${p.n}: ${left} / ${said}`)
    for (let k = 0; k < said.length; k++) assert.ok(left[k] === '·' || left[k] === said[k] || said[k] === '*', `${p.n}: ${left} / ${said}`)
  }))
})
test('gone is gone: gaps stay gaps, and unrubbed letters are not read out', () => {
  assert.equal(read('Mi{ss} C. {D}···e', false), 'Mi░░ C. ░···e'); assert.equal(read('Mi{ss} C. {D}···e', true), 'Miss C. D···e'); assert.equal(read('No. {%}', true), 'No. 2 (or 7)'); assert.equal(read('No. {%}', false), 'No. ░')
})
test('everybody has something to say about every parcel', () => {
  for (const w of WHO) { assert.equal(PEOPLE[w].says.length, 12, w); assert.equal(new Set(PEOPLE[w].says.map(l => l.words)).size, 12); assert.ok(PEOPLE[w].no.length) }
})
test('Ida is always right about when, and always wrong about who. The stamp bears her out', () => {
  PEOPLE.ida.says.forEach((l, i) => { const p = PARCELS[i]; assert.equal(l.when, p.stamp.weekday); assert.ok(l.words.includes(l.when), l.words); assert.ok(l.who && l.who !== p.meant, `${p.n}`) })
  for (const p of PARCELS) { const [, day, date, , year] = read(p.stamp.text, true).match(/^(\w+) (\d+) (\w+) (\d+)$/); assert.equal(day, p.stamp.weekday.slice(0, 3).toUpperCase()); assert.equal(DAYS[(new Date(Date.UTC(year === '26' ? 2026 : 1987, 10, date)).getUTCDay() + 6) % 7], p.stamp.weekday) }
})
test('Carol always has the wrong person', () => PEOPLE.carol.says.forEach((l, i) => assert.ok(l.who && l.who !== PARCELS[i].meant && l.who !== 'carol', `${i + 1}`)))
test('Len is truthful, except about Ida', () => PEOPLE.len.says.forEach((l, i) => { assert.equal(!!l.lie, l.who === 'ida'); if (l.who && !l.lie) assert.equal(l.who, PARCELS[i].meant, `${i + 1}`) }))
test('Mrs Oduya is never wrong', () => PEOPLE.oduya.says.forEach((l, i) => { if (l.who) assert.equal(l.who, PARCELS[i].meant, `${i + 1}`) }))
test('Mr Vane only lies about what he has a hand in', () => PEOPLE.vane.says.forEach((l, i) => { assert.equal(!!l.lie, [4, 5, 6, 7, 9].includes(i + 1), `${i + 1}`); if (l.who && !l.lie) assert.equal(l.who, PARCELS[i].meant) }))
test('the Bells say who told them, and get it right', () => {
  const called = { carol: 'Carol', len: 'Len', oduya: 'Mrs Oduya', vane: 'Mr Vane', ida: 'Ida', pym: 'Mr Pym', sam: 'Sam' }
  PEOPLE.bells.says.forEach((l, i) => { assert.ok(l.from && l.words.startsWith(called[l.from]), l.words); if (l.who) assert.equal(l.who, PEOPLE[l.from].says[i].who, `${i + 1}`) })
})
test('Sam asks, and Walter Pym couldn’t tell you', () => { for (const l of PEOPLE.sam.says) assert.ok(l.words.includes('?')); for (const l of PEOPLE.pym.says) assert.ok(l.words.includes('ouldn’t tell you')) })
test('each parcel can be worked out: two people point to who it was meant for, or one and the label', () => {
  const plain = { 1: 'carol', 2: 'len', 3: 'ida', 5: 'vane', 6: 'len', 11: 'pym', 12: 'you' } // the label on its own allows nobody else on the row
  for (const p of PARCELS) { const clues = WHO.filter(w => PEOPLE[w].says[p.n - 1].who === p.meant && !PEOPLE[w].says[p.n - 1].lie).length + (plain[p.n] === p.meant); assert.ok(clues >= 2, `${p.n}: ${clues}`) }
})
test('every way through reaches Saturday, a day at a time', () => {
  for (const choices of paths(97)) {
    const s = new Story()
    for (let n = 1; n <= 12; n++) {
      assert.equal(s.parcel.n, n); assert.equal(s.parcel.day, s.day); assert.ok(!s.done)
      for (const w of STREET) if (w !== 'six') assert.ok(s.says(w).words); 
      for (const d of DOORS) if (!s.takes(d) && d !== 'green' && d !== 'keep') { assert.ok(s.refusal(d)); assert.equal(s.leave(d), undefined) }
      assert.ok(s.leave(choices[n]).then)
      if (s.done) s.sleep()
    }
    assert.equal(s.day, SATURDAY); assert.equal(s.parcel, undefined)
    for (const w of STREET) assert.ok(s.last(w))
    assert.deepEqual(new Story(s.choices).choices, choices)
  }
})
test('every remark and every last line can be heard, and each is about something that has happened', () => {
  const news = new Set(), last = new Set()
  for (const choices of paths(5)) for (let day = 2; day <= SATURDAY; day++) {
    const s = new Story(); s.choices = choices; s.day = day
    for (const w of WHO) { const said = s.news(w); if (said) news.add(said) }
    if (day === SATURDAY) for (const w of STREET) last.add(s.last(w))
  }
  for (const n of NEWS) assert.ok(news.has(n.words), n.words)
  for (const [w, lines] of Object.entries(LAST)) for (const l of lines) assert.ok(last.has(l.words) || !l.if.length, `${w}: ${l.words}`)
})
test('nothing is given away early, and what you did today shows tomorrow', () => {
  const s = new Story({ 1: 'carol' })
  assert.equal(s.flags.size, 0); s.leave('len'); assert.equal(s.flags.size, 0); s.sleep(); assert.ok(s.flags.has('1:carol')); assert.ok(s.news('len'))
})
test('a choice, wherever it leads, is something people mention', () => {
  const said = new Set([...NEWS, ...Object.values(LAST).flat()].flatMap(r => r.if.flatMap(c => c.split('|'))))
  for (const p of PARCELS) for (const d of Object.keys(p.doors)) assert.ok(said.has(p.n === 11 && d !== 'pym' ? '11:town' : `${p.n}:${d}`), `${p.n}:${d}`)
  assert.ok(flagsOf({ 9: 'oduya', 5: 'oduya' }).has('harts') && !flagsOf({ 9: 'oduya' }).has('harts'))
})
test('a broken save starts again from the last parcel that makes sense', () => { assert.deepEqual(new Story({ 1: 'carol', 2: 'nobody', 3: 'ida' }).choices, { 1: 'carol' }); assert.equal(new Story({ 4: 'six' }).day, 1) })
