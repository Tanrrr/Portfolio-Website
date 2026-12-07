---
name: Tanner Bronson
description: A single scrolling page under a live, Bayer-dithered dusk sky; thin and huge bone type floats over living pixels.
colors:
  signal: "#ff4f72"
  bone: "#f2efe6"
  dim: "#b9b8cf"
  night: "#090a13"
  navy: "#141733"
  indigo: "#3a4399"
  sky-teal: "#4d8099"
  sky-pink: "#e0244a"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "min(calc((100vw - 5rem) / 4.25), calc((1600px - 5rem) / 4.25))"
    fontWeight: 800
    lineHeight: 0.8
    letterSpacing: "-0.045em"
    fontVariation: "'opsz' 96"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "96px"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.04em"
  statement:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  pitch:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 200
    lineHeight: 1.25
  body:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.65
  nav:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 300
  label:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  figure:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    fontFeature: "'tnum' 1"
rounded:
  none: "0px"
spacing:
  gutter: "20px"
  gutter-md: "40px"
  section: "112px"
  section-md: "128px"
  container: "1600px"
components:
  button-solid:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.night}"
    rounded: "{rounded.none}"
    padding: "14px 24px"
  button-solid-hover:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.night}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.none}"
    padding: "14px 24px"
  button-ghost-hover:
    backgroundColor: "transparent"
    textColor: "{colors.signal}"
  field:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.none}"
    padding: "12px 0"
  link-line:
    textColor: "{colors.bone}"
  link-line-hover:
    textColor: "{colors.signal}"
  nav-link:
    textColor: "{colors.bone}"
    typography: "{typography.nav}"
---

# Design System: Tanner Bronson

## Overview

**Creative North Star: "The Dithered Dusk"**

The page is one sky you move through. A full-screen WebGL fragment shader paints a dusk (teal into indigo, a pink bloom, navy at the top) and quantizes it through a 4x4 Bayer matrix at quarter resolution, upscaled nearest-neighbour so the cells stay visibly chunky. Everything else is type floating directly on those pixels: bone grotesque that runs from a hairline 200 up to an 800 that spans the frame edge to edge. There are no containers between the reader and the sky.

The sky is also the page's narrative. Scrolling sinks the camera: past the hero the field drains toward night, gains quantization levels so the dither turns quiet, and keeps only a faint indigo and pink shimmer behind reading text. Approaching the contact section it rises back, stopping a third short so the form stays legible. Motion is a slow drift at 30fps; reduced motion renders one static frame that still tracks scroll.

Density is low and editorial: big headlines, generous section rhythm, 1px bone rules instead of boxes, and one pink signal for whatever is live.

**Key Characteristics:**
- A live 4x4 Bayer-dithered dusk shader is the only background; a CSS gradient stands in when WebGL is unavailable.
- Bone type set directly on the sky; no cards, glass panels, pills or boxed surfaces.
- Extreme weight contrast inside one family: 200 for spoken lines, 800 for names.
- Pink signal is the single accent, reserved for live and interactive states.
- Square corners everywhere; structure comes from 1px low-alpha bone rules.

## Colors

A cold indigo-to-night field with warm bone type and a single hot pink voice.

### Primary
- **Signal Pink** (`signal`): the live element. Hover state for every link, button and nav item; the focus ring; text selection; the caret; the "now showing" project name; the featured project's tagline; form error text; the scrollbar thumb on hover.

### Neutral
- **Bone** (`bone`): all type and the solid button fill. Secondary text uses bone at reduced alpha (85% for body prose, 75% for supporting lines); rules use bone at 16%, link underlines at 35%, field underlines at 55%.
- **Dim Lavender** (`dim`): metadata: stack lists, skill category terms, coordinates, dates, footer lines.
- **Night** (`night`): the page floor, the solid nav backing once text scrolls under it, the scrollbar track, and the text color on bone and pink fills.
- **Navy** (`navy`): the sky's zenith and the browser theme color.
- **Indigo** (`indigo`): the sky's mid band and the scrollbar thumb.

### Sky-only
- **Sky Teal** (`sky-teal`) and **Sky Pink** (`sky-pink`): exist only inside the shader (and its CSS fallback gradient) as the dusk's horizon and bloom. They are sky material, never UI color.

### Named Rules
**The One Signal Rule.** Signal Pink is the only accent. Nothing interactive or live is colored any other hue; nothing static is colored pink except the featured tagline and the "now showing" name.

**The Sky Is Material Rule.** Sky Teal and Sky Pink belong to the dithered field. They are never borrowed for text, fills or borders; the UI speaks in bone, dim, night and signal.

## Typography

**Display Font:** Bricolage Grotesque (with system-ui, sans-serif), variable weight 200 to 800, optical size 12 to 96
**Mono Font:** JetBrains Mono (with ui-monospace, monospace), 400 and 500

**Character:** One expressive grotesque carries everything, so hierarchy is made by weight and scale, not by font switching. The mono is a measuring instrument, not a voice.

### Hierarchy
- **Display** (800, frame-filling width, 0.8 line height, -0.045em, uppercase, optical size 96): the surname in the hero only, sized so the word spans the padded frame up to the 1600px container.
- **Headline** (800, 96px; 64px below md; 0.9 line height, -0.04em): section names (the flagship project, the employer, the contact close).
- **Statement** (700, 56px; 40px below md; 1.05, -0.03em): sentence-length section headlines and index project names (52px/40px, line height 1). The metric statement uses the same scale at weight 200 with the figures at 700.
- **Title** (600, 34px; 28px below md; tight tracking): sub-section heads within a section.
- **Pitch** (200, 30px; 24px below md; 1.25): the hero pitch. Taglines and role lines use the same weight at 26px/22px.
- **Body** (400, 19px or 17px, 1.6 to 1.65): prose, capped at 62ch. Index row taglines step up to weight 500.
- **Nav** (300, 16px; the wordmark 17px): navigation, the wordmark, and quiet secondary lines such as the contact lead and the footer.
- **Label** (500, 15px): form field labels; skill category terms sit at 400, 16px in dim.
- **Figure** (JetBrains Mono 400, 13 to 14px, tabular figures): coordinates, dates and metric values.

### Named Rules
**The Instrument Rule.** Mono only for figures, coordinates and dates. Never for headings, labels, navigation or prose.

**The Hairline Voice Rule.** Weight 200 for the pitch, taglines and role lines; 300 for the nav and wordmark. Names and headlines go heavy (700 to 800); the voice in between stays thin.

## Layout

One centered column capped at 1600px, with 20px side gutters (40px from md up). Sections breathe at 112px vertical padding (128px from md). Content sits on a 12-column grid from md (lg for the flagship spread): the flagship splits 7/5, the experience and about sections 5/7 and 7/5, contact 6/6, and index rows 4/6/2. Below md everything stacks in a single column. The hero fills the small viewport height and anchors its content to the bottom edge, with the coordinates as the last line. Section anchors offset 80px for the fixed nav.

## Elevation & Depth

There are no shadows. Depth comes from the sky itself: the shader sits behind everything on a fixed layer, type floats on it, and the scroll-driven descent darkens and quiets the field wherever text needs to be read. The only layering in the UI is the fixed nav, which floats transparent over the hero and takes a solid night backing with a 1px bone hairline once the page scrolls past 60% of the viewport.

### Named Rules
**The Lens Stays in the Sky Rule.** The cursor lens (cells shear sideways and lift toward bone under a mouse pointer) fades out as the sky sinks, so it never sits behind reading text. It appears only for a real mouse; touch and keyboard users never get a resting bloom.

**The Stars in Open Sky Rule.** Sparse twinkling white star pixels live only in the upper open sky and vanish as the camera sinks. They would read as stray punctuation inside text.

## Shapes

Square corners throughout (0px): buttons, fields, focus rings. The only recurring geometry is the 4x4 Bayer cell and the 1px line. Rules divide list items and sections; fields are a single bottom stroke; links carry a 1px underline at 6px offset.

## Components

### Buttons
Square, outlined, confident.
- **Shape:** square corners (0px), 1px bone border.
- **Solid:** bone fill, night text, 600 weight at 17px, 14px by 24px padding, icon gap 10px.
- **Ghost:** transparent fill, bone text and border.
- **Hover / Focus:** solid turns signal fill and border with night text; ghost turns signal border and text; 200ms with the expo-out curve. Focus is a 2px signal outline at 4px offset.
- **Disabled:** 60% opacity with a wait cursor while sending.

### Inputs / Fields
- **Style:** transparent, a single 1px bone underline at 55% alpha, 18px bone text, 12px vertical padding, no radius. Label sits above at 15px/500.
- **Focus:** the underline turns signal; the caret is signal.
- **Error:** the status line beneath the form turns signal.

### Links
- **Underlined link:** bone text with a 1px underline at 35% alpha, 6px offset; hover turns text and underline signal.
- **Row link:** whole index rows are one link; on hover the project name and source label turn signal and the arrow icon nudges up and right (300ms).

### Navigation
Fixed top bar, wordmark left at 17px/300, links right at 16px/300 in bone at 85%, with the resume download at 500. All hover to signal. Below sm only Contact and Resume remain. Transparent over the hero; solid night with a bone hairline after the hero.

### Dither Sky (signature)
A fixed full-viewport canvas rendering a dusk fragment shader at quarter resolution with pixelated upscaling, quantized through a 4x4 Bayer matrix (4 levels in open sky, up to 14 behind text). Value noise drifts slowly; scroll position sinks it toward night and rises back at the close; the cursor lens warps the field locally for mouse pointers. Runs at 30fps, pauses when the tab is hidden, and renders a single static frame under reduced motion.

### Index Rows
Projects after the flagship are an index, not cards: each row is separated by a bone rule, name at statement scale, tagline and outcome in the middle, stack in dim, and a source link at the far right.

## Do's and Don'ts

### Do:
- **Do** set type directly on the sky and divide content with 1px bone rules at low alpha.
- **Do** keep Signal Pink for live and interactive states; it is the only accent.
- **Do** use weight 200 for the pitch, taglines and role lines, and 300 for the nav and wordmark.
- **Do** set figures, coordinates and dates in JetBrains Mono with tabular figures.
- **Do** keep reading text where the sky has sunk; the lens and stars stay in open sky.
- **Do** keep every corner square.

### Don't:
- **Don't** add eyebrow labels above headings or number the sections.
- **Don't** wrap content in cards, glass panels or rounded pills.
- **Don't** introduce a second accent color, or use the sky's teal and pink as UI color.
- **Don't** use mono for anything but figures, coordinates and dates.
- **Don't** let stars or the cursor lens appear behind reading text.
- **Don't** add drop shadows; depth belongs to the sky.
