/**
 * Animates the hero Petri net (client side). Semantics come only from the
 * domain (enabled / fire); this file choreographs tokens.
 *
 * - The model is read from the page (<script data-petri-model>), so no content
 *   or infrastructure code reaches the browser bundle.
 * - Under prefers-reduced-motion: reduce, GSAP is never loaded: the static drawing stays.
 * - GSAP is dynamic-imported the first time the net scrolls into view.
 * - Pauses offscreen, on hover, when the tab is hidden, and with a Pause/Resume
 *   button (WCAG 2.2.2) that is shown only while the animation can run.
 * - One marking drives every layout (wide and tall), so resizing never desyncs them.
 */
import { enabled, fire, initialMarking, postset, preset, type Marking, type Net } from '../../domain/petri/net';
import { dotOffsets, pointAlong, TOKEN_R, type Point } from './geometry';
import type { gsap as GsapInstance } from 'gsap';

type Gsap = typeof GsapInstance;
type Timeline = ReturnType<Gsap['timeline']>;
type Anim = Timeline | ReturnType<Gsap['delayedCall']>;
type Reason = 'offscreen' | 'hover' | 'user' | 'hidden';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TIMING = { travel: 0.75, hold: 0.25, rest: 0.7, stagger: 0.12 };

export function startPetri(root: HTMLElement): void {
  const modelEl = root.querySelector('script[data-petri-model]');
  if (!modelEl?.textContent) return;
  const net = JSON.parse(modelEl.textContent) as Net;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = root.querySelector<HTMLButtonElement>('[data-petri-toggle]');
  const reasons = new Set<Reason>(['offscreen']);
  let animator: Animator | null = null;
  let loading = false;

  const sync = () => {
    if (!animator) return;
    if (reasons.size) animator.pause();
    else animator.play();
    const userPaused = reasons.has('hover') || reasons.has('user');
    root.dataset.state = userPaused ? 'paused' : reasons.size ? 'idle' : 'running';
    if (toggle) {
      const paused = reasons.has('user');
      toggle.hidden = false;
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.textContent = (paused ? toggle.dataset.labelResume : toggle.dataset.labelPause) ?? '';
    }
  };

  const set = (r: Reason, on: boolean) => {
    if (on) reasons.add(r);
    else reasons.delete(r);
    if (!on && r === 'offscreen') void boot();
    sync();
  };

  const boot = async () => {
    if (animator || loading || reduce.matches) return;
    loading = true;
    try {
      const { gsap } = await import('gsap');
      if (!reduce.matches) animator = createAnimator(root, net, gsap);
    } finally {
      loading = false;
    }
    sync();
  };

  new IntersectionObserver(([entry]) => set('offscreen', !entry?.isIntersecting), { threshold: 0.15 }).observe(root);
  root.addEventListener('pointerenter', () => set('hover', true));
  root.addEventListener('pointerleave', () => set('hover', false));
  toggle?.addEventListener('click', () => set('user', !reasons.has('user')));
  document.addEventListener('visibilitychange', () => set('hidden', document.hidden));

  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      animator?.destroy();
      animator = null;
      root.dataset.state = 'static';
      if (toggle) toggle.hidden = true;
    } else if (!reasons.has('offscreen')) {
      void boot();
    }
  });
}

interface Animator {
  play(): void;
  pause(): void;
  destroy(): void;
}

/** One drawn layout of the net: its places, bars and arc polylines. */
interface View {
  flying: SVGGElement;
  places: Map<string, { g: SVGGElement; x: number; y: number }>;
  bars: Map<string, SVGGElement>;
  arcs: Map<string, Point[]>;
}

function readView(svg: SVGSVGElement): View {
  const places = new Map<string, { g: SVGGElement; x: number; y: number }>();
  svg
    .querySelectorAll<SVGGElement>('[data-place]')
    .forEach((g) => places.set(g.dataset.place!, { g, x: Number(g.dataset.x), y: Number(g.dataset.y) }));
  const bars = new Map<string, SVGGElement>();
  svg.querySelectorAll<SVGGElement>('[data-transition]').forEach((g) => bars.set(g.dataset.transition!, g));
  const arcs = new Map<string, Point[]>();
  svg.querySelectorAll<SVGPathElement>('path[data-arc]').forEach((p) =>
    arcs.set(
      p.dataset.arc!,
      (JSON.parse(p.dataset.pts!) as [number, number][]).map(([x, y]) => ({ x, y })),
    ),
  );
  return { flying: svg.querySelector<SVGGElement>('.flying')!, places, bars, arcs };
}

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function createAnimator(root: HTMLElement, net: Net, gsap: Gsap): Animator {
  const views = [...root.querySelectorAll<SVGSVGElement>('svg')].map(readView);
  let marking: Marking = initialMarking(net);
  /** Tokens drawn inside each place; differs from `marking` while a firing is in flight. */
  const shown: Record<string, number> = { ...marking };
  let current: Anim | null = null;
  let playing = false;

  /** Token marks for `n` tokens in a place centred at (x, y): dots, or a numeral when there are many. */
  function tokenMarks(x: number, y: number, n: number): SVGElement[] {
    const dots = dotOffsets(n);
    if (dots) return dots.map((o) => svgEl('circle', { cx: x + o.x, cy: y + o.y, r: TOKEN_R, class: 'token' }));
    const numeral = svgEl('text', { x, y: y + 5, 'text-anchor': 'middle', class: 'count' });
    numeral.textContent = String(n);
    return [numeral];
  }

  function renderPlace(id: string) {
    const n = shown[id] ?? 0;
    for (const v of views) {
      const p = v.places.get(id);
      p?.g.querySelector('.tokens')!.replaceChildren(...tokenMarks(p.x, p.y, n));
    }
  }

  /** Moves one token along arc `key` in every view, starting at `at`. */
  function travel(tl: Timeline, key: string, at: number, onDone?: () => void) {
    const dots = views.map((v) => {
      const pts = v.arcs.get(key)!;
      return { v, pts, dot: svgEl('circle', { cx: pts[0]!.x, cy: pts[0]!.y, r: TOKEN_R }) };
    });
    const proxy = { t: 0 };
    tl.call(() => dots.forEach(({ v, dot }) => v.flying.appendChild(dot)), undefined, at);
    tl.to(
      proxy,
      {
        t: 1,
        duration: TIMING.travel,
        ease: 'power2.inOut',
        onUpdate: () => {
          for (const { pts, dot } of dots) {
            const p = pointAlong(pts, proxy.t);
            dot.setAttribute('cx', p.x.toFixed(2));
            dot.setAttribute('cy', p.y.toFixed(2));
          }
        },
        onComplete: () => {
          dots.forEach(({ dot }) => dot.remove());
          onDone?.();
        },
      },
      at,
    );
  }

  const setFiring = (tId: string, on: boolean) => views.forEach((v) => v.bars.get(tId)?.classList.toggle('firing', on));

  function step() {
    const choices = enabled(net, marking);
    if (!choices.length) return; // dead marking: stays still (cannot happen for the hero net)
    const tId = choices[Math.floor(Math.random() * choices.length)]!;
    const next = fire(net, marking, tId);
    const tl = gsap.timeline({
      paused: !playing,
      onComplete: () => {
        marking = next;
        current = gsap.delayedCall(TIMING.rest, step);
        if (!playing) current.pause();
      },
    });

    // 1. Consume: tokens leave the input places toward the transition.
    let lastStart = 0;
    for (const { place, weight } of preset(net, tId)) {
      tl.call(
        () => {
          shown[place] = (shown[place] ?? 0) - weight;
          renderPlace(place);
        },
        undefined,
        0,
      );
      for (let k = 0; k < weight; k++) {
        travel(tl, `${place}>${tId}`, k * TIMING.stagger);
        lastStart = Math.max(lastStart, k * TIMING.stagger);
      }
    }
    const fireAt = lastStart + TIMING.travel;

    // 2. Fire: the bar takes the accent.
    tl.call(() => setFiring(tId, true), undefined, fireAt);

    // 3. Produce: new tokens travel from the transition to the output places.
    const outAt = fireAt + TIMING.hold;
    for (const { place, weight } of postset(net, tId)) {
      for (let k = 0; k < weight; k++) {
        travel(tl, `${tId}>${place}`, outAt + k * TIMING.stagger, () => {
          shown[place] = (shown[place] ?? 0) + 1;
          renderPlace(place);
        });
      }
    }
    tl.call(() => setFiring(tId, false), undefined, outAt + TIMING.travel * 0.5);
    current = tl;
  }

  return {
    play() {
      playing = true;
      if (!current) step();
      else current.resume();
    },
    pause() {
      playing = false;
      current?.pause();
    },
    destroy() {
      current?.kill();
      current = null;
      playing = false;
      views.forEach((v) => v.flying.replaceChildren());
      net.transitions.forEach((tr) => setFiring(tr.id, false));
      marking = initialMarking(net);
      Object.assign(shown, marking);
      net.places.forEach((p) => renderPlace(p.id));
    },
  };
}
