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

const BASE_URL = import.meta.env.BASE_URL;
const asset = (path: string): string => `${BASE_URL}assets/${path}`;

export const CONFIG: SiteConfig = {
  assetBasePath: `${BASE_URL}assets`,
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
    galaxyLight: asset('bg/galaxy-light.webp'),
    galaxyDark: asset('bg/galaxy-dark.webp'),
    earthLight: asset('bg/earth.webp'),
    earthDark: asset('bg/earth-bg.webp'),
    wordmark: asset('brand/truthstellar-word.webp'),
    characters: {
      stellaLight: asset('characters/light/stella-light.webp'),
      milenaLight: asset('characters/light/milena-light.webp'),
      andrejLight: asset('characters/light/andrej-light.webp'),
      stellaDark: asset('characters/dark/stella-dark.webp'),
      milenaDark: asset('characters/dark/milena-dark.webp'),
    },
    props: {
      balloon: asset('props/balloon.webp'),
      missile: asset('props/missile.webp'),
    },
    fx: {
      cloudForeground: asset('fx/cloud-foreground.webp'),
      cloudsTrio: asset('fx/clouds-trio.webp'),
      cloud1: asset('fx/cloud1.webp'),
      cloud2: asset('fx/cloud2.webp'),
      cloud3: asset('fx/cloud3.webp'),
      cloudBetter1: asset('fx/cloudbutbetter-1.webp'),
      cloudBetter2: asset('fx/cloudbutbetter-2.webp'),
      cloudBetter3: asset('fx/cloudbutbetter-3.webp'),
    },
    narrative: {
      letter: asset('narrative/letter.txt'),
      sonDrawing: asset('narrative/son-drawing.webp'),
    },
    fonts: {
      typewriter: asset('fonts/cour.ttf'),
      headingRegular: asset('fonts/EB_Garamond/EBGaramond-VariableFont_wght.ttf'),
      headingItalic: asset('fonts/EB_Garamond/EBGaramond-Italic-VariableFont_wght.ttf'),
    },
  },
};
