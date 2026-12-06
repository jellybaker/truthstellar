import { CONFIG, HERO_INTRO } from '../../config.ts';

export interface HeroStageShell {
  heroEl: HTMLElement;
  sceneEl: HTMLElement;
}

export interface LightHeroHandle {
  destroy: () => void;
}

/**
 * Renders the shared hero shell (#sky, clouds, earth, title) used across light and dark worlds.
 */
export function buildSharedHeroShellHtml(): string {
  const { fx, scene, brand } = CONFIG.assets;
  return `
    <header id="hero" aria-label="TruthStellar">
      <div class="scene" id="scene">
        <div class="px pc" data-d="10" style="left:59%;top:7%;width:28.5%">
          <div class="drift hold" style="--dl:${HERO_INTRO.paperCloudDelaysSec[0]}s"><img src="${fx.paperCloud2}" alt="" width="600" height="240" loading="lazy" decoding="async"></div>
        </div>
        <div class="px pc" data-d="16" style="left:72%;top:33%;width:25%">
          <div class="drift r hold" style="--dl:${HERO_INTRO.paperCloudDelaysSec[1]}s"><img src="${fx.paperCloud2}" alt="" width="600" height="240" loading="lazy" decoding="async"></div>
        </div>
        <div class="px pc" data-d="8" style="left:10.5%;top:21%;width:12%">
          <div class="drift hold" style="--dl:${HERO_INTRO.paperCloudDelaysSec[2]}s"><img src="${fx.paperCloud1}" alt="" width="600" height="240" loading="lazy" decoding="async"></div>
        </div>
        <div class="px pc" data-d="14" style="left:3.5%;top:46%;width:14%">
          <div class="drift r hold" style="--dl:${HERO_INTRO.paperCloudDelaysSec[3]}s"><img src="${fx.paperCloud3}" alt="" width="600" height="240" loading="lazy" decoding="async"></div>
        </div>
        <div class="px pc" data-d="7" style="left:31%;top:25%;width:10%">
          <div class="drift hold" style="--dl:${HERO_INTRO.paperCloudDelaysSec[4]}s"><img src="${fx.paperCloud3}" alt="" width="600" height="240" loading="lazy" decoding="async"></div>
        </div>

        <div class="px" id="earth" data-d="5">
          <div class="hold" style="--dl:${HERO_INTRO.earthDelaySec}s">
            <img src="${scene.earth}" alt="A paper cut-out Earth with houses and fir trees, resting on a cloud" width="1508" height="903" loading="eager" fetchpriority="high" decoding="async">
          </div>
        </div>

        <div data-dark-rain></div>
        <div data-world-actors></div>

        <div class="px" id="title" data-d="22" style="--title-wipe-delay:${HERO_INTRO.titleWipeDelaySec}s">
          <img class="t" src="${brand.titleText}" alt="truthstellar" width="1500" height="692" loading="eager" fetchpriority="high" decoding="async">
          <div id="tstar" class="hold twinkle" style="--dl:${HERO_INTRO.titleStarDelaySec}s">
            <img src="${brand.titleStar}" alt="" width="420" height="408" loading="eager" fetchpriority="high" decoding="async">
          </div>
        </div>
      </div>

      <div class="cue" aria-hidden="true">scroll</div>
    </header>
  `;
}

/**
 * Mounts the light-world characters (Milena, Andrej, Stella) and clickable bobbing Red Balloon
 * into the diorama actors slot.
 */
export function mountLightActors(
  actorsMount: HTMLElement,
  onTriggerBalloon: () => void,
): LightHeroHandle {
  const { characters, props } = CONFIG.assets;

  actorsMount.innerHTML = `
    <div class="px ch lt" id="milena" data-d="12">
      <div class="hold bob s" style="--dl:${HERO_INTRO.milenaDelaySec}s;height:100%">
        <img src="${characters.milenaLight}" alt="Milena" width="400" height="1000" loading="eager" fetchpriority="high" decoding="async">
      </div>
    </div>
    <div class="px ch lt" id="andrej" data-d="12">
      <div class="hold bob s" style="--dl:${HERO_INTRO.andrejDelaySec}s;height:100%">
        <img src="${characters.andrejLight}" alt="Andrej" width="428" height="1000" loading="eager" fetchpriority="high" decoding="async">
      </div>
    </div>
    <div class="px ch lt" id="stella" data-d="14">
      <div class="hold bob" style="--dl:${HERO_INTRO.stellaDelaySec}s;height:100%">
        <img src="${characters.stellaLight}" alt="Stella" width="549" height="1000" loading="eager" fetchpriority="high" decoding="async">
      </div>
    </div>
    <button
      class="px"
      id="balloon"
      type="button"
      data-d="20"
      data-testid="balloon-trigger"
      aria-label="The red balloon"
    >
      <span class="hold bob f" style="--dl:${HERO_INTRO.balloonDelaySec}s;display:block;height:100%">
        <img src="${props.balloon}" alt="" width="383" height="1000" loading="eager" fetchpriority="high" decoding="async">
      </span>
    </button>
  `;

  const balloonBtn = actorsMount.querySelector<HTMLButtonElement>('#balloon');
  const handleClick = (): void => onTriggerBalloon();
  balloonBtn?.addEventListener('click', handleClick);

  return {
    destroy: () => {
      balloonBtn?.removeEventListener('click', handleClick);
      actorsMount.innerHTML = '';
    },
  };
}
