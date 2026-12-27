![Tiny Tarmac: Return to Sender. A red truck piled with old parcels outside a row of cottages at dusk, and a neighbour waiting at the gate.](public/assets/img/og-image.jpg)

# Tiny Tarmac: Return to Sender

> **Not known at this address.**

[![Play Tiny Tarmac: Return to Sender](play-the-game.svg)](https://tiny-tarmac-return-to-sender.games.trovster.com)
<br>
[Find out more](https://games.trovster.com/tiny-tarmac-return-to-sender/)

A dozen parcels nobody could deliver, in one small town. Rub what is left of the label, listen to what the neighbours think, and choose a door. Where you leave each one changes the town, and there is no taking it back.

One of the Tiny Tarmac **Arcade** games: different games from the main series, set in the same small world as [Tiny Tarmac](https://github.com/trovster/tiny-tarmac).

## How to play

They're mending the floor in the old sorting office, and behind a door that had swollen shut there are parcels, thirty-nine years late. You're the new driver. You have five days and one street.

- **Read what's left.** Rub the mud off the label, turn the parcel over for the postmark, and shake it. Some letters won't come back.
- **Ask around.** Everybody on Church Row has something to say about every parcel. Not all of them are right, and each is wrong in their own way.
- **Choose a door.** There's always more than one that would take it. Once it's left, it's left.
- **See what it did.** The town is a little different the next morning.
- **The notebook** keeps every label and everything you've been told, by parcel or by person. It draws no conclusions.

There's no clock, no score and no wrong answer. It takes about an hour, is saved as you go, and is worth a second time round.

| | Keyboard | Touch |
| --- | --- | --- |
| Look along the street | ← → or A D | Drag |
| Go to a door | Tab, then Enter | Tap the house or its name |
| Turn the parcel | Arrow keys | Drag beside the label |
| Rub the label | Hold Space | Rub it, or hold the button |
| Notebook / pause / mute | N / P or Escape / M | Buttons |

It runs offline once it has loaded, and can be added to a phone's home screen.

## Development

```bash
npm install
npm run dev          # http://localhost:5173/
npm test             # the story: every path, clue and habit, and the brand files
npm run build
npm run artwork      # icons, logo, artwork, social card and launch images: see docs/artwork.md
```

`?day=3` starts on Wednesday, with the parcels before it already left with somebody. Playing on from there replaces the saved game.

**The story is in `src/story/`, so reading it gives everything away.** `parcels.ts` has the labels and what each door does, `people.ts` what everybody says, `after.ts` what they say once you've chosen, and `Story.ts` the rules, which draw nothing. `src/town/` draws the street and every change to it. Three.js, TypeScript and Vite; every model and sound is made in code.
