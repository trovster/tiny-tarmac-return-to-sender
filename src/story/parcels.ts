/** Everybody with a door you can knock on. */
export type Person = 'pym' | 'ida' | 'len' | 'bells' | 'oduya' | 'carol' | 'vane' | 'sam'
/** Where a parcel can be left. `six` is the empty house; `green` and `keep` are only for the last one. */
export type Door = Person | 'six' | 'green' | 'keep'
/** Who a parcel was meant for. Not all of them have a door any more. */
export type Meant = Person | 'harts' | 'stephen' | 'you'
export type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'

export interface Parcel {
  n: number
  /** 1 is Monday. */
  day: number
  /**
   * What is left of the label. `·` is a letter that has gone for good, and there is nothing under it here either. {Letters in
   * brackets} come up when the label is rubbed. `%` is a figure that could be a 2 or a 7.
   */
  label: string[]
  /** The rubber stamp from when it was handed in, which rubs up too. */
  stamp: { weekday: Weekday; text: string }
  /** What it sounds like when you shake it. */
  shake: string
  sound: 'light' | 'heavy' | 'soft' | 'ring' | 'hiss' | 'paper' | 'clink'
  /** Width, height and depth, and the colour of the paper. */
  size: [number, number, number]
  colour: number
  string?: boolean
  meant: Meant
  /** Who takes it: what they say, and what you see. */
  doors: Partial<Record<Door, { words?: string; then: string }>>
}
const BROWN = 0xb98a57, PALE = 0xcfae80, GREY = 0xa79d8c
const queue = 'The key to the back room. By six o’clock there is a queue.'

export const PARCELS: Parcel[] = [
  {
    n: 1, day: 1, label: ['Mi{ss} C. D···e', '{5} Ch···· Row', 'Little Dithering'], stamp: { weekday: 'Monday', text: '{MON} 9 NOV 87' }, meant: 'carol',
    shake: 'Two light things, knocking together. Tissue paper.', sound: 'light', size: [2.5, 0.95, 1.5], colour: PALE,
    doors: {
      carol: { words: 'Oh. I’d stopped looking out for these.', then: 'A pair of dance shoes, size 5. She shuts the shop ten minutes early.' },
      ida: { words: 'Mine? Well. If you say so.', then: 'A pair of dance shoes, size 5. They were never going to fit her. She looks across at number 3.' },
    },
  },
  {
    n: 2, day: 1, label: ['·. F{it}ch', 'Ch···· {Row}', 'Halford Clock Repairs'], stamp: { weekday: 'Tuesday', text: '{TUE} 10 NOV 87' }, meant: 'len',
    shake: 'One heavy thing. It ticks twice, then thinks better of it.', sound: 'heavy', size: [1.7, 1.5, 1.5], colour: BROWN, string: true,
    doors: {
      len: { words: 'Well, I’ll go to the foot of our stairs. It’s still got Bluebell’s time in it.', then: 'A pigeon-racing clock. He winds it there and then, on the step.' },
      sam: { words: 'What does it do? Never mind. I know who to ask.', then: 'A pigeon-racing clock. He is looking at the roof before you’ve gone.' },
    },
  },
  {
    n: 3, day: 2, label: ['{I.} M···h', 'No. ·', '{by hand}'], stamp: { weekday: 'Wednesday', text: '{WED} 11 NOV 87' }, meant: 'ida',
    shake: 'Nothing. It slides, like water in a bag.', sound: 'soft', size: [2.2, 0.6, 1.6], colour: 0x9fa6b8, string: true,
    doors: {
      ida: { words: 'It’s the blue. He remembered the blue.', then: 'Dress silk, and a card: *for the dress. L.* She doesn’t ask you in. She doesn’t shut the door, either.' },
      len: { words: 'Where did you get that? No. Don’t say.', then: 'Dress silk, and a card in his own writing: *for the dress.* He folds it up very small.' },
    },
  },
  {
    n: 4, day: 2, label: ['···t', '{No.} 6', '{love from Gran}'], stamp: { weekday: 'Thursday', text: '{THU} 12 NOV 87' }, meant: 'harts',
    shake: 'Two hollow things. Something small is rolling about in one of them.', sound: 'light', size: [1.7, 1.3, 1.5], colour: BROWN,
    doors: {
      six: { then: 'Nobody answers. You leave it on the step, and the wind has the lid off. Red wellingtons, very small.' },
      oduya: { words: 'Rosie’s. She asked about these every day for a week.', then: 'Red wellingtons, very small. She writes something down, and goes to look for a stamp.' },
      bells: { words: 'They’re *tiny*. We’ll need those by spring.', then: 'Red wellingtons, very small. Joe puts them by the door, next to the big ones.' },
    },
  },
  {
    n: 5, day: 2, label: ['V··· {&} ····', 'Ch···· {Row}', '{J. Pell, Engraver}'], stamp: { weekday: 'Wednesday', text: '{WED} 11 NOV 87' }, meant: 'vane',
    shake: 'One flat thing. It rings.', sound: 'ring', size: [2.4, 0.5, 1.5], colour: GREY, string: true,
    doors: {
      vane: { words: 'That will be all, thank you.', then: 'You hear paper tearing, behind the door. Then nothing at all.' },
      oduya: { words: 'VANE & HART. Well, well. That ought to be where people can read it.', then: 'A brass plate, with two names on it. She goes to find a screwdriver.' },
    },
  },
  {
    n: 6, day: 3, label: ['{L.} F····', 'No. {%}', '{by hand}'], stamp: { weekday: 'Friday', text: '{FRI} 13 NOV 87' }, meant: 'len',
    shake: 'Something slides, and crumbs. Old crumbs.', sound: 'light', size: [1.7, 0.75, 1.7], colour: PALE, string: true,
    doors: {
      len: { words: 'That’s her loop. On the two.', then: 'A letter, in a biscuit tin. He reads it standing up. Then he reads it again.' },
      ida: { words: 'Thank you. That was posted in error.', then: 'A biscuit tin, with a letter in it. She holds it against her apron. There is a fire lit, behind her.' },
      vane: { words: 'Very good.', then: 'He has the lid off before you’ve reached the gate. It’s a letter. He starts to read.' },
    },
  },
  {
    n: 7, day: 3, label: ['The Ed····', '{Dithering} E···', '{URGENT}'], stamp: { weekday: 'Saturday', text: '{SAT} 14 NOV 87' }, meant: 'oduya',
    shake: 'Stiff card. A lot of it, all one size.', sound: 'paper', size: [2, 0.55, 1.6], colour: 0xc9b26e,
    doors: {
      oduya: { words: 'Thirty-six, and every one of them sharp. I shall need some boards.', then: 'Photographs of the day the river came up. She is already sorting them, by the light.' },
      pym: { words: 'I’ll see that they’re kept dry.', then: 'Photographs of the day the river came up. He goes through them quickly, and stops at one.' },
      carol: { words: 'Ooh, I’ll have those in the window. I know everybody in them.', then: 'Photographs of the day the river came up. She has started on the captions.' },
    },
  },
  {
    n: 8, day: 3, label: ['The {Sec.}', 'Allot·····', '{next year’s order}'], stamp: { weekday: 'Tuesday', text: '{TUE} 10 NOV 87' }, meant: 'len',
    shake: 'A hiss, like rain a long way off.', sound: 'hiss', size: [1.8, 0.8, 1.3], colour: 0xa9b07c, string: true,
    doors: {
      bells: { words: 'We’ve got a garden! We’ve got no idea! Come on!', then: 'Seeds, a dozen sorts. Joe is outside already, with a spoon.' },
      ida: { words: 'Love-in-a-mist. I had plot four, you know.', then: 'Seeds, a dozen sorts. She looks over at the green for quite some time.' },
      len: { words: 'That’s next year’s order. Thirty-nine years late, and still the right week for it.', then: 'Seeds, a dozen sorts. He goes to see whether he still has a spade.' },
    },
  },
  {
    n: 9, day: 4, label: ['H··t', '{c/o} ·····', '{To be signed for}'], stamp: { weekday: 'Saturday', text: '{SAT} 14 NOV 87' }, meant: 'harts',
    shake: 'Thick paper, folded. A seal, or a coin.', sound: 'paper', size: [2.2, 0.5, 1.4], colour: 0xd8cba8, string: true,
    doors: {
      vane: { words: 'At last.', then: 'The deeds to number 6. He signs your sheet without reading it.' },
      oduya: { words: 'The deeds to number 6. In the name of Hart, and paid in full.', then: 'She locks the school, which she never does, and catches the Halford bus.' },
      bells: { words: 'This is a *house*. We can’t keep a house. But we know what we’d do with one.', then: 'The deeds to number 6. Their light is on very late.' },
    },
  },
  {
    n: 10, day: 4, label: ['S. F{it}ch', 'Ch···· Row', '{By hand. The County}'], stamp: { weekday: 'Friday', text: '{FRI} 13 NOV 87' }, meant: 'stephen',
    shake: 'One small, heavy thing, in a box made for it.', sound: 'clink', size: [1.1, 0.7, 1.1], colour: 0x8fa3b0,
    doors: {
      sam: { words: 'It says *for saving a life*. Whose?', then: 'A medal, on a blue ribbon. He puts it on, and takes it off, and puts it on.' },
      len: { words: 'Give it here. No. No, fetch the lad. He should hear it from me.', then: 'A medal, on a blue ribbon. He won’t open the box until Sam is there.' },
    },
  },
  {
    n: 11, day: 4, label: ['W. {P.}'], stamp: { weekday: 'Saturday', text: '{SAT} 14 NOV 87' }, meant: 'pym',
    shake: 'One clink. A key, or a very small spoon.', sound: 'clink', size: [1, 0.45, 0.8], colour: BROWN, string: true,
    doors: {
      pym: { words: 'You could have given that to anybody.', then: 'The key to the back room. He doesn’t put it in his pocket.' },
      ida: { words: 'I’ve watched that door for thirty-nine years. Let’s have a look.', then: queue },
      len: { words: 'Right. I’ll get my coat.', then: queue },
      bells: { words: 'It feels a bit rude. Come *on*, then.', then: queue },
      oduya: { words: 'I shall want witnesses.', then: queue },
      carol: { words: 'The back room! I’ll bring buns.', then: queue },
      vane: { words: 'I shall see that this is handled properly.', then: queue },
      sam: { words: 'Can I go in first?', then: queue },
    },
  },
  {
    n: 12, day: 5, label: ['{Whoever}', 'finds {these}'], stamp: { weekday: 'Thursday', text: '{THU} 12 NOV {26}' }, meant: 'you',
    shake: 'Paper. A good deal of paper.', sound: 'paper', size: [1.7, 0.5, 2.1], colour: 0xe2d6b8, string: true,
    doors: {
      pym: { words: 'Sit down, then. It isn’t long.', then: 'He reads it to you. That night he shut the last of the post in the back room, and went to get the Hart children out of number 6. When he got the door open again, twelve parcels were dry. He had read enough of the labels to know that some would mend things, and some would break them. He couldn’t choose, so he said that they were lost. Every year made it harder to say anything else.' },
      green: { then: 'You pin it up by the bench, all four pages. That night he shut the last of the post in the back room, and went to get the Hart children out of number 6. The parcels stayed dry. He couldn’t choose who should have them, so he said that they were lost. By dusk people are reading it by torchlight, and nobody says anything for a while.' },
      keep: { then: 'You read it with the engine off. That night he shut the last of the post in the back room, and went to get the Hart children out of number 6. The parcels stayed dry. He couldn’t choose who should have them, so he said that they were lost. You put it in the glovebox. Nobody will ever know but you.' },
    },
  },
]
