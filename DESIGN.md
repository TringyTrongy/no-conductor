---
name: No conductor
description: A misty forest at dusk, lit by the fireflies that fall into step in it.
colors:
  bark: "#1d1a17"
  mist: "#a9c0c0"
  deep: "#17262a"
  text: "#f4f7f1"
  flash: "#d9ee6a"
  shade: "#0b1719"
typography:
  display:
    fontFamily: "Pdark, sans-serif"
    fontSize: "clamp(2.75rem, 7.4vw, 7rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Pdark, sans-serif"
    fontSize: "clamp(2.25rem, 4.6vw, 4.25rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline-closing:
    fontFamily: "Pdark, sans-serif"
    fontSize: "clamp(2rem, 3.4vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  state:
    fontFamily: "Palan, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Palan, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Palan, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1
rounded:
  pill: "24px"
  round: "50%"
spacing:
  page: "clamp(16px, 4vw, 60px)"
  row: "10px"
  column: "56px"
  section: "clamp(56px, 8vw, 110px)"
components:
  button:
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 18px 3px"
    height: "48px"
  button-run:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.bark}"
    width: "92px"
  button-hover:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bark}"
  button-pressed:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bark}"
  slider-thumb:
    backgroundColor: "{colors.flash}"
    rounded: "{rounded.round}"
    size: "28px"
---

# Design System: No conductor

## Overview

**Creative North Star: "A warm wet evening in the forest"**

One full-height forest where mist still holds the last blue light, with trunks in front of it. It is a mid blue-grey evening, not a black screen. The fireflies are the light source: leaves, bark and mist show their colour where a flash reaches them.

Words sit in the dark canopy, a strip of the last ten seconds sits under the forest, and plain controls sit on bark. The reading below turns to dark text on flat mist.

**Key Characteristics:**
- The forest is painted and lit in code on a canvas. It is the picture and the control surface.
- Three page surfaces: the forest, a bark desk, mist reading pages.
- Yellow-green means a flash.
- Plain first-person words, with the state always given in words.

## Colors

Blue-grey mist and brown-black bark, with one bright flash colour.

### Primary
- **Flash** (`flash`): the strip's bars, the slider thumb, focus outlines inside the stage, and selected text on `deep`.

### Neutral
- **Mist** (`mist`): the reading background, button borders, the slider track and the run button's fill.
- **Deep** (`deep`): reading text, the forest's fallback background, link hover fill and the browser theme colour.
- **Bark** (`bark`): the control desk, and text on light buttons.
- **Text** (`text`): words and button labels on the stage, and the hover and pressed fill.
- **Shade** (`shade`): the soft dark patch and text shadow behind words on the forest.

### Scene colours
These live in the canvas code, not in CSS variables.
- **Dusk sky**, top to bottom: `#1b3340`, `#36586a`, `#6d8f98`, `#8aa5a5`, `#46625f`, `#12211f`.
- **Leaves**: hue 66 to 104 where lit. Unlit, they blend from mist `rgb(109,143,152)` towards `rgb(10,20,22)` as they come nearer.
- **Sparks**: yellow-green that whitens at the brightest point of a flash.
- **Lamp**: a warm white that shows the leaves under it and dims the rest of the scene by 12%.

### Named Rules
**The Earned Green Rule.** Green appears in the forest only where a flash lights it. Under the lamp, light is white.

## Typography

**Display Font:** Palanquin Dark 700, declared as `Pdark` (with sans-serif)
**Body Font:** Palanquin 400 and 600, declared as `Palan` (with sans-serif)

**Character:** one family in two cuts, heavy and tight for names, open and plain for reading. The files are self-hosted woff2 with `font-display: swap`.

### Hierarchy
- **Display**: the page name, on one line, over the forest.
- **Headline**: section headings below the stage, balanced. The last section uses the smaller `headline-closing`.
- **State**: the live sentence under the lead.
- **Body**: the lead and the reading columns. Bold run-ins open each thing to try.
- **Label**: buttons. The slider's label uses body type.

Below 860px wide, the lead drops to 1rem with line height 1.45 and the state to 1.25rem.

## Layout

The stage is one small-viewport height (`100svh`, at least 560px), stacked as a forest that takes the spare height and a desk under it. Words sit at the top left of the forest, at most 34rem wide plus the `page` gutter. The desk holds a 74px strip and a wrapping row of controls.

The reading sections use two equal columns, 22px by 56px apart, at most 1120px wide. Each section has `section` padding, and following sections drop the top padding.

- **860px and narrower:** one reading column, a 54px strip, 8px control gaps, buttons stretched to share the row and the slider on its own line.
- **Landscape, 540px tall or less:** no minimum stage height, smaller type, a 30px strip, 44px controls in a single row.
- **The forest itself:** plant count and starting sight distance follow the canvas's aspect ratio, and it is replanted on resize with the clocks carried over.

## Elevation & Depth

No box shadows. The page is flat, with depth inside the picture: four layers of trees and ferns, mist washes between the back three, and nearer fireflies drawn larger and brighter. Light from each flash spills onto the leaves and mist around it.

Words over the forest get a soft radial patch of `shade` (86% fading to clear) and a text shadow (`0 0 14px` and `0 1px 3px`).

## Shapes

Controls are round: pill buttons (`pill`) with a 2px mist border, and a circular slider thumb on a 4px straight track. The forest and the page sections are square and full-bleed, with no cards. In the scene, leaves are flattened ellipses and trunks are tapered curves. Strip bars are thin upright rectangles rising from the bottom.

## Components

### Buttons
Plain pills on bark. Run is filled mist and reads Pause, Start or Go on. The others are outlined with a transparent fill. Hover (only on devices that hover) and `aria-pressed="true"` both fill with `text` and switch to bark lettering.

### Focus
A 3px solid outline offset 3px: current colour in the reading, flash on the stage, inset 4px on the forest canvas.

### Slider
"How far each one sees": mist track, flash thumb, 48px hit height, with a spoken value text.

### Links
Inherit the text colour, underlined 2px thick at 4px offset. Hover fills `deep` with `text`.

### Forest canvas
Signature. Tap to flash back, or to move the lamp when it is on. By keyboard, Enter or Space flashes back and the arrow keys move the lamp. Vertical touch scrolling stays with the page. With reduced motion, the page does not start by itself and flash glow is drawn at 40%. Without WebGL 2, the lead is replaced with a sentence saying so and the strip still counts.

### Strip
The last ten seconds of flashes in `flash`, on bark, with a text alternative.

## Do's and Don'ts

### Do:
- **Do** let flashes be what lights the forest, and keep the dusk a mid blue-grey.
- **Do** put a `shade` patch or shadow behind any words over the scene.
- **Do** say the state in words, and announce changes politely.
- **Do** keep motion pausable, flashes slower than one a second, and every action possible by keyboard.
- **Do** keep controls at least 44px tall.

### Don't:
- **Don't** turn the scene black.
- **Don't** use flash yellow-green on mist backgrounds or as decoration in the reading.
- **Don't** show an "in step" figure that is not measured from the clocks on the page.
- **Don't** suggest the made-up rates, sight or forest are how real fireflies work.
