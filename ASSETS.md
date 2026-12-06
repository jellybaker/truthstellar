# ASSETS.md

Single source of truth for every asset. Paths are relative to /public/assets/.
Rules:
- Use only files marked READY. Never invent, generate or substitute art.
- Dimensions are filled in by the agent from the real files during the
  "Before writing any code" step. Do not guess them.
- If a file is MISSING or DECISION, report it. Do not work around it silently.
- Do not rename or move any file without asking.

## Backgrounds
| File | World | Purpose | Milestone | Status |
|---|---|---|---|---|
| bg/galaxy-light.webp | light | Full galaxy backdrop (pastel blue/pink/purple). Single flattened image: use for gentle scale or drift, not true multi-layer parallax. | M2 | READY |
| bg/galaxy-dark.webp | none | NOT USED. The dark world is plain black and white. | none | DECISION: unused unless the owner says otherwise |

## Characters
| File | World | Purpose | Milestone | Status |
|---|---|---|---|---|
| characters/light/stella-light.webp | light | Paper cutout, stands with Milena and Andrej | M2 | READY |
| characters/light/milena-light.webp | light | Paper cutout | M2 | READY |
| characters/light/andrej-light.webp | light | Paper cutout | M2 | READY |
| characters/dark/stella-dark.webp | dark | Replaces stella-light after the trigger | M4 | READY |
| characters/dark/milena-dark.webp | dark | Replaces milena-light after the trigger | M4 | READY |

Andrej has NO dark version, on purpose. In the dark world Andrej is not
shown at all (he is the author of the letter, not a figure in the scene).
Do not create one, reuse the light version, or tint it.

## Props
| File | World | Purpose | Milestone | Status |
|---|---|---|---|---|
| props/balloon.webp | light | The red balloon. Bobs above the characters. The trigger. | M2, M4 | READY |
| props/missile.webp | dark | Hand-drawn missile. Balloon morphs into it, stays fixed. | M4 | DECISION: currently named fighter_jet.webp. Owner to confirm it is the missile and rename |

## FX (clouds)
| File | World | Purpose | Milestone | Status |
|---|---|---|---|---|
| fx/cloud-foreground.webp | light | Large foreground cloud, passes in front of characters | M2 | READY |
| fx/clouds-trio.webp | light | Group of three clouds, mid-depth drift | M2 | READY |
| fx/cloud-01.webp ... cloud-03.webp | light | Single drifting clouds | M2 | DECISION: owner to choose between cloud1-3 and cloudbutbetter-1-3, rename keepers, move the rest to /source |

Fog has NO image files. It is generated in code (CSS gradients plus a small
canvas effect). See SPEC.md, "Fog".

## Comics
| File | World | Purpose | Milestone | Status |
|---|---|---|---|---|
| comics/comic-01.webp ... comic-10.webp | light | Comics showcase, in numeric order | M3 | READY (10 pages) |

Alt text and titles live in src/content/comics.json. If it is missing or
empty, ask the owner. Do not write alt text from guesses about the story.

## Brand
| File | World | Purpose | Milestone | Status |
|---|---|---|---|---|
| brand/truthstellar-word.webp | light | Title wordmark | M2 | READY. Owner to confirm placement (hero? nav?) |

## Narrative (dark world)
| File | World | Purpose | Milestone | Status |
|---|---|---|---|---|
| narrative/letter.txt | dark | Verbatim letter, Andrej to Milena. Typed on screen exactly as written. | M5 | MISSING, owner will provide |
| narrative/son-drawing.webp | dark | The son's hand-drawn picture. Clicking it opens the Arcweave link. | M5 | MISSING, owner will provide |
| narrative/paper-a4.webp | dark | A4 paper texture | M5 | NOT PLANNED. Build the paper in CSS (white, soft shadow) unless the owner supplies one |

## Fonts
| File | Purpose | Milestone | Status |
|---|---|---|---|
| fonts/(typewriter).woff2 | Letter typeface, self-hosted | M5 | MISSING, owner will add. Do not load from Google Fonts |

## Games
| File | Purpose | Milestone | Status |
|---|---|---|---|
| games/runner/stella-pixel.webp | Stella sprite in the Endless Runner | Runner | READY (2893×2045) |
| games/runner/milena-pixel.webp | Milena sprite in the Endless Runner | Runner | READY (2893×2045) |
| games/runner/andrej-pixel.webp | Andrej sprite in the Endless Runner | Runner | READY (2893×2045) |
| games/runner/pixel-buildings.webp | Building obstacle source for the Endless Runner | Runner | READY (1376×768) |
| games/runner/plane-pixel.webp | Paper-plane obstacle for the Endless Runner | Runner | READY (2893×2045) |

## Audio
None for now. No sound anywhere until the owner adds files.

## Not for the web build (do not use)
Anything in /source (when it exists).
