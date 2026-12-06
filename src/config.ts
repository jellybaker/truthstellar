export type World = 'light' | 'dark';

const BASE_URL = import.meta.env.BASE_URL;
const asset = (path: string): string => `${BASE_URL}assets/${path}`;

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
  readonly loaderTiming: {
    readonly minWaitMs: number;
    readonly hardCapMs: number;
    readonly slideMs: number;
    readonly fadeMs: number;
  };
  readonly arcweaveUrl: string;
  readonly assets: {
    readonly scene: {
      readonly earth: string;
    };
    readonly brand: {
      readonly titleText: string;
      readonly titleStar: string;
    };
    readonly characters: {
      readonly stellaLight: string;
      readonly milenaLight: string;
      readonly andrejLight: string;
      readonly stellaDark: string;
      readonly milenaDark: string;
    };
    readonly props: {
      readonly balloon: string;
      readonly bomb: string;
    };
    readonly fx: {
      readonly paperCloud1: string;
      readonly paperCloud2: string;
      readonly paperCloud3: string;
      readonly fogs: readonly [string, string, string, string, string];
      readonly tapes: readonly string[];
    };
    readonly loader: {
      readonly left: string;
      readonly right: string;
      readonly top: string;
      readonly bottom: string;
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
  loaderTiming: { minWaitMs: 2000, hardCapMs: 8000, slideMs: 1800, fadeMs: 300 },
  arcweaveUrl: 'https://arcweave.com/app/project/YR6RDLQmlV/play',
  assets: {
    scene: {
      earth: asset('scene/earth.webp'),
    },
    brand: {
      titleText: asset('brand/title-text.webp'),
      titleStar: asset('brand/title-star.webp'),
    },
    characters: {
      stellaLight: asset('characters/light/stella-light.webp'),
      milenaLight: asset('characters/light/milena-light.webp'),
      andrejLight: asset('characters/light/andrej-light.webp'),
      stellaDark: asset('characters/dark/stella-dark.webp'),
      milenaDark: asset('characters/dark/milena-dark.webp'),
    },
    props: {
      balloon: asset('props/balloon.webp'),
      bomb: asset('props/bomb.webp'),
    },
    fx: {
      paperCloud1: asset('fx/paper-cloud-1.webp'),
      paperCloud2: asset('fx/paper-cloud-2.webp'),
      paperCloud3: asset('fx/paper-cloud-3.webp'),
      fogs: [
        asset('fx/fog-1.webp'),
        asset('fx/fog-2.webp'),
        asset('fx/fog-3.webp'),
        asset('fx/fog-4.webp'),
        asset('fx/fog-5.webp'),
      ],
      tapes: [asset('fx/tape/tape-brown.webp'), asset('fx/tape/tape-magical.webp')],
    },
    loader: {
      left: asset('loader/loader-left.webp'),
      right: asset('loader/loader-right.webp'),
      top: asset('loader/loader-top.webp'),
      bottom: asset('loader/loader-bottom.webp'),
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
