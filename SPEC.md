### The Dual-Layer Experience
Layer 1: The Galaxy (Light Layer)

The Background: A rich, deeply layered galaxy backdrop. It is not a flat color, but a vibrant cosmic gradient of pastel blues, pinks, and purples.

The Atmosphere: Drifting across this galaxy are floating, translucent fog effects and hand-drawn clouds. These clouds blend seamlessly into the cosmic background, giving the website a sense of infinite, dreamlike depth.

The Characters: The tactile, hand-drawn elements cut through the cosmic background—Stella, Milena, and Andrej stand together as paper cutouts. A bright Red Balloon bobs above them.

The Hub: Scrolling down reveals a colorful comics showcase and two fully playable, HTML5 mini-games (the endless runner and the constellation snake game).

The Trigger: The user clicks the Red Balloon.

Layer 2: The Midnight Void (Dark Layer)

The Transition: The Red Balloon instantly morphs into the hand-drawn Missile. The missile stays locked in its place in the sky, looming over the scene like a permanent threat.

The Aesthetic Shift: The vibrant galaxy, the translucent fog, and all pastel colors instantly drain away. The screen becomes a stark, monochromatic midnight sky—plain black and pure white. The light versions of the characters are replaced by the stella-dark.png and milena-dark.png cutouts. The games and comics vanish entirely.

### The Narrative Scroll (The Dark Layer)
As the user scrolls down through the black void, the story is revealed sequentially:

The Letter: A plain, white A4 paper floats up. It is a letter written by an adult Andrej to Milena, presented in a raw, typed typewriter font. It details the tragic aftermath of the war, Stella's failure, and Milena's death.

The Son's Drawing: Scrolling further down reveals a hand-drawn picture created by Andrej's son—the meta-narrative hint that the son is the one keeping their story alive.

The Visual Novel Link: Clicking this drawing acts as a secret door. It redirects the user to the Arcweave Visual Novel, where the mature, interactive story continues.

## Decisions
- Fog: generated in code (CSS gradients plus a light canvas particle layer).
  Translucent, slow drift, pastel-tinted in the light world only.
- Background: single flattened galaxy image. No multi-layer parallax on it.
- Dark world: black and white and grey only. Andrej absent. Missile fixed.
- Games: deferred. Slots and interface only, to be built in a later phase.
- Audio: deferred.
- Fonts: self-hosted typewriter font, supplied by owner.
