import { CONFIG } from '../../config.ts';
import { onReducedMotionChange, prefersReducedMotion } from '../../core/world.ts';

interface Star {
  x: number;
  y: number;
  z: number;
  r: number;
  ph: number;
  sp: number;
  t: string;
  big: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  len: number;
  v: number;
  a: number;
  al: number;
  c: string;
}

interface Wisp {
  el: HTMLElement;
  z: number;
  w: number;
  x: number;
  sp: number;
  b: number;
  ba: number;
}

interface ParallaxLayer {
  el: HTMLElement;
  d: number;
}

export interface SkyController {
  refreshLayers: () => void;
  setDark: (dark: boolean) => void;
  destroy: () => void;
}

const STAR_TINTS = [
  '255,255,255',
  '255,240,215',
  '205,222,255',
  '255,210,238',
] as const;

export function buildSkyHtml(): string {
  return `
    <div id="sky" aria-hidden="true">
      <div id="nebula"></div>
      <div id="milky"></div>
      <canvas id="stars"></canvas>
      <canvas id="shoot"></canvas>
      <div id="wisps"></div>
    </div>
  `;
}

export function mountSky(skyEl: HTMLElement, heroEl: HTMLElement): SkyController {
  const starCanvas = skyEl.querySelector<HTMLCanvasElement>('#stars');
  const shootCanvas = skyEl.querySelector<HTMLCanvasElement>('#shoot');
  const wispsWrap = skyEl.querySelector<HTMLElement>('#wisps');

  if (!starCanvas || !shootCanvas || !wispsWrap) {
    return {
      refreshLayers: () => undefined,
      setDark: () => undefined,
      destroy: () => undefined,
    };
  }

  const sx = starCanvas.getContext('2d');
  const hx = shootCanvas.getContext('2d');
  if (!sx || !hx) {
    return {
      refreshLayers: () => undefined,
      setDark: () => undefined,
      destroy: () => undefined,
    };
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars: Star[] = [];
  let shoots: ShootingStar[] = [];
  let wisps: Wisp[] = [];
  let layers: ParallaxLayer[] = [];
  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  let scr = window.scrollY;
  let last = performance.now();
  let running = true;
  let rafId = 0;
  let isDark = false;
  let destroyed = false;
  let reducedMotion = prefersReducedMotion();
  let skyRevealRafId = 0;
  let wispObserver: MutationObserver | null = null;
  let heroImageObserver: MutationObserver | null = null;
  let belowHeroImageObserver: MutationObserver | null = null;

  const refreshLayers = (): void => {
    layers = Array.from(heroEl.querySelectorAll<HTMLElement>('.px[data-d]')).map((el) => ({
      el,
      d: Number(el.dataset.d ?? '0'),
    }));
  };

  const buildWisps = (): void => {
    wispsWrap.innerHTML = '';
    wisps = [];
    const count = width < 700 ? 5 : 8;
    for (let i = 0; i < count; i++) {
      const z = 0.2 + Math.random() * 0.8;
      const w = (width < 700 ? 240 : 300) + z * (width < 700 ? 220 : 420);
      const el = document.createElement('div');
      el.className = 'wisp';
      el.style.width = `${w}px`;
      el.style.top = `${Math.random() * 80}%`;
      el.style.opacity = (0.35 + z * 0.45).toFixed(2);
      const src = CONFIG.assets.fx.fogs[i % CONFIG.assets.fx.fogs.length];
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.setAttribute('fetchpriority', 'low');
      img.style.opacity = '0';
      img.style.transition = 'opacity 800ms ease-out';
      if (i % 2 === 1) img.style.transform = 'scaleX(-1)';
      const revealWisp = (): void => {
        void img.decode().then(() => {
        const show = (): void => {
          if (reducedMotion) img.style.transition = 'none';
          img.style.opacity = '0.85';
        };
        if (reducedMotion) show();
        else window.requestAnimationFrame(show);
        }).catch(() => undefined);
      };
      img.addEventListener('load', revealWisp, { once: true });
      el.appendChild(img);
      wispsWrap.appendChild(el);
      if (img.complete && img.naturalWidth > 0) revealWisp();
      wisps.push({
        el,
        z,
        w,
        x: Math.random() * (width + w) - w,
        sp: (3 + z * 10) * (i % 3 === 0 ? -1 : 1),
        b: Math.random() * 6.28,
        ba: 8 + Math.random() * 14,
      });
    }
  };

  const resize = (): void => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = skyEl.clientWidth || window.innerWidth;
    height = skyEl.clientHeight || window.innerHeight;
    for (const c of [starCanvas, shootCanvas]) {
      c.width = Math.max(1, Math.round(width * dpr));
      c.height = Math.max(1, Math.round(height * dpr));
    }
    sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const n = Math.round(Math.min(520, (width * height) / 2600));
    stars = Array.from({ length: n }, () => {
      const z = Math.random() ** 1.6;
      return {
        x: Math.random(),
        y: Math.random(),
        z,
        r: 0.35 + z * 1.4,
        ph: Math.random() * 6.28,
        sp: 0.5 + Math.random() * 2.6,
        t: STAR_TINTS[(Math.random() * STAR_TINTS.length) | 0],
        big: z > 0.86 && Math.random() < 0.5,
      };
    });
    buildWisps();
  };

  const drawStars = (t: number): void => {
    sx.clearRect(0, 0, width, height);
    for (const s of stars) {
      const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
      const px = (((s.x * width + tx * s.z * 26) % width) + width) % width;
      const py = (((s.y * height + ty * s.z * 16 - scr * s.z * 0.06) % height) + height) % height;
      sx.globalAlpha = tw;
      sx.fillStyle = `rgb(${s.t})`;
      sx.beginPath();
      sx.arc(px, py, s.r * (0.75 + 0.35 * tw), 0, Math.PI * 2);
      sx.fill();
      if (s.big) {
        const len = s.r * 5.5 * tw;
        sx.strokeStyle = `rgb(${s.t})`;
        sx.lineWidth = 0.8;
        sx.beginPath();
        sx.moveTo(px - len, py);
        sx.lineTo(px + len, py);
        sx.moveTo(px, py - len);
        sx.lineTo(px, py + len);
        sx.stroke();
      }
    }
    sx.globalAlpha = 1;
  };

  const spawnShoot = (): void => {
    if (isDark || document.hidden || reducedMotion) {
      return;
    }
    const a = Math.PI * (0.74 + Math.random() * 0.07);
    shoots.push({
      x: width * (0.25 + Math.random() * 0.75),
      y: Math.random() * height * 0.4,
      len: 100 + Math.random() * 130,
      v: 10 + Math.random() * 8,
      a,
      al: 1,
      c: Math.random() < 0.5 ? '255,255,255' : '255,214,250',
    });
  };

  const drawShoots = (): void => {
    hx.clearRect(0, 0, width, height);
    for (let i = shoots.length - 1; i >= 0; i--) {
      const s = shoots[i];
      const dx = Math.cos(s.a) * s.len;
      const dy = Math.sin(s.a) * s.len;
      const g = hx.createLinearGradient(s.x, s.y, s.x - dx, s.y - dy);
      g.addColorStop(0, `rgba(${s.c},${s.al})`);
      g.addColorStop(1, `rgba(${s.c},0)`);
      hx.strokeStyle = g;
      hx.lineWidth = 2.2;
      hx.lineCap = 'round';
      hx.beginPath();
      hx.moveTo(s.x, s.y);
      hx.lineTo(s.x - dx, s.y - dy);
      hx.stroke();

      hx.fillStyle = `rgba(255,255,255,${s.al})`;
      hx.shadowColor = '#ffffff';
      hx.shadowBlur = 10;
      hx.beginPath();
      hx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
      hx.fill();
      hx.shadowBlur = 0;

      s.x += Math.cos(s.a) * s.v;
      s.y += Math.sin(s.a) * s.v;
      s.al -= 0.014;
      if (s.al <= 0 || s.x < -200 || s.y > height + 200) {
        shoots.splice(i, 1);
      }
    }
  };

  const loop = (now: number): void => {
    if (destroyed) {
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;

    drawStars(reducedMotion ? 0 : t);
    if (!reducedMotion) {
      drawShoots();
    } else {
      hx.clearRect(0, 0, width, height);
    }

    for (const c of wisps) {
      if (!reducedMotion) {
        c.x += c.sp * dt;
      }
      if (c.x > width + 30) c.x = -c.w - 30;
      if (c.x < -c.w - 60) c.x = width + 20;
      const y = reducedMotion
        ? 0
        : Math.sin(t * 0.28 + c.b) * c.ba - scr * c.z * 0.1;
      const xOffset = reducedMotion ? c.x : c.x - tx * c.z * 36;
      const yOffset = reducedMotion ? 0 : y - ty * c.z * 18;
      c.el.style.transform = `translate3d(${xOffset.toFixed(1)}px,${yOffset.toFixed(1)}px,0)`;
    }

    for (const p of layers) {
      if (reducedMotion) {
        p.el.style.transform = 'none';
      } else {
        p.el.style.transform = `translate3d(${(-tx * p.d).toFixed(1)}px,${(
          -ty * p.d * 0.6 -
          scr * p.d * 0.03
        ).toFixed(1)}px,0)`;
      }
    }

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      running = false;
    }
  };

  const kick = (): void => {
    if (destroyed || reducedMotion) {
      return;
    }
    if (!running) {
      running = true;
      last = performance.now();
      rafId = window.requestAnimationFrame(loop);
    }
  };

  const onResize = (): void => {
    resize();
    if (reducedMotion) {
      drawStars(0);
    } else {
      kick();
    }
  };

  const onScroll = (): void => {
    scr = window.scrollY;
    kick();
  };

  const onPointerMove = (e: PointerEvent): void => {
    tx = e.clientX / window.innerWidth - 0.5;
    ty = e.clientY / window.innerHeight - 0.5;
    kick();
  };

  const prepareHeroImage = (img: HTMLImageElement): void => {
    const animationTarget = img.classList.contains('t') ? img : img.closest<HTMLElement>('.hold');
    if (!animationTarget) return;
    animationTarget.style.animationPlayState = 'paused';
    const markDecoded = (): void => {
      animationTarget.style.animationPlayState = 'running';
    };
    const decode = (): void => {
      void img.decode().then(markDecoded).catch(() => undefined);
    };
    if (img.complete && img.naturalWidth > 0) decode();
    else if (img.loading === 'lazy') img.addEventListener('load', decode, { once: true });
    else decode();
  };
  heroEl.querySelectorAll<HTMLImageElement>('img').forEach(prepareHeroImage);
  heroImageObserver = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof HTMLImageElement) prepareHeroImage(node);
        else if (node instanceof HTMLElement) {
          node.querySelectorAll<HTMLImageElement>('img').forEach(prepareHeroImage);
        }
      }
    }
  });
  heroImageObserver.observe(heroEl, { childList: true, subtree: true });

  const deferBelowHeroImage = (img: HTMLImageElement): void => {
    if (img.closest('#hero, .cloud-loader, #dark')) return;
    img.loading = 'lazy';
    img.decoding = 'async';
  };
  document.querySelectorAll<HTMLImageElement>('img').forEach(deferBelowHeroImage);
  belowHeroImageObserver = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof HTMLImageElement) deferBelowHeroImage(node);
        else if (node instanceof HTMLElement) {
          node.querySelectorAll<HTMLImageElement>('img').forEach(deferBelowHeroImage);
        }
      }
    }
  });
  belowHeroImageObserver.observe(document.body, { childList: true, subtree: true });

  const prepareWispImage = (img: HTMLImageElement): void => {
    if (!img.closest('#wisps')) return;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.setAttribute('fetchpriority', 'low');
  };
  const existingWispImages = wispsWrap.querySelectorAll<HTMLImageElement>('img');
  existingWispImages.forEach(prepareWispImage);
  wispObserver = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof HTMLImageElement) prepareWispImage(node);
        else if (node instanceof HTMLElement) {
          node.querySelectorAll<HTMLImageElement>('img').forEach(prepareWispImage);
        }
      }
    }
  });
  wispObserver.observe(wispsWrap, { childList: true, subtree: true });

  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const stopMotionWatch = onReducedMotionChange((next) => {
    reducedMotion = next;
    if (reducedMotion) {
      shoots = [];
      drawStars(0);
      hx.clearRect(0, 0, width, height);
    } else {
      kick();
    }
  });

  refreshLayers();
  resize();
  rafId = window.requestAnimationFrame(loop);
  skyRevealRafId = window.requestAnimationFrame(() => skyEl.classList.add('sky-ready'));
  const shootInterval = window.setInterval(spawnShoot, 2600);
  spawnShoot();

  return {
    refreshLayers,
    setDark: (dark: boolean) => {
      isDark = dark;
      if (dark) {
        shoots = [];
        hx.clearRect(0, 0, width, height);
      } else {
        kick();
      }
    },
    destroy: () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(skyRevealRafId);
      window.clearInterval(shootInterval);
      wispObserver?.disconnect();
      heroImageObserver?.disconnect();
      belowHeroImageObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      stopMotionWatch();
    },
  };
}
