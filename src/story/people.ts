import type { Meant, Person, Weekday } from './parcels.ts'

/**
 * Something said about a parcel. The words are what matters. The rest says what they claim, so that the tests can check that nobody
 * steps out of character: Ida is right about when and wrong about who, Carol always has the wrong person, Len is truthful except about
 * Ida, the Bells repeat what they heard and from whom, Mrs Oduya is never wrong, Mr Vane lies when it pays him, Sam only asks, and
 * Walter Pym couldn't tell you.
 */
export interface Line { words: string; who?: Meant | 'somebody else'; when?: Weekday; from?: Person; lie?: true }
export interface Resident {
  name: string
  /** What is on the tag over the door. */
  tag: string
  door: string
  coat: number
  hair: number
  hat?: number
  /** Voice: how high it is, in hertz, and how fast. */
  voice: [number, number]
  says: Line[]
  /** Turning a parcel down: in general, and particular parcels. */
  no: string[]
  noTo?: Record<number, string>
}
const else_ = 'somebody else' as const

export const PEOPLE: Record<Person, Resident> = {
  pym: {
    name: 'Walter Pym', tag: 'Pym', door: 'The old sorting office', coat: 0x4a5a78, hair: 0xe4e0d6, voice: [118, 0.15],
    says: [
      { words: 'Couldn’t tell you. It’s a long time since anybody asked me about that one.' },
      { words: 'Couldn’t tell you. Mind how you carry it, though. It doesn’t like being on its side.' },
      { words: 'Couldn’t tell you. I’d want it to go to the right hands. If I knew which they were.' },
      { words: 'Couldn’t tell you. Number 6, is it? They weighed nothing, you know. Children.' },
      { words: 'Couldn’t tell you. Heavy, isn’t it? Things with two names on generally are.' },
      { words: 'Couldn’t tell you. I’ve wondered about that one more than all the rest.' },
      { words: 'Couldn’t tell you. Is that the Saturday? There was somebody out with a camera, at five o’clock.' },
      { words: 'Couldn’t tell you. They’ll have kept, though. That was always a dry shelf.' },
      { words: 'Couldn’t tell you. I should have, with that one. I ought to have.' },
      { words: 'Couldn’t tell you. He came in and asked me for it every week, for a year. I said that nothing had come.' },
      { words: 'Couldn’t tell you. … No. That isn’t so. I could. It’s mine.', who: 'pym' },
      { words: 'I couldn’t tell you. So I wrote it down.', who: 'you' },
    ],
    no: ['No. It’s been in here long enough.', 'Not here. Please. Anywhere but here.'],
    noTo: { 9: 'I’ve kept that one from the right people quite long enough.', 10: 'I can’t take that. I’ve already had it for thirty-nine years.' },
  },
  ida: {
    name: 'Ida Marsh', tag: 'Ida', door: 'Number 1', coat: 0x4f8f86, hair: 0xd9d4c8, voice: [262, 0.1],
    says: [
      { words: 'That came in on the Monday. I was at the window, doing a hem. It’ll be the schoolteacher’s. She was always one for shoes.', who: 'oduya', when: 'Monday' },
      { words: 'Tuesday, just after the milk. That’ll be young Stephen’s. Always taking things to bits, that boy.', who: 'stephen', when: 'Tuesday' },
      { words: 'Wednesday, in all that rain. It’ll be for Irene Moss, up at the lodge. She had everything sent.', who: else_, when: 'Wednesday' },
      { words: 'Thursday, with the river already over the stile. That’s for the Frosts, at the top end.', who: else_, when: 'Thursday' },
      { words: 'It came on the Wednesday, off the Halford van. That’s what it says, look: *Van*. It’ll be something for the van.', who: else_, when: 'Wednesday' },
      { words: 'Friday. Ten past twelve. It’ll be Mr Vane’s, I expect. I really couldn’t say what’s in it.', who: 'vane', when: 'Friday' },
      { words: 'Saturday, at five, with the water in the lane. It was the last thing over the counter. For the Edwards boys, would that be?', who: else_, when: 'Saturday' },
      { words: 'The Tuesday after bonfire night. That’s the school’s. They used to grow beans in jars.', who: 'oduya', when: 'Tuesday' },
      { words: 'First thing on the Saturday. A man in a very good coat. It’s for the Hunts, out at the mill.', who: else_, when: 'Saturday' },
      { words: 'That was the Friday. It had a crest on it. S. It’ll be for a Sheila, I should think.', who: else_, when: 'Friday' },
      { words: 'Saturday, gone five. The shutters were down, so I never saw who. It’ll be William Price’s, at the forge.', who: else_, when: 'Saturday' },
      { words: 'That’s not from the flood. That’s from *last night*. Thursday. His lamp was lit until three. It’ll be something for the council.', who: else_, when: 'Thursday' },
    ],
    no: ['Not mine, dear. I’d know.', 'No, thank you. I’ve no room for other people’s things.'],
    noTo: { 2: 'It says Fitch. Do I look like a Fitch?', 4: 'There were little ones at number 6. Nobody says so, but there were.', 7: 'I don’t need pictures of it. I was looking out of the window.', 10: 'That’s a Fitch’s. The other one. Not him with the pigeons.' },
  },
  len: {
    name: 'Len Fitch', tag: 'Len', door: 'Number 2', coat: 0x7b6a4e, hair: 0xb9b4aa, hat: 0x5c5346, voice: [104, 0.13],
    says: [
      { words: 'There was a Dance over that bakery in them days, and there’s a Dance in it now. I’d start there.', who: 'carol' },
      { words: 'I sent something off to be mended, that autumn. It had the time of every bird I ever flew in it. I never saw it again.', who: 'len' },
      { words: 'Couldn’t say. I don’t know any Marshes.', who: 'ida', lie: true },
      { words: 'Number 6 was the Harts. Two little ones. My lad fished the boy out of the river, that September.', who: 'harts' },
      { words: 'There was going to be a firm. Two lads who’d been friends since school. Then there was the flood, and then there was only the one.', who: 'vane' },
      { words: 'Biscuits? Nobody’s ever sent me biscuits.' },
      { words: 'There was only one person left running that paper. She did it on the school’s machine, of an evening.', who: 'oduya' },
      { words: 'That green was all allotments. I kept the books for it. Nine plots and a tap. It went under, and nobody ever dug it again.', who: 'len' },
      { words: 'Rob Hart paid that house off the week before the water. He bought us all a drink on it. A month later they’d gone, and it was Vane’s. I never understood that.', who: 'harts' },
      { words: 'S. That’s Stephen. That’s my lad. He came home wet through, and I told him off. That’s what I did. I told him off.', who: 'stephen' },
      { words: 'There’s only the one W. P. He’s had that back room locked since the flood, and never once said he’d lost the key.', who: 'pym' },
      { words: 'He got two children out of number 6 that night, on his back. I’ve always told people that. I don’t know what else there is to tell.' },
    ],
    no: ['That’s not mine, and I’d know.', 'No. Try somebody who’s expecting something.'],
    noTo: { 1: 'She’s at number 5, man. You can smell the bread from here.', 7: 'I don’t want to see that river again. Not even in black and white.', 9: 'If that’s what I think it is, it wants somebody who can read the small print.' },
  },
  bells: {
    name: 'Priya and Joe Bell', tag: 'The Bells', door: 'Number 3', coat: 0xd0a04a, hair: 0x2f2a2c, voice: [225, 0.075],
    says: [
      { words: 'Carol says that Ida was a dancer. Carol says it’s Ida’s, definitely. We’ve only been here since March.', from: 'carol', who: 'ida' },
      { words: 'Len told us he once sent something to a clock mender and never got it back. He’s told us twice. Joe says three times.', from: 'len', who: 'len' },
      { words: 'Mrs Oduya says whoever wrote that wrote it in pencil first. She says you only do that if it matters.', from: 'oduya' },
      { words: 'Mr Vane says that nobody ever lived at number 6. He said it before we’d asked.', from: 'vane' },
      { words: 'Len says there were two of them. He wouldn’t say who. He looked at number 7, and then he looked at number 6.', from: 'len', who: 'vane' },
      { words: 'Ida says it’s Mr Vane’s, and it was Friday, at ten past twelve. We said, what a memory. She said she’d left something on the stove.', from: 'ida', who: 'vane' },
      { words: 'Mr Pym said that he couldn’t tell us. Then he asked if you’d looked inside.', from: 'pym' },
      { words: 'Carol says that Mr Vane used to grow the best sweet peas on the row. We’ve been trying to picture it.', from: 'carol', who: 'vane' },
      { words: 'Mrs Oduya says that an envelope like that means somebody owns something. She says she’ll say no more until she’s checked.', from: 'oduya' },
      { words: 'Sam says that his dad was called Stephen. He said it as if he was trying it out.', from: 'sam', who: 'stephen' },
      { words: 'Len says to ask yourself who’d post himself a key. We did ask ourselves. We didn’t know.', from: 'len', who: 'pym' },
      { words: 'Ida says that his lamp was on until three. We thought we were the only ones up.', from: 'ida' },
    ],
    no: ['We only came in March. It can’t be ours.', 'We’d love it to be. It isn’t, though.'],
    noTo: { 6: 'We’re Bells. That’s an F. Isn’t it? Joe says it’s an F.', 5: 'Two names! That’s nearly us. It isn’t us.' },
  },
  oduya: {
    name: 'Mrs Oduya', tag: 'Mrs Oduya', door: 'The school', coat: 0x8a3f5a, hair: 0x3a3234, voice: [196, 0.11],
    says: [
      { words: 'A shop’s typewriter. *Miss*, you’ll notice. Three people on this row went by that in 1987, and one of them was fourteen.', who: 'carol' },
      { words: 'A repairer’s label. There were two Fitches at number 2 in those days, and only one of them owned anything worth mending.', who: 'len' },
      { words: 'Written in pencil first, and then in ink. I’ve seen that hand on forty years of raffle prizes, all of them pigeons. He won’t tell you so himself.' },
      { words: 'A grandmother’s hand. Daniel and Rosie Hart were in my very first class. They left that December. I still have the register.', who: 'harts' },
      { words: 'Four letters, an ampersand, and four letters. I taught neither of them, but I can count. One of them is still at number 7.', who: 'vane' },
      { words: 'There’s tailor’s chalk in the creases. That hand crosses its sevens, and puts a loop on its twos. I see no cross.', who: 'len' },
      { words: 'The *Echo* had two editors. The first one retired in 1986. The second was twenty-three, and would have printed every one.', who: 'oduya' },
      { words: '*Sec.* is secretary. I have the Allotment Society’s minutes. They stop that very week, and they’re signed with a small drawing of a pigeon.', who: 'len' },
      { words: 'A solicitor’s envelope, to be signed for by a Hart. If it’s what I think, somebody has been looking after a house that was never his.', who: 'harts' },
      { words: 'The county’s crest. He was seventeen. I wrote the letter that put his name forward, and I never knew why nothing came.', who: 'stephen' },
      { words: 'That’s his own hand. A man posts a key to himself when he would like it to be lost.', who: 'pym' },
      { words: 'It’s his hand, and it’s steady until the last word. *Whoever*. That’s you, I’m afraid.', who: 'you' },
    ],
    no: ['No. And I’d be cross if you left it.', 'That isn’t addressed to me, and I think you know that.'],
    noTo: { 3: 'I couldn’t possibly. It’s a private matter between two people who’d both deny it.', 6: 'That is a personal letter. I should be ashamed of us both.', 8: 'The school has a garden, thank you, and a gardener. I’m both.', 10: 'I know who should have had it. He’d have been fifty-six.' },
  },
  carol: {
    name: 'Carol Dance', tag: 'Carol', door: 'The bakery', coat: 0xf0e6d2, hair: 0xb5552f, voice: [247, 0.07],
    says: [
      { words: 'Oh, that’s Ida’s. There was a girl on this row mad for dancing. Up and down the bakery stairs till the flour came through. That was Ida.', who: 'ida' },
      { words: 'That’ll be Walter Pym’s. He was always out on that green with a clock, staring at the sky. All weathers! Walter, that was.', who: 'pym' },
      { words: 'Ah, now, that’s a sad one. There was a man on this row sweet on her. Sent her something for a dress, and never heard a word. Poor Mrs Oduya.', who: 'oduya' },
      { words: 'Oh, bless. Up and down in the puddles outside here, every time it rained, wanting new boots. That’s the Bells’ little one.', who: 'bells' },
      { words: 'Going into business together, they were. Thick as thieves. Then one of them did the other one down. That’s Len and old Walter for you.', who: 'len' },
      { words: 'That’s a love letter, that is. She asked him straight out, and he never answered, and she’s never asked anybody anything since. Him being Walter.', who: 'pym' },
      { words: 'The editor! Up half the night with that machine, purple ink to the elbows. We never had another *Echo* after the flood. That was Ida, that was.', who: 'ida' },
      { words: 'Kept the books for the allotments, he did, and gave you such a look if you were late with your subs. That’s Mr Vane all over.', who: 'vane' },
      { words: 'Paid off every penny, and then somebody said the papers were lost, and out they had to go. It was wicked, what happened to Ida.', who: 'ida' },
      { words: 'Straight in off the bridge, in all his clothes, after a little lad. Never so much as mentioned it again. That’s Walter Pym’s, that is.', who: 'pym' },
      { words: 'Somebody’s got something shut away in that back room, and can’t bring himself to look at it. You can see it on him. Mr Vane, I mean.', who: 'vane' },
      { words: 'Somebody on this row has been carrying something about for forty years, and now he’s owning up. Good for Len.', who: 'len' },
    ],
    no: ['Not me, my love. I’ve told you whose it is.', 'I’d only lose it in the flour.'],
    noTo: { 6: 'I’ve biscuits enough, thank you.', 9: 'I can’t sign for that. I’d get the name wrong.' },
  },
  vane: {
    name: 'Mr Vane', tag: 'Mr Vane', door: 'Number 7', coat: 0x3a3d4a, hair: 0x6e6a70, hat: 0x2c2e38, voice: [131, 0.12],
    says: [
      { words: 'Nothing of mine ever came in a shoebox. Try the shop.', who: 'carol' },
      { words: 'It says Fitch. It’s the only thing it does say. I don’t see what more you want from me.', who: 'len' },
      { words: 'There’s one dressmaker on this row, and those are her initials. I collect her rent.', who: 'ida' },
      { words: 'Number 6? Nobody. There’s never been anybody. I’d throw it away.', lie: true },
      { words: 'I’ve never seen it. I’ve never heard of it. I’ll take it off your hands, if it’s in your way.', lie: true },
      { words: 'Number 7. That’s here. Thank you.', who: 'vane', lie: true },
      { words: 'Old pictures of water. I can tell you now, there’s nothing in there worth looking at.', lie: true },
      { words: 'There are no allotments. There’s a green, and I’m not allowed to build on it. Fitch saw to that.', who: 'len' },
      { words: 'Anything for number 6 comes to me. It always has. There’s a form, somewhere.', who: 'vane', lie: true },
      { words: 'That’s for the boy who pulled the Hart child out. I was on the bridge. I didn’t go in.', who: 'stephen' },
      { words: 'The postmaster. Obviously.', who: 'pym' },
      { words: 'If I were you, I’d put it on the fire. I say that as somebody who’d understand it.' },
    ],
    no: ['No.', 'Do I look as if I’m expecting anything?'],
    noTo: { 4: 'I said throw it away. Not on my step.', 10: 'I’m the last person who should have that.', 7: 'I’ve no use for them. I was there.' },
  },
  sam: {
    name: 'Sam Fitch', tag: 'Sam', door: 'Number 8', coat: 0x4b6fa5, hair: 0x5a3b2a, voice: [175, 0.08],
    says: [
      { words: 'Is that a shoebox? If they’re 39 years old, do they still fit anybody?' },
      { words: 'That’s my name! But I wasn’t born, was I? So which Fitch was it?', who: 'len' },
      { words: 'I. M. That’s Ida, isn’t it? Why does Grandad cross the road when she comes out?', who: 'ida' },
      { words: 'Who lived at number 6? Why does everybody look at the river when I ask?' },
      { words: 'If it says something *and* something, how can it be for one person?' },
      { words: 'There’s no postage on it. So it was from somebody on this street? Why didn’t they just knock?' },
      { words: 'If they’re from that day, who’s in them? Is my dad?' },
      { words: 'Do seeds still work, after that long? Can you be asleep for thirty-nine years?' },
      { words: 'How can Mr Vane own number 6, if he can’t find the papers? Has anybody ever asked him?' },
      { words: 'S. Fitch. That’s me. Isn’t it? Or was that my dad?', who: 'stephen' },
      { words: 'What’s in the back room? Is that where all of these came from?', who: 'pym' },
      { words: 'If he wanted us to know, why didn’t he say? Is it easier to write it down?' },
    ],
    no: ['I can’t sign for that. I’m fifteen. Can I?', 'Why would that be mine?'],
    noTo: { 6: 'That’s an L. I’m an S. Why would you think that was me?', 3: 'What would I do with that?' },
  },
}
