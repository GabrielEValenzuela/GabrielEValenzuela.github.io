/**
 * Animates the hero Petri net. Semantics come only from src/lib/petri.ts, and
 * this file only choreographs tokens.
 *
 * - Under prefers-reduced-motion: reduce, GSAP is never loaded and the static SVG stays.
 * - GSAP is dynamic-imported the first time the net scrolls into view.
 * - It pauses when offscreen, on hover, on keyboard focus and when the tab is hidden.
 */
import net from '../data/petri-hero.json';
import { enabled, fire, initialMarking, postset, preset, type Marking, type Net } from '../lib/petri';
import { dotOffsets, TOKEN_R } from '../lib/petri-geometry';

type Gsap = typeof import('gsap').gsap;
type Anim = ReturnType<Gsap['timeline']> | ReturnType<Gsap['delayedCall']>;

const SVG_NS = 'http://www.w3.org/2000/svg';
const NET = net as Net;
const TIMING = { travel: 0.75, hold: 0.25, rest: 0.7, stagger: 0.12 };

type Reason = 'offscreen' | 'hover' | 'focus' | 'hidden';

export function startPetri(root: HTMLElement): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reasons = new Set<Reason>(['offscreen']);
  let animator: Animator | null = null;
  let loading = false;

  const sync = () => {
    if (!animator) return;
    if (reasons.size) animator.pause();
    else animator.play();
    const userPaused = reasons.has('hover') || reasons.has('focus');
    root.dataset.state = userPaused ? 'paused' : reasons.size ? 'idle' : 'running';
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
      if (!reduce.matches) animator = createAnimator(root, gsap);
    } finally {
      loading = false;
    }
    sync();
  };

  new IntersectionObserver(([entry]) => set('offscreen', !entry?.isIntersecting), { threshold: 0.15 }).observe(root);
  root.addEventListener('pointerenter', () => set('hover', true));
  root.addEventListener('pointerleave', () => set('hover', false));
  root.addEventListener('focusin', () => set('focus', true));
  root.addEventListener('focusout', () => set('focus', false));
  document.addEventListener('visibilitychange', () => set('hidden', document.hidden));

  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      animator?.destroy();
      animator = null;
      root.dataset.state = 'static';
    } else if (!reasons.has('offscreen')) {
      void boot();
    }
  });
}

interface Animator { play(): void; pause(): void; destroy(): void }

function createAnimator(root: HTMLElement, gsap: Gsap): Animator {
  const svg = root.querySelector('svg')!;
  const flying = svg.querySelector<SVGGElement>('.flying')!;
  const places = new Map<string, SVGGElement>();
  svg.querySelectorAll<SVGGElement>('[data-place]').forEach((g) => places.set(g.dataset.place!, g));
  const transitions = new Map<string, SVGGElement>();
  svg.querySelectorAll<SVGGElement>('[data-transition]').forEach((g) => transitions.set(g.dataset.transition!, g));
  const arcs = new Map<string, SVGPathElement>();
  svg.querySelectorAll<SVGPathElement>('path.arc').forEach((p) => arcs.set(`${p.dataset.from}>${p.dataset.to}`, p));

  let marking: Marking = initialMarking(NET);
  /** Tokens currently drawn inside each place (differs from `marking` mid-firing). */
  const shown: Record<string, number> = { ...marking };
  let current: Anim | null = null;
  let playing = false;

  function renderPlace(id: string) {
    const g = places.get(id);
    if (!g) return;
    const cx = Number(g.dataset.x);
    const cy = Number(g.dataset.y);
    const tokens = g.querySelector('.tokens')!;
    const n = shown[id] ?? 0;
    const dots = dotOffsets(n);
    tokens.replaceChildren(
      ...(dots
        ? dots.map((o) => circle(cx + o.x, cy + o.y, 'token'))
        : [text(cx, cy + 5, String(n))]),
    );
  }

  function circle(x: number, y: number, cls?: string) {
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', String(x));
    c.setAttribute('cy', String(y));
    c.setAttribute('r', String(TOKEN_R));
    if (cls) c.setAttribute('class', cls);
    return c;
  }

  function text(x: number, y: number, s: string) {
    const el = document.createElementNS(SVG_NS, 'text');
    el.setAttribute('x', String(x));
    el.setAttribute('y', String(y));
    el.setAttribute('text-anchor', 'middle');
    el.setAttribute('class', 'count');
    el.textContent = s;
    return el;
  }

  /** Adds a tween to `tl` that moves a fresh dot along `path` start→end. */
  function travel(tl: ReturnType<Gsap['timeline']>, path: SVGPathElement, at: number, onDone?: () => void) {
    const len = path.getTotalLength();
    const start = path.getPointAtLength(0);
    const dot = circle(start.x, start.y);
    const proxy = { t: 0 };
    tl.call(() => { flying.appendChild(dot); }, undefined, at);
    tl.to(proxy, {
      t: 1,
      duration: TIMING.travel,
      ease: 'power1.inOut',
      onUpdate: () => {
        const p = path.getPointAtLength(proxy.t * len);
        dot.setAttribute('cx', p.x.toFixed(2));
        dot.setAttribute('cy', p.y.toFixed(2));
      },
      onComplete: () => {
        dot.remove();
        onDone?.();
      },
    }, at);
  }

  function step() {
    const choices = enabled(NET, marking);
    if (!choices.length) return; // dead marking: stays still (cannot happen for the hero net)
    const tId = choices[Math.floor(Math.random() * choices.length)]!;
    const next = fire(NET, marking, tId);
    const bar = transitions.get(tId);
    const tl = gsap.timeline({
      paused: !playing,
      onComplete: () => {
        marking = next;
        current = gsap.delayedCall(TIMING.rest, step);
        if (!playing) current.pause();
      },
    });

    // 1. Consume: tokens leave the input places and travel to the transition.
    let lastIn = 0;
    for (const { place, weight } of preset(NET, tId)) {
      tl.call(() => { shown[place] = (shown[place] ?? 0) - weight; renderPlace(place); }, undefined, 0);
      const path = arcs.get(`${place}>${tId}`)!;
      for (let k = 0; k < weight; k++) {
        travel(tl, path, k * TIMING.stagger);
        lastIn = Math.max(lastIn, k * TIMING.stagger);
      }
    }
    const fireAt = lastIn + TIMING.travel;

    // 2. Fire: the bar flashes the accent.
    tl.call(() => bar?.classList.add('firing'), undefined, fireAt);

    // 3. Produce: new tokens travel from the transition to the output places.
    const outAt = fireAt + TIMING.hold;
    for (const { place, weight } of postset(NET, tId)) {
      const path = arcs.get(`${tId}>${place}`)!;
      for (let k = 0; k < weight; k++) {
        travel(tl, path, outAt + k * TIMING.stagger, () => {
          shown[place] = (shown[place] ?? 0) + 1;
          renderPlace(place);
        });
      }
    }
    tl.call(() => bar?.classList.remove('firing'), undefined, outAt + TIMING.travel * 0.5);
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
      flying.replaceChildren();
      transitions.forEach((g) => g.classList.remove('firing'));
      marking = initialMarking(NET);
      Object.assign(shown, marking);
      places.forEach((_, id) => renderPlace(id));
    },
  };
}
