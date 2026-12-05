export type World = 'light' | 'dark';

export interface SiteConfig {
  readonly assetBasePath: string;
  readonly initialWorld: World;
  readonly breakpoints: {
    readonly mobile: number;
    readonly desktop: number;
  };
  readonly darkPalette: {
    readonly bg: '#000000';
    readonly fg: '#ffffff';
    readonly muted: '#a3a3a3';
    readonly border: '#333333';
  };
  readonly comicsCount: number;
  readonly arcweaveUrl: string | null;
  readonly assets: {
    readonly galaxyLight: string;
    readonly galaxyDark: string;
    readonly earthLight: string;
    readonly earthDark: string;
    readonly wordmark: string;
    readonly characters: {
      readonly stellaLight: string;
      readonly milenaLight: string;
      readonly andrejLight: string;
      readonly stellaDark: string;
      readonly milenaDark: string;
    };
    readonly props: {
      readonly balloon: string;
      readonly missile: string;
    };
    readonly fx: {
      readonly cloudForeground: string;
      readonly cloudsTrio: string;
      readonly cloud1: string;
      readonly cloud2: string;
      readonly cloud3: string;
      readonly cloudBetter1: string;
      readonly cloudBetter2: string;
      readonly cloudBetter3: string;
    };
    readonly narrative: {
      readonly letter: string;
      readonly sonDrawing: string;
    };
    readonly fonts: {
      readonly typewriter: string;
      readonly headingRegular: string;
      readonly headingItalic: string;
    };
  };
}

export const CONFIG: SiteConfig = {
  assetBasePath: '/assets',
  initialWorld: 'light',
  breakpoints: {
    mobile: 390,
    desktop: 1440,
  },
  darkPalette: {
    bg: '#000000',
    fg: '#ffffff',
    muted: '#a3a3a3',
    border: '#333333',
  },
  comicsCount: 10,
  arcweaveUrl: 'https://arcweave.com/app/project/YR6RDLQmlV/play',
  assets: {
    galaxyLight: '/assets/bg/galaxy-light.webp',
    galaxyDark: '/assets/bg/galaxy-dark.webp',
    earthLight: '/assets/bg/earth.webp',
    earthDark: '/assets/bg/earth-bg.webp',
    wordmark: '/assets/brand/truthstellar-word.webp',
    characters: {
      stellaLight: '/assets/characters/light/stella-light.webp',
      milenaLight: '/assets/characters/light/milena-light.webp',
      andrejLight: '/assets/characters/light/andrej-light.webp',
      stellaDark: '/assets/characters/dark/stella-dark.webp',
      milenaDark: '/assets/characters/dark/milena-dark.webp',
    },
    props: {
      balloon: '/assets/props/balloon.webp',
      missile: '/assets/props/missile.webp',
    },
    fx: {
      cloudForeground: '/assets/fx/cloud-foreground.webp',
      cloudsTrio: '/assets/fx/clouds-trio.webp',
      cloud1: '/assets/fx/cloud1.webp',
      cloud2: '/assets/fx/cloud2.webp',
      cloud3: '/assets/fx/cloud3.webp',
      cloudBetter1: '/assets/fx/cloudbutbetter-1.webp',
      cloudBetter2: '/assets/fx/cloudbutbetter-2.webp',
      cloudBetter3: '/assets/fx/cloudbutbetter-3.webp',
    },
    narrative: {
      letter: '/assets/narrative/letter.txt',
      sonDrawing: '/assets/narrative/son-drawing.webp',
    },
    fonts: {
      typewriter: '/assets/fonts/cour.ttf',
      headingRegular: '/assets/fonts/EB_Garamond/EBGaramond-VariableFont_wght.ttf',
      headingItalic: '/assets/fonts/EB_Garamond/EBGaramond-Italic-VariableFont_wght.ttf',
    },
  },
};
