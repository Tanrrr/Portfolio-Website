---
version: 1
slug: "src-app-jsx"
primary_target: "src/App.jsx"
related_targets: []
---

# Portfolio home (single page)

Scope: the whole site, one scrolling page. Visitor mode: Experience, with a recruiter's 30-second skim as the hard constraint.

Audience/job: a recruiter confirms role, flagship proof (IceIQ), and the Amazon internship, then opens the resume or contact. Devs explore and play with the sky.
Constraints: no photo of Tanner. Real numbers only (PRODUCT.md). CRA + Tailwind stays.

## Direction contract

THESIS: The user's halftone screenshot, made live. The page is one GPU dither sky that you move through; type floats thin and huge over living pixels. It refuses the dev-portfolio default of a hero, a card grid and glass panels.

OWN-WORLD: A 4x4 Bayer-dithered dusk (teal-blue #4d8099 → indigo #3a4399 → signal pink #e0244a → navy #141733), visibly chunky pixels, sparse white star pixels. Bone #f2efe6 type. Bricolage Grotesque from a hairline 200 up to 800; JetBrains Mono only for coordinates and figures. No cards, no glass, no rounded pills. Rules are 1px bone at low alpha. Pink is the only accent, used for the live element.

STORY: In the first viewport the visitor learns who Tanner is and what he builds, and sees IceIQ's real numbers. Scrolling, the sky darkens and dithers out as the camera sinks. Next the visitor reads IceIQ as a full-width spread, three more projects as an index, Amazon, and the stack, then reaches the contact.

FIRST VIEWPORT: A full-bleed shader. TANNER sits small at top-left and nav at top-right in thin grotesk. BRONSON spans the full width at about 21vw. Under it, the one-line pitch at 30px with Resume and Contact actions. Bottom-left: Edmonton coordinates. Bottom-right: NOW SHOWING IceIQ · 100+ users · $0/mo, as a link. The cursor warps the dither field locally.

FORM: webgl-shader-portal, a challenger from the bolder re-roll that won on both axes; seed key dc7af01d. Signature interaction: cursor displacement of the dither field plus a scroll-driven descent (sky to night). Motion grammar: a slow drift; reduced-motion renders one static frame.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
