import { media } from '@/design-system';
import { ARTWORK } from '@/features/mascot/data/artwork';
import { gestureNames, RIGS } from '@/features/mascot/data/rigs';
import {
  type CompiledGesture,
  compileGesture,
  gesturePoseAt,
  nextGesture,
  type Pose,
  REST_POSE,
} from '@/features/mascot/domain/gesture';
import { followFactor } from '@/features/mascot/domain/math';
import { centreOf, parsePath, pathBounds } from '@/features/mascot/domain/path';
import { createRig, REST_SHIFT } from '@/features/mascot/domain/rig';
import { aim, deg, limitLook, px, SCENE_MOTION } from '@/features/mascot/domain/scene';
import {
  createCrownSpring,
  crownTarget,
  dropCrown,
  kickCrown,
  stepCrownSpring,
} from '@/features/mascot/domain/spring';
import { type KipGesture, type KipMotion, type KipPose } from '@/features/mascot/domain/types';

/** The wrappers the component renders around the injected artwork, from the outside in. */
export interface KipElements {
  stage: HTMLElement;
  glow: HTMLElement;
  kip: HTMLElement;
  move: HTMLElement;
  hop: HTMLElement;
}

export interface KipEngine {
  /** Starts a gesture. False when this pose has none by that name, he is busy, off screen or motion is reduced. */
  play(gesture: KipGesture): boolean;
  /** Drops the floating crown in from above, for the champion's entrance. */
  dropCrown(): void;
  /** Stops everything and puts the drawing back as it was. */
  destroy(): void;
}

const HOPPING = 'is-hopping';
const BLINKING = 'is-blinking';
const BLINKING_TWICE = 'is-blinking-twice';
const SPARKLING = 'is-sparkling';

/** Removes and re-adds a class with a reflow in between, so its CSS animation plays again from the start. */
function restartClass(element: HTMLElement, add: string, ...remove: string[]) {
  element.classList.remove(add, ...remove);
  void element.getBoundingClientRect();
  element.classList.add(add);
}

/**
 * Brings one Kip to life: he follows the pointer and the scroll, blinks, hops when tapped and plays an idle
 * gesture every few seconds while he is on screen. Everything runs on the DOM directly, one animation frame
 * at a time, and the loop sleeps whenever nothing moves.
 */
export function createKipEngine(
  pose: KipPose,
  elements: KipElements,
  onMotion: (motion: KipMotion) => void,
): KipEngine {
  const { stage, glow, kip, move, hop } = elements;
  const config = RIGS[pose];
  const scene = SCENE_MOTION[pose];
  const artwork = ARTWORK[pose];
  const names = gestureNames(config);
  const section = stage.closest('section') ?? stage;

  const art = kip.querySelector('.kip__art');
  const skin = art ? Array.from(art.querySelectorAll<SVGPathElement>('.kip__skin path')) : [];
  const boneNames = Object.keys(config.bones);
  const rig = createRig(
    skin.map((element) => ({
      d: element.getAttribute('d') ?? '',
      classes: Array.from(element.classList),
      skins: Object.fromEntries(boneNames.map((name) => [name, element.getAttribute(`data-w-${name}`)])),
    })),
    config.bones,
  );
  const bent = skin.map(() => false);

  const eyes = (art ? Array.from(art.querySelectorAll<SVGGElement>('.eye')) : []).map((element) => {
    const x = Number(element.dataset.x);
    const y = Number(element.dataset.y);
    return { element, x, y, shift: rig.anchor(x, y) };
  });
  // The point his eyes look out from: midway between them.
  const eyeX = eyes.length ? eyes.reduce((sum, eye) => sum + eye.x, 0) / eyes.length : artwork.width / 2;
  const eyeY = eyes.length ? eyes.reduce((sum, eye) => sum + eye.y, 0) / eyes.length : artwork.height / 2;

  const crown = kip.querySelector<HTMLElement>('.kip__crown-move');
  const crownLine = crown?.querySelector('.k-line')?.getAttribute('d');
  // The floating crown leans with his body, about its own middle.
  const crownLean = crownLine ? rig.anchor(...centreOf(pathBounds(parsePath(crownLine))), ['sway']) : null;
  const spring = createCrownSpring();

  const motionQuery = typeof window.matchMedia === 'function' ? window.matchMedia(media.reducedMotion) : null;
  const reduced = () => motionQuery?.matches ?? false;

  const layout = { sectionHeight: 1, unit: 1, cx: 0, cy: 0, ex: 0, ey: 0 };
  const follow = { nx: 0, ny: 0, lx: 0, ly: 0, p: 0 };
  const pointer = { x: 0, y: 0, active: false };

  let destroyed = false;
  let visible = false;
  let onStage = false;
  let primed = false;
  let gesture: { compiled: CompiledGesture; start: number } | null = null;
  let queue: KipGesture[] = [];
  let lastGesture: KipGesture | undefined;
  let gestureTimer = 0;
  let blinkTimer = 0;
  let releaseTimer = 0;
  let frameId = 0;
  let lastTime = 0;
  let lastScrollY = window.scrollY;
  let velocity = 0;

  const measure = () => {
    const scrollY = window.scrollY;
    const box = stage.getBoundingClientRect();
    // Layout position, so the transforms on Kip himself do not count.
    const left = box.left + kip.offsetLeft;
    const top = box.top + scrollY + kip.offsetTop;
    const width = kip.offsetWidth || 1;
    layout.sectionHeight = section.getBoundingClientRect().height || 1;
    layout.unit = width / artwork.width;
    layout.cx = left + width / 2;
    layout.cy = top + kip.offsetHeight / 2;
    layout.ex = left + eyeX * layout.unit;
    layout.ey = top + eyeY * layout.unit;
  };

  const wake = () => {
    if (frameId || destroyed || reduced()) return;
    lastTime = 0;
    frameId = requestAnimationFrame(frame);
  };

  const play = (name: KipGesture) => {
    const definition = config.gestures[name];
    if (!definition || gesture || !visible || destroyed || reduced()) return false;
    gesture = { compiled: compileGesture(definition), start: 0 };
    if (definition.sparkle) restartClass(kip, SPARKLING);
    window.clearTimeout(gestureTimer);
    gestureTimer = 0;
    wake();
    return true;
  };

  const schedule = (delay: number) => {
    window.clearTimeout(gestureTimer);
    gestureTimer = 0;
    if (!onStage || destroyed || document.hidden || reduced()) return;
    gestureTimer = window.setTimeout(() => {
      gestureTimer = 0;
      const next = nextGesture(queue, lastGesture, names);
      queue = next.queue;
      lastGesture = next.gesture;
      if (!next.gesture || !play(next.gesture)) schedule(1500);
    }, delay);
  };

  const poseAt = (now: number): Pose => {
    if (!gesture) return REST_POSE;
    if (!gesture.start) gesture.start = now;
    const current = gesturePoseAt(gesture.compiled, (now - gesture.start) / 1000);
    if (current) return current;
    gesture = null;
    kip.classList.remove(SPARKLING);
    schedule(2800 + Math.random() * 2600);
    return REST_POSE;
  };

  const bend = (current: Pose) => {
    rig.bend(current).forEach((d, index) => {
      const element = skin[index];
      if (!element) return;
      if (d === null) {
        if (bent[index]) element.setAttribute('d', rig.source(index));
        bent[index] = false;
        return;
      }
      element.setAttribute('d', d);
      bent[index] = true;
    });
  };

  // The crown floats, so it trails behind his lean and lifts while the page is moving. In drawing units.
  const stepCrown = (target: HTMLElement, dt: number, current: Pose) => {
    const extra = current.crown ?? {};
    const lean = crownLean ? crownLean(current) : REST_SHIFT;
    const moving = stepCrownSpring(spring, crownTarget(follow.nx, velocity, lean), dt);
    const x = (spring.x + (extra.x ?? 0)) * layout.unit;
    const y = (spring.y + (extra.y ?? 0)) * layout.unit;
    target.style.transform = `translate3d(${px(x)}, ${px(y)}, 0) rotate(${deg(spring.r + (extra.r ?? 0))})`;
    return moving;
  };

  /** Moves Kip for one frame. Returns true while anything is still on its way somewhere. */
  const step = (now: number, dt: number, scrollY: number) => {
    const viewWidth = window.innerWidth;
    const viewHeight = window.innerHeight;
    let nx = 0;
    let ny = 0;
    let lx = 0;
    let ly = 0;
    if (pointer.active) {
      ({ nx, ny, lx, ly } = aim({
        pointerX: pointer.x,
        pointerY: pointer.y + scrollY,
        cx: layout.cx,
        cy: layout.cy,
        ex: layout.ex,
        ey: layout.ey,
        viewWidth,
        viewHeight,
        look: config.look,
      }));
    }
    const p = scene.progress({ scrollY, viewHeight, sectionHeight: layout.sectionHeight, cy: layout.cy });

    if (!primed) {
      // First frame on screen: start at the scroll position instead of sliding to it.
      follow.p = p;
      primed = true;
    }

    const lean = followFactor(7, dt);
    const eyesFollow = followFactor(12, dt);
    follow.nx += (nx - follow.nx) * lean;
    follow.ny += (ny - follow.ny) * lean;
    follow.lx += (lx - follow.lx) * eyesFollow;
    follow.ly += (ly - follow.ly) * eyesFollow;
    follow.p += (p - follow.p) * followFactor(14, dt);

    const current = poseAt(now);

    let busy =
      current !== REST_POSE ||
      Math.abs(nx - follow.nx) > 0.002 ||
      Math.abs(ny - follow.ny) > 0.002 ||
      Math.abs(lx - follow.lx) > 0.03 ||
      Math.abs(ly - follow.ly) > 0.03 ||
      Math.abs(p - follow.p) > 0.0005;

    const transforms = scene.transforms(follow);
    move.style.transform = transforms.move;
    glow.style.transform = transforms.glow;
    onMotion({ x: follow.nx, y: follow.ny, progress: follow.p });
    bend(current);

    // Eyes: where the pointer is, plus what the gesture asks for, kept inside the face.
    const look = current.look ?? {};
    const [ex, ey] = limitLook(follow.lx + (look.x ?? 0), follow.ly + (look.y ?? 0), config.look);
    for (const eye of eyes) {
      const shift = eye.shift(current);
      eye.element.style.transform = `translate(${px(ex + shift.x)}, ${px(ey + shift.y)}) rotate(${deg(shift.r)})`;
    }
    const open = current.lids?.open;
    if (open === undefined) kip.style.removeProperty('--open');
    else kip.style.setProperty('--open', open.toFixed(3));

    if (crown) busy = stepCrown(crown, dt, current) || busy;
    return busy;
  };

  function frame(now: number) {
    frameId = 0;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
    lastTime = now;
    const scrollY = window.scrollY;
    velocity += ((scrollY - lastScrollY) / dt - velocity) * followFactor(12, dt);
    lastScrollY = scrollY;

    let busy = Math.abs(velocity) > 1;
    if (visible) busy = step(now, dt, scrollY) || busy;
    if (busy) frameId = requestAnimationFrame(frame);
  }

  const blink = (twice: boolean) => {
    restartClass(kip, twice ? BLINKING_TWICE : BLINKING, BLINKING, BLINKING_TWICE);
  };

  const scheduleBlink = () => {
    blinkTimer = window.setTimeout(
      () => {
        if (visible && !gesture && !document.hidden && !reduced()) blink(Math.random() < 0.18);
        scheduleBlink();
      },
      2400 + Math.random() * 4200,
    );
  };

  const onTap = () => {
    if (reduced()) return;
    restartClass(hop, HOPPING);
    if (config.tapGesture) play(config.tapGesture);
    else blink(false);
    if (crown) kickCrown(spring);
    wake();
  };

  /** Back to the drawing as authored: no gesture, no transforms, nothing scheduled. */
  const reset = () => {
    cancelAnimationFrame(frameId);
    frameId = 0;
    window.clearTimeout(gestureTimer);
    gestureTimer = 0;
    gesture = null;
    bend(REST_POSE);
    kip.classList.remove(SPARKLING);
    kip.style.removeProperty('--open');
    for (const element of [move, glow, crown, ...eyes.map((eye) => eye.element)]) {
      if (element) element.style.transform = '';
    }
    primed = false;
  };

  const trackPointer = (event: PointerEvent) => {
    window.clearTimeout(releaseTimer);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    wake();
  };

  const releasePointer = () => {
    pointer.active = false;
    wake();
  };

  // A finger does not hover, so after a touch he looks at it for a moment and then back.
  const releaseTouch = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') return;
    window.clearTimeout(releaseTimer);
    releaseTimer = window.setTimeout(releasePointer, 1200);
  };

  const remeasure = () => {
    measure();
    wake();
  };

  const onVisibility = () => {
    schedule(1200);
  };

  const onMotionPreference = () => {
    if (reduced()) {
      reset();
      onMotion({ x: 0, y: 0, progress: 0 });
      return;
    }
    schedule(1200);
    wake();
  };

  const root = document.documentElement;
  const passive = { passive: true } as const;
  window.addEventListener('pointermove', trackPointer, passive);
  window.addEventListener('pointerdown', trackPointer, passive);
  window.addEventListener('pointerup', releaseTouch, passive);
  window.addEventListener('pointercancel', releaseTouch, passive);
  root.addEventListener('mouseleave', releasePointer);
  window.addEventListener('blur', releasePointer);
  window.addEventListener('scroll', wake, passive);
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  document.addEventListener('visibilitychange', onVisibility);
  kip.addEventListener('pointerdown', onTap);
  motionQuery?.addEventListener('change', onMotionPreference);
  // Web fonts move the layout once they load. jsdom has no FontFaceSet.
  if ('fonts' in document) {
    void document.fonts.ready.then(() => {
      if (!destroyed) remeasure();
    });
  }

  const observers: IntersectionObserver[] = [];
  if ('IntersectionObserver' in window) {
    const nearby = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible = entry.isIntersecting;
          if (!visible) primed = false;
        }
        remeasure();
      },
      { rootMargin: '25% 0px' },
    );
    // Gestures only play while at least half of him is on screen.
    const halfOnScreen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const showing = entry.intersectionRatio >= 0.5;
          if (showing === onStage) continue;
          onStage = showing;
          schedule(lastGesture ? 1200 : config.firstGesture);
        }
      },
      { threshold: 0.5 },
    );
    nearby.observe(section);
    halfOnScreen.observe(stage);
    observers.push(nearby, halfOnScreen);
  } else {
    visible = true;
    onStage = true;
    schedule(config.firstGesture);
  }

  scheduleBlink();
  measure();
  wake();

  return {
    play,
    dropCrown: () => {
      if (!crown || destroyed || reduced()) return;
      dropCrown(spring);
      wake();
    },
    destroy: () => {
      if (destroyed) return;
      reset();
      destroyed = true;
      window.clearTimeout(blinkTimer);
      window.clearTimeout(releaseTimer);
      blinkTimer = 0;
      releaseTimer = 0;
      for (const observer of observers) observer.disconnect();
      window.removeEventListener('pointermove', trackPointer);
      window.removeEventListener('pointerdown', trackPointer);
      window.removeEventListener('pointerup', releaseTouch);
      window.removeEventListener('pointercancel', releaseTouch);
      root.removeEventListener('mouseleave', releasePointer);
      window.removeEventListener('blur', releasePointer);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', remeasure);
      window.removeEventListener('load', remeasure);
      document.removeEventListener('visibilitychange', onVisibility);
      kip.removeEventListener('pointerdown', onTap);
      motionQuery?.removeEventListener('change', onMotionPreference);
      kip.classList.remove(HOPPING, BLINKING, BLINKING_TWICE);
      hop.classList.remove(HOPPING);
    },
  };
}
