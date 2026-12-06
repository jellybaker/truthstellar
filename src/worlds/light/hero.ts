import { CONFIG } from '../../config.ts';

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
      <div id="sky" aria-hidden="true">
        <div id="nebula"></div>
        <div id="milky"></div>
        <canvas id="stars"></canvas>
        <canvas id="shoot"></canvas>
        <div id="wisps"></div>
      </div>

      <div class="scene" id="scene">
        <div class="px pc" data-d="10" style="left:59%;top:7%;width:28.5%">
          <div class="drift hold" style="--dl:.9s"><img src="${fx.paperCloud2}" alt=""></div>
        </div>
        <div class="px pc" data-d="16" style="left:72%;top:33%;width:25%">
          <div class="drift r hold" style="--dl:1.1s"><img src="${fx.paperCloud2}" alt=""></div>
        </div>
        <div class="px pc" data-d="8" style="left:10.5%;top:21%;width:12%">
          <div class="drift hold" style="--dl:1.2s"><img src="${fx.paperCloud1}" alt=""></div>
        </div>
        <div class="px pc" data-d="14" style="left:3.5%;top:46%;width:14%">
          <div class="drift r hold" style="--dl:1.3s"><img src="${fx.paperCloud3}" alt=""></div>
        </div>
        <div class="px pc" data-d="7" style="left:31%;top:25%;width:10%">
          <div class="drift hold" style="--dl:1.4s"><img src="${fx.paperCloud3}" alt=""></div>
        </div>

        <div class="px" id="earth" data-d="5">
          <div class="hold" style="--dl:1.5s">
            <img src="${scene.earth}" alt="A paper cut-out Earth with houses and fir trees, resting on a cloud">
          </div>
        </div>

        <div data-world-actors></div>

        <div class="px" id="title" data-d="22">
          <img class="t" src="${brand.titleText}" alt="truthstellar">
          <div id="tstar" class="hold twinkle" style="--dl:2.3s">
            <img src="${brand.titleStar}" alt="">
          </div>
        </div>
      </div>

      <div data-dark-rain></div>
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
      <div class="hold bob s" style="--dl:2.1s;height:100%">
        <img src="${characters.milenaLight}" alt="Milena">
      </div>
    </div>
    <div class="px ch lt" id="andrej" data-d="12">
      <div class="hold bob s" style="--dl:2.3s;height:100%">
        <img src="${characters.andrejLight}" alt="Andrej">
      </div>
    </div>
    <div class="px ch lt" id="stella" data-d="14">
      <div class="hold bob" style="--dl:2.5s;height:100%">
        <img src="${characters.stellaLight}" alt="Stella">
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
      <span class="hold bob f" style="--dl:2.9s;display:block;height:100%">
        <img src="${props.balloon}" alt="">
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
