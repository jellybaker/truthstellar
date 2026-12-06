export type World = 'light' | 'dark';

export const TAPE_CORNERS: readonly ('tl' | 'tr' | 'bl' | 'br')[] = ['tl', 'tr'];
export const TAPE_LAYOUT = {
  mobileBreakpointPx: 640,
  mobileWidthPx: 120,
  desktopWidthPx: 190,
  horizontalInsetPx: 30,
  overlapOffsetPx: 20,
  windowAngleStepDeg: 5,
  windowAngleMaxDeg: 6,
  topLeftAngleDeg: -38,
  topRightAngleDeg: 38,
  secondTopLeftAngleDeg: -14,
  secondTopRightAngleDeg: 14,
  bottomLeftAngleDeg: -38,
  bottomRightAngleDeg: 38,
  settleDeg: 3,
  fadeDelayMs: 720,
  fadeDurationMs: 300,
  settleDurationMs: 400,
} as const;

export const LOADER_REVEAL = {
  order: ['top', 'left', 'right', 'bottom'] as const,
  bankStaggerMs: 450,
  bankDurationMs: 1600,
  outboundViewportPercent: 120,
  anticipationPx: 14,
  rotationDeg: [3, -3, 3, -3] as const,
  scaleEnd: 1.06,
  heroStartScale: 1.05,
  heroStartOpacity: 0.6,
  heroDurationMs: 2400,
  glowDurationMs: 850,
  glowPeakOpacity: 0.5,
  glowPeakAt: 0.5,
  idleDurationMs: [5000, 6000, 7000, 8000] as const,
  idlePhaseMs: [0, -1250, -3000, -5250] as const,
  idleDriftPx: [8, 10, 6, 12] as const,
} as const;

export const HERO_INTRO = {
  paperCloudDelaysSec: [0, 0.12, 0.24, 0.36, 0.48] as const,
  earthDelaySec: 0.7,
  stellaDelaySec: 1.25,
  milenaDelaySec: 1.5,
  andrejDelaySec: 1.75,
  balloonDelaySec: 2.1,
  titleWipeDelaySec: 2.4,
  titleStarDelaySec: 2.7,
} as const;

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
  loaderTiming: { minWaitMs: 2000, hardCapMs: 5000, slideMs: 1600, fadeMs: 400 },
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
