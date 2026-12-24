# No conductor

A misty forest full of fireflies. Each has its own clock and sees only the flashes near it. After a minute or two, the whole forest flashes together.

**[Stand in the forest](https://tringytrongy.github.io/no-conductor/)** · works on a phone, no install · turn the sound on

![A dark misty forest that lights up all at once, goes dark, and lights up again](media/no-conductor.gif)

- **Wait.** The strip under the forest counts flashes. It starts flat and grows teeth.
- **Tap** to flash back at them.
- **Switch on the lamp.** The ones in its glow cannot see each other, so they drift apart.
- **Shorten their sight** and you get patches that never agree.

## The rule

Each firefly's clock fills up in about 1.6 seconds. When it is full, it flashes and starts again. When it sees flashes nearby, its clock jumps forward a little, and more if it was nearly full. No firefly runs at quite the same rate as another, and none of them knows about the forest.

"In step" is a number from 0 to 100%. At 0, flashes are spread evenly over time. At 100, every clock reads the same.

| Check (`npm test`) | Result |
|---|---|
| 1,500 fireflies, sight of 15% of the height, 90 seconds | over 95% in step |
| Ten different starts, 900 fireflies | all over 93% |
| Nobody can see, five minutes | never over 12% |
| Lamp on for 90 seconds | the ones in its light fall below 60% |
| Lamp off for 60 seconds | everyone back over 93% |
| Once in step, how often the whole forest flashes | at most once a second |

## How it is drawn

The forest is painted once in the browser: as dusk shows it, and as it looks with a light on it. Each flash spills onto a small light map on the graphics card, and that map decides how much of the lit painting shows. There are no image files.

## Limits

- The rates, the jump and the sight are my choices, picked so you can watch it happen. After its own flash, each firefly is blind for an eighth of its round. They are not measurements of a real species.
- The fireflies of the Anamalai Tiger Reserve give a few quick bursts, then pause for several seconds. Mine flash once and wait.
- The proof that such groups end up in step is for identical flashers that all see each other. Mine are neither, so it does not cover this. I only ran it and measured.
- At short sight it can take minutes, or not happen.
- Before it settles, two groups can flash a tenth of a second apart. If flashing lights trouble you, be careful with this one. With "less motion" set on your device, it waits for Start and the flashes are dimmer.
- It needs WebGL 2. If your device asks for less motion, nothing moves until you press Start.

## Run it

```sh
node serve.js     # http://localhost:4181
npm test          # Node 20 or later, no dependencies
```

## Where I read about it

- [Roundglass Sustain on the Anamalai fireflies](https://roundglasssustain.com/photo-stories/fireflies-india)
- [Colossal on Sriram Murali's film](https://www.thisiscolossal.com/2022/05/sriram-murali-synchronous-fireflies/)
- [O'Keeffe, Krapivsky and Strogatz on how such groups grow](https://arxiv.org/abs/1501.04115)

Type is Palanquin and Palanquin Dark, under the OFL. Code is MIT. Built with Claude Code.
