(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const smooth = (value) => {
    const t = clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /*
    Kip's rigs. He is drawn with plain vector paths, so the script can bend the drawing itself.
    A rig is a few bones. Each bone has a pivot and carries part of the drawing. `ramp` fades its hold in
    along a line (from x, y to x, y) and `only` gives it whole paths with that class. A bone with neither
    reads its hold from the `data-w-<bone>` attribute of each path, one character per point, which comes
    with the artwork in index.html. All positions are in the drawing's own units.

    A gesture is a set of tracks, each a list of [seconds, value, ease] stops. Bones take r (degrees),
    x and y. `look` shifts the eyes, `lids.open` closes them, `crown` adds to the floating crown.
    Every track starts and ends at rest, so gestures layer on top of the scroll and pointer motion.
  */
  const RIGS = {
    greeting: {
      look: 13,
      firstGesture: 2400,
      tapGesture: 'tip',
      bones: {
        sway: { pivot: [410, 962], ramp: [0, 930, 0, 260] },
        // The raised arm, held along the collar.
        arm: { pivot: [158, 360] },
        // The hand and the crown in it, turning about the middle of the hand.
        hand: { pivot: [93, 221] },
        face: { only: 'k-blush' },
      },
      gestures: {
        // He lifts the crown and tips it back, eyes closed for a moment.
        tip: {
          duration: 1.5,
          tracks: {
            'arm.y': [[0, 0], [0.28, -15, 'out'], [0.66, -14], [1, 3], [1.26, -1], [1.5, 0]],
            'hand.r': [[0.04, 0], [0.32, -13, 'out'], [0.68, -12], [1.02, 2.4], [1.28, -0.8], [1.5, 0]],
            'sway.r': [[0, 0], [0.3, 1.4], [0.7, 1.2], [1.1, -0.4], [1.5, 0]],
            'lids.open': [[0.14, 1], [0.26, 0.1], [0.66, 0.1], [0.8, 1]],
          },
        },
        // A look across at the headline.
        glance: {
          duration: 1.9,
          tracks: {
            'look.x': [[0, 0], [0.22, -15, 'out'], [1.25, -15], [1.6, 0]],
            'look.y': [[0, 0], [0.22, 4, 'out'], [1.25, 4], [1.6, 0]],
            'face.x': [[0, 0], [0.3, -7, 'out'], [1.25, -7], [1.7, 0]],
            'sway.r': [[0, 0], [0.4, -1.6], [1.25, -1.6], [1.9, 0]],
            'hand.r': [[0.1, 0], [0.5, -3], [1.3, -2.4], [1.9, 0]],
            'lids.open': [[0.68, 1], [0.76, 0.1], [0.84, 1]],
          },
        },
        // A side-to-side wiggle; the crown follows a beat late.
        wiggle: {
          duration: 1.5,
          tracks: {
            'sway.r': [[0, 0], [0.2, 3.2], [0.5, -3.2], [0.8, 2.2], [1.08, -1.2], [1.5, 0]],
            'arm.r': [[0.08, 0], [0.3, -2.2], [0.6, 1.6], [0.9, -1.4], [1.2, 0.6], [1.5, 0]],
            'hand.r': [[0.1, 0], [0.36, -7], [0.66, 2.4], [0.96, -4], [1.24, 1.2], [1.5, 0]],
          },
        },
      },
    },
    champion: {
      look: 11,
      firstGesture: 1700,
      bones: {
        sway: { pivot: [520, 1140], ramp: [0, 1100, 0, 350] },
        // The raised arm, held along the collar.
        arm: { pivot: [735, 400] },
        // The hand and the card in it, turning about the middle of the hand.
        hand: { pivot: [846, 275] },
        face: { only: 'k-blush' },
      },
      gestures: {
        // He shows the winning card off.
        flourish: {
          duration: 1.6,
          sparkle: true,
          tracks: {
            'arm.r': [[0, 0], [0.22, 3], [0.5, -4.5], [0.8, 3], [1.08, -2], [1.35, 0.8], [1.6, 0]],
            'arm.y': [[0, 0], [0.3, -10, 'out'], [1.1, -8], [1.6, 0]],
            'hand.r': [[0.1, 0], [0.35, 8], [0.62, -11], [0.92, 6], [1.2, -3], [1.5, 0]],
            'sway.r': [[0, 0], [0.5, -1.2], [1.1, 0.6], [1.6, 0]],
          },
        },
        // The crown hops and turns once in the air.
        crown: {
          duration: 1.25,
          tracks: {
            'crown.y': [[0, 0], [0.12, 10], [0.5, -92, 'out'], [0.9, 0, 'in'], [1, 7], [1.15, 0]],
            'crown.r': [[0.1, 0], [0.92, 360]],
            'look.x': [[0, 0], [0.25, -9], [0.85, -9], [1.2, 0]],
            'look.y': [[0, 0], [0.25, -5], [0.85, -5], [1.2, 0]],
            'sway.r': [[0, 0], [0.12, 0.8], [0.5, -1], [1.25, 0]],
          },
        },
        // A side-to-side wiggle; the card follows a beat late.
        wiggle: {
          duration: 1.5,
          tracks: {
            'sway.r': [[0, 0], [0.2, 2.6], [0.5, -2.6], [0.8, 1.8], [1.08, -1], [1.5, 0]],
            'arm.r': [[0.08, 0], [0.3, 2], [0.6, -2], [0.9, 1.4], [1.2, -0.6], [1.5, 0]],
            'hand.r': [[0.1, 0], [0.36, 6], [0.66, -6], [0.96, 4], [1.24, -1.6], [1.5, 0]],
          },
        },
        // A look down at you, then back up to the card.
        glance: {
          duration: 1.8,
          tracks: {
            'look.x': [[0, 0], [0.22, 3, 'out'], [1.15, 3], [1.5, 0]],
            'look.y': [[0, 0], [0.22, 13, 'out'], [1.15, 13], [1.5, 0]],
            'hand.r': [[0.2, 0], [0.6, 4], [1.2, 3], [1.8, 0]],
            'lids.open': [[0.62, 1], [0.7, 0.1], [0.78, 1]],
          },
        },
      },
    },
  };

  initTheme();
  initPlaceholderLinks();
  initCopyButtons();
  initReveals();
  initKip();

  function initTheme() {
    const toggle = $('.theme-toggle');
    const themeColor = $('meta[name="theme-color"]');
    if (!toggle) return;

    const apply = (theme) => {
      root.dataset.theme = theme;
      toggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
      if (themeColor) themeColor.content = theme === 'light' ? '#f6f5f2' : '#141416';
    };

    apply(root.dataset.theme === 'light' ? 'light' : 'dark');

    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem('rp-theme', next);
      } catch (error) {
        // Private browsing can block storage; the theme still switches for this visit.
      }
      if (document.startViewTransition && !reducedMotion.matches) {
        document.startViewTransition(() => apply(next));
      } else {
        apply(next);
      }
    });
  }

  // Sign-in and sign-up do not exist yet, so these links stay in place.
  function initPlaceholderLinks() {
    $$('[data-placeholder-link]').forEach((link) => {
      link.addEventListener('click', (event) => event.preventDefault());
    });
  }

  function initCopyButtons() {
    const status = $('#status');
    const champion = $('.kip--champion');
    const timers = new WeakMap();

    const announce = (message) => {
      if (!status) return;
      status.textContent = '';
      requestAnimationFrame(() => {
        status.textContent = message;
      });
    };

    const writeClipboard = async (value) => {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch (error) {
        // Fall through to the selection-based copy below.
      }
      try {
        const field = document.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', '');
        field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        return copied;
      } catch (error) {
        return false;
      }
    };

    const flash = (button, message, done) => {
      const label = $('.btn__label', button);
      if (!button.dataset.label) button.dataset.label = label.textContent;
      // Hold the width so the row does not shift when the label changes.
      button.style.minWidth = `${button.getBoundingClientRect().width}px`;
      label.textContent = message;
      button.classList.toggle('is-copied', done);
      clearTimeout(timers.get(button));
      timers.set(
        button,
        setTimeout(() => {
          label.textContent = button.dataset.label;
          button.classList.remove('is-copied');
          button.style.minWidth = '';
        }, 1800),
      );
    };

    $$('[data-copy]').forEach((button) => {
      button.addEventListener('click', async () => {
        if (await writeClipboard(button.dataset.copy)) {
          flash(button, 'Copied', true);
          announce('Deck link copied.');
          // Kip celebrates a shared deck, if he is on screen.
          if (champion) champion.dispatchEvent(new CustomEvent('kip:play', { detail: 'flourish' }));
        } else {
          flash(button, 'Copy failed', false);
          announce('The link could not be copied. Select it and copy it by hand.');
        }
      });
    });

    // The real button opens the deck in Clash Royale. Here it only shows the feedback.
    $$('[data-demo-copy]').forEach((button) => {
      button.addEventListener('click', () => {
        flash(button, 'Copied', true);
        announce('Copied. In the app this opens the deck in Clash Royale.');
        const cards = $('.cards');
        if (!cards) return;
        cards.classList.remove('is-waving');
        void cards.offsetWidth;
        cards.classList.add('is-waving');
      });
    });
  }

  function initReveals() {
    const targets = $$('[data-reveal]');
    if (!targets.length || !('IntersectionObserver' in window)) return;

    $$('[data-reveal="group"]').forEach((group) => {
      Array.from(group.children).forEach((child, index) => child.style.setProperty('--i', index));
    });

    // Anything already on screen, or above it after a restored scroll position, is shown as is.
    const fold = window.innerHeight * 0.92;
    const pending = targets.filter((target) => {
      if (target.getBoundingClientRect().top >= fold) return true;
      target.classList.add('is-in');
      return false;
    });

    root.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          entry.target.dispatchEvent(new CustomEvent('reveal'));
          observer.unobserve(entry.target);
        });
      },
      // The huge top margin counts everything above the screen as seen, so a jump to a later section leaves nothing hidden behind it.
      { threshold: 0, rootMargin: '100000px 0px -12% 0px' },
    );
    pending.forEach((target) => observer.observe(target));
  }

  // Reads the paths of one drawing and returns the functions that bend it.
  function createRig(art, bones) {
    const names = Object.keys(bones);
    const LEVELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

    const alongRamp = ([ax, ay, bx, by], x, y) => {
      const dx = bx - ax;
      const dy = by - ay;
      return smooth(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
    };

    // The artwork uses absolute M, C and Z commands only.
    const paths = $$('.kip__skin path', art).map((element) => {
      const source = element.getAttribute('d');
      const shape = [];
      const base = [];
      source.replace(/([MCZ])([^MCZ]*)/g, (match, command, values) => {
        shape.push(command);
        if (values.trim()) base.push(...values.trim().split(/[\s,]+/).map(Number));
        return match;
      });
      const weights = names.map((name) => {
        const bone = bones[name];
        if (bone.only) return element.classList.contains(bone.only) ? 1 : null;
        const list = new Float32Array(base.length / 2);
        if (bone.ramp) {
          for (let i = 0; i < list.length; i += 1) list[i] = alongRamp(bone.ramp, base[2 * i], base[2 * i + 1]);
        } else {
          const skin = element.getAttribute(`data-w-${name}`);
          if (!skin || skin.length !== list.length) return null;
          for (let i = 0; i < list.length; i += 1) list[i] = LEVELS.indexOf(skin[i]) / 63;
        }
        return list.some((weight) => weight > 0) ? list : null;
      });
      return { element, source, shape, base, weights, bent: false };
    });

    const moves = (pose) =>
      names
        .map((name, index) => {
          const move = pose[name];
          if (!move || !(move.r || move.x || move.y)) return null;
          const angle = ((move.r || 0) * Math.PI) / 180;
          const [px, py] = bones[name].pivot || [0, 0];
          return { index, px, py, cos: Math.cos(angle) - 1, sin: Math.sin(angle), x: move.x || 0, y: move.y || 0, r: move.r || 0 };
        })
        .filter(Boolean);

    const bend = (pose) => {
      const active = moves(pose);
      paths.forEach((path) => {
        const pulling = active.filter((move) => path.weights[move.index] !== null);
        if (!pulling.length) {
          if (path.bent) path.element.setAttribute('d', path.source);
          path.bent = false;
          return;
        }
        const { base, shape } = path;
        let data = '';
        let at = 0;
        for (let s = 0; s < shape.length; s += 1) {
          const command = shape[s];
          const count = command === 'M' ? 1 : command === 'C' ? 3 : 0;
          data += command;
          for (let n = 0; n < count; n += 1, at += 2) {
            const x = base[at];
            const y = base[at + 1];
            let dx = 0;
            let dy = 0;
            for (let m = 0; m < pulling.length; m += 1) {
              const move = pulling[m];
              const weights = path.weights[move.index];
              const weight = weights === 1 ? 1 : weights[at >> 1];
              if (!weight) continue;
              const rx = x - move.px;
              const ry = y - move.py;
              dx += weight * (rx * move.cos - ry * move.sin + move.x);
              dy += weight * (rx * move.sin + ry * move.cos + move.y);
            }
            data += `${n ? ' ' : ''}${Math.round((x + dx) * 10) / 10} ${Math.round((y + dy) * 10) / 10}`;
          }
        }
        path.element.setAttribute('d', data);
        path.bent = true;
      });
    };

    // For things that ride on the drawing without being part of a path: his eyes, and the floating crown.
    // They sit on his head, so they follow the bones that carry all of it, or only the ones named.
    const anchor = (x, y, only) => {
      const weights = names.map((name) => {
        const bone = bones[name];
        if (only && !only.includes(name)) return 0;
        if (bone.only) return 1;
        return bone.ramp ? alongRamp(bone.ramp, x, y) : 0;
      });
      return (pose) => {
        const shift = { x: 0, y: 0, r: 0 };
        moves(pose).forEach((move) => {
          const weight = weights[move.index];
          const rx = x - move.px;
          const ry = y - move.py;
          shift.x += weight * (rx * move.cos - ry * move.sin + move.x);
          shift.y += weight * (rx * move.sin + ry * move.cos + move.y);
          shift.r += weight * move.r;
        });
        return shift;
      };
    };

    return { bend, anchor };
  }

  // Kip reacts to scrolling and to the pointer, and every few seconds he does something on his own.
  function initKip() {
    const px = (value) => `${value.toFixed(2)}px`;
    const deg = (value) => `${value.toFixed(3)}deg`;
    const REST = {};
    const REST_SHIFT = { x: 0, y: 0, r: 0 };
    const EASE = {
      in: (t) => t * t * t,
      out: (t) => 1 - (1 - t) ** 3,
    };

    const scenes = [
      {
        name: 'greeting',
        section: $('#hero'),
        stage: $('.hero__stage'),
        kip: $('.kip--greeting'),
        glow: $('.hero__glow'),
        stars: $('.hero__stars'),
        progress: (scene, scrollY) => clamp(scrollY / scene.height, 0, 1),
        render(scene) {
          const { nx, ny, p } = scene;
          // He bows a little deeper as the page scrolls away.
          scene.move.style.transform = `translate3d(${px(nx * 10)}, ${px(ny * 6 + p * 30)}, 0) rotate(${deg(nx * 1.6 - p * 5)})`;
          scene.stars.style.transform = `translate3d(${px(nx * -8)}, ${px(ny * -5 + p * 90)}, 0)`;
          scene.glow.style.transform = `translate3d(${px(nx * 16)}, ${px(ny * 10 + p * 50)}, 0) scale(${(1 + p * 0.12).toFixed(4)})`;
        },
      },
      {
        name: 'champion',
        section: $('#share'),
        stage: $('.share__stage'),
        kip: $('.kip--champion'),
        glow: $('.share__glow'),
        crown: $('.kip__crown-move'),
        // 1 when he is a full screen below the middle, 0 at the middle, -1 a full screen above.
        progress: (scene, scrollY, viewHeight) => clamp((scene.cy - scrollY - viewHeight / 2) / viewHeight, -1, 1),
        render(scene) {
          const { nx, ny, p } = scene;
          scene.move.style.transform = `translate3d(${px(nx * 12)}, ${px(ny * 7 + p * 36)}, 0) rotate(${deg(nx * 2.2 + p * 4)})`;
          scene.glow.style.transform = `translate3d(${px(nx * -14)}, ${px(ny * -9)}, 0) scale(${(1 - Math.abs(p) * 0.18).toFixed(4)})`;
        },
      },
    ].filter((scene) => scene.section && scene.stage && scene.kip && $('.kip__art', scene.kip));

    if (!scenes.length) return;

    scenes.forEach((scene) => {
      const art = $('.kip__art', scene.kip);
      const config = RIGS[scene.name];
      const rig = createRig(art, config.bones);
      const eyes = $$('.eye', art).map((element) => ({
        element,
        x: Number(element.dataset.x),
        y: Number(element.dataset.y),
        shift: rig.anchor(Number(element.dataset.x), Number(element.dataset.y)),
      }));
      const crownLine = scene.crown && $('.k-line', scene.crown);
      Object.assign(scene, {
        config,
        rig,
        eyes,
        viewWidth: art.viewBox.baseVal.width,
        // The floating crown leans with his body.
        crownLean: crownLine ? rig.anchor(...centreOf(crownLine), ['sway']) : null,
        // The point his eyes look out from: midway between them.
        eyeX: eyes.reduce((sum, eye) => sum + eye.x, 0) / eyes.length,
        eyeY: eyes.reduce((sum, eye) => sum + eye.y, 0) / eyes.length,
        move: $('.kip__move', scene.kip),
        hop: $('.kip__hop', scene.kip),
        visible: false,
        onStage: false,
        nx: 0,
        ny: 0,
        lx: 0,
        ly: 0,
        p: 0,
        primed: false,
        gesture: null,
        queue: [],
        timer: 0,
        spring: { x: 0, vx: 0, y: 0, vy: 0, r: 0, vr: 0 },
      });
    });

    const pointer = { x: 0, y: 0, active: false };
    let frameId = 0;
    let lastTime = 0;
    let lastScrollY = window.scrollY;
    let velocity = 0;
    let releaseTimer = 0;

    const measure = () => {
      const scrollY = window.scrollY;
      scenes.forEach((scene) => {
        const stage = scene.stage.getBoundingClientRect();
        // Layout position, so the transforms on Kip himself do not count.
        const left = stage.left + scene.kip.offsetLeft;
        const top = stage.top + scrollY + scene.kip.offsetTop;
        const width = scene.kip.offsetWidth || 1;
        scene.height = scene.section.getBoundingClientRect().height || 1;
        scene.unit = width / scene.viewWidth;
        scene.cx = left + width / 2;
        scene.cy = top + scene.kip.offsetHeight / 2;
        scene.ex = left + scene.eyeX * scene.unit;
        scene.ey = top + scene.eyeY * scene.unit;
      });
    };

    const wake = () => {
      if (frameId || reducedMotion.matches) return;
      lastTime = 0;
      frameId = requestAnimationFrame(frame);
    };

    const sample = (stops, time) => {
      if (time <= stops[0][0]) return stops[0][1];
      for (let i = 1; i < stops.length; i += 1) {
        const [end, value, ease] = stops[i];
        if (time <= end) {
          const [start, from] = stops[i - 1];
          const t = (time - start) / (end - start);
          return from + (value - from) * (EASE[ease] || smooth)(t);
        }
      }
      return stops[stops.length - 1][1];
    };

    const play = (scene, gesture) => {
      const definition = typeof gesture === 'string' ? scene.config.gestures[gesture] : gesture;
      if (!definition || !definition.tracks || scene.gesture || !scene.visible || reducedMotion.matches) return false;
      scene.gesture = {
        duration: definition.duration,
        start: 0,
        tracks: Object.entries(definition.tracks).map(([key, stops]) => {
          const [part, property] = key.split('.');
          return { part, property, stops };
        }),
      };
      if (definition.sparkle) {
        scene.kip.classList.remove('is-sparkling');
        void scene.kip.offsetWidth;
        scene.kip.classList.add('is-sparkling');
      }
      clearTimeout(scene.timer);
      scene.timer = 0;
      wake();
      return true;
    };

    // Works through the gestures in a shuffled order, never the same one twice in a row.
    const nextGesture = (scene) => {
      if (!scene.queue.length) {
        scene.queue = Object.keys(scene.config.gestures).sort(() => Math.random() - 0.5);
        if (scene.queue[0] === scene.lastGesture && scene.queue.length > 1) scene.queue.push(scene.queue.shift());
      }
      scene.lastGesture = scene.queue.shift();
      return scene.lastGesture;
    };

    const schedule = (scene, delay) => {
      clearTimeout(scene.timer);
      scene.timer = 0;
      if (!scene.onStage || document.hidden || reducedMotion.matches) return;
      scene.timer = setTimeout(() => {
        scene.timer = 0;
        if (!play(scene, nextGesture(scene))) schedule(scene, 1500);
      }, delay);
    };

    const poseAt = (scene, now) => {
      const gesture = scene.gesture;
      if (!gesture) return REST;
      if (!gesture.start) gesture.start = now;
      const time = (now - gesture.start) / 1000;
      if (time >= gesture.duration) {
        scene.gesture = null;
        scene.kip.classList.remove('is-sparkling');
        schedule(scene, 2800 + Math.random() * 2600);
        return REST;
      }
      const pose = {};
      gesture.tracks.forEach(({ part, property, stops }) => {
        pose[part] = pose[part] || {};
        pose[part][property] = sample(stops, time);
      });
      return pose;
    };

    function frame(now) {
      frameId = 0;
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      const scrollY = window.scrollY;
      const viewWidth = window.innerWidth;
      const viewHeight = window.innerHeight;
      velocity += ((scrollY - lastScrollY) / dt - velocity) * (1 - Math.exp(-12 * dt));
      lastScrollY = scrollY;

      const follow = 1 - Math.exp(-7 * dt);
      const followScroll = 1 - Math.exp(-14 * dt);
      const followEyes = 1 - Math.exp(-12 * dt);
      let busy = Math.abs(velocity) > 1;

      scenes.forEach((scene) => {
        if (!scene.visible) return;

        let nx = 0;
        let ny = 0;
        let lx = 0;
        let ly = 0;
        if (pointer.active) {
          nx = clamp((pointer.x - scene.cx) / (viewWidth / 2), -1, 1);
          ny = clamp((pointer.y + scrollY - scene.cy) / (viewHeight / 2), -1, 1);
          const dx = pointer.x - scene.ex;
          const dy = pointer.y + scrollY - scene.ey;
          const distance = Math.hypot(dx, dy) || 1;
          const reach = scene.config.look * (1 - Math.exp(-distance / 260));
          lx = (dx / distance) * reach;
          ly = (dy / distance) * reach;
        }
        const p = scene.progress(scene, scrollY, viewHeight);

        if (!scene.primed) {
          // First frame on screen: start at the scroll position instead of sliding to it.
          scene.p = p;
          scene.primed = true;
        }

        scene.nx += (nx - scene.nx) * follow;
        scene.ny += (ny - scene.ny) * follow;
        scene.lx += (lx - scene.lx) * followEyes;
        scene.ly += (ly - scene.ly) * followEyes;
        scene.p += (p - scene.p) * followScroll;

        const pose = poseAt(scene, now);

        busy =
          busy ||
          pose !== REST ||
          Math.abs(nx - scene.nx) > 0.002 ||
          Math.abs(ny - scene.ny) > 0.002 ||
          Math.abs(lx - scene.lx) > 0.03 ||
          Math.abs(ly - scene.ly) > 0.03 ||
          Math.abs(p - scene.p) > 0.0005;

        scene.render(scene);
        scene.rig.bend(pose);

        // Eyes: where the pointer is, plus what the gesture asks for, kept inside the face.
        const look = pose.look || REST;
        let ex = scene.lx + (look.x || 0);
        let ey = scene.ly + (look.y || 0);
        const stretch = Math.hypot(ex, ey) / (scene.config.look * 1.3);
        if (stretch > 1) {
          ex /= stretch;
          ey /= stretch;
        }
        scene.eyes.forEach((eye) => {
          const shift = eye.shift(pose);
          eye.element.style.transform = `translate(${px(ex + shift.x)}, ${px(ey + shift.y)}) rotate(${deg(shift.r)})`;
        });
        if (pose.lids) scene.kip.style.setProperty('--open', pose.lids.open.toFixed(3));
        else scene.kip.style.removeProperty('--open');

        if (scene.crown) busy = stepCrown(scene, dt, pose) || busy;
      });

      if (busy) frameId = requestAnimationFrame(frame);
    }

    // The crown floats, so it trails behind his lean and lifts while the page is moving. Worked out in drawing units.
    function stepCrown(scene, dt, pose) {
      const spring = scene.spring;
      const extra = pose.crown || REST;
      const lean = scene.crownLean ? scene.crownLean(pose) : REST_SHIFT;
      const targetX = scene.nx * -10 + lean.x;
      const targetY = clamp(-Math.abs(velocity) * 0.024, -48, 0) + lean.y;
      const targetR = scene.nx * -7 + clamp(velocity * 0.004, -8, 8) + lean.r;
      const steps = Math.max(1, Math.round(dt * 120));
      const h = dt / steps;
      for (let i = 0; i < steps; i += 1) {
        spring.vx += (-110 * (spring.x - targetX) - 9 * spring.vx) * h;
        spring.x += spring.vx * h;
        spring.vy += (-110 * (spring.y - targetY) - 9 * spring.vy) * h;
        spring.y += spring.vy * h;
        spring.vr += (-90 * (spring.r - targetR) - 8 * spring.vr) * h;
        spring.r += spring.vr * h;
      }
      const x = (spring.x + (extra.x || 0)) * scene.unit;
      const y = (spring.y + (extra.y || 0)) * scene.unit;
      scene.crown.style.transform = `translate3d(${px(x)}, ${px(y)}, 0) rotate(${deg(spring.r + (extra.r || 0))})`;
      return (
        Math.abs(spring.vx) + Math.abs(spring.vy) + Math.abs(spring.vr) > 0.8 ||
        Math.abs(spring.x - targetX) + Math.abs(spring.y - targetY) + Math.abs(spring.r - targetR) > 0.16
      );
    }

    // The middle of a shape, in drawing units.
    function centreOf(shape) {
      const box = shape.getBBox();
      return [box.x + box.width / 2, box.y + box.height / 2];
    }

    const blink = (scene, twice) => {
      scene.kip.classList.remove('is-blinking', 'is-blinking-twice');
      void scene.kip.offsetWidth;
      scene.kip.classList.add(twice ? 'is-blinking-twice' : 'is-blinking');
    };

    const scheduleBlink = (scene) => {
      setTimeout(() => {
        if (scene.visible && !scene.gesture && !document.hidden && !reducedMotion.matches) blink(scene, Math.random() < 0.18);
        scheduleBlink(scene);
      }, 2400 + Math.random() * 4200);
    };

    const hop = (scene) => {
      if (reducedMotion.matches) return;
      scene.hop.classList.remove('is-hopping');
      void scene.hop.offsetWidth;
      scene.hop.classList.add('is-hopping');
      if (scene.config.tapGesture) play(scene, scene.config.tapGesture);
      else blink(scene, false);
      if (scene.crown) {
        scene.spring.vy -= 1040;
        scene.spring.vr += 220;
      }
      wake();
    };

    const reset = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
      scenes.forEach((scene) => {
        clearTimeout(scene.timer);
        scene.timer = 0;
        scene.gesture = null;
        scene.rig.bend(REST);
        scene.kip.classList.remove('is-sparkling');
        scene.kip.style.removeProperty('--open');
        [scene.move, scene.glow, scene.stars, scene.crown, ...scene.eyes.map((eye) => eye.element)].forEach((element) => {
          if (element) element.style.transform = '';
        });
        scene.primed = false;
      });
    };

    const trackPointer = (event) => {
      clearTimeout(releaseTimer);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      wake();
    };

    const releasePointer = () => {
      pointer.active = false;
      wake();
    };

    window.addEventListener('pointermove', trackPointer, { passive: true });
    window.addEventListener('pointerdown', trackPointer, { passive: true });
    // A finger does not hover, so after a touch he looks at it for a moment and then back.
    const releaseTouch = (event) => {
      if (event.pointerType === 'mouse') return;
      clearTimeout(releaseTimer);
      releaseTimer = setTimeout(releasePointer, 1200);
    };
    window.addEventListener('pointerup', releaseTouch, { passive: true });
    window.addEventListener('pointercancel', releaseTouch, { passive: true });
    root.addEventListener('mouseleave', releasePointer);
    window.addEventListener('blur', releasePointer);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', () => {
      measure();
      wake();
    });
    window.addEventListener('load', () => {
      measure();
      wake();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measure();
        wake();
      });
    }
    document.addEventListener('visibilitychange', () => {
      scenes.forEach((scene) => schedule(scene, 1200));
    });

    if ('IntersectionObserver' in window) {
      const nearby = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const scene = scenes.find((candidate) => candidate.section === entry.target);
            scene.visible = entry.isIntersecting;
            if (!scene.visible) scene.primed = false;
          });
          measure();
          wake();
        },
        { rootMargin: '25% 0px' },
      );
      // Gestures only play while at least half of him is on screen.
      const onStage = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const scene = scenes.find((candidate) => candidate.stage === entry.target);
            const showing = entry.intersectionRatio >= 0.5;
            if (showing === scene.onStage) return;
            scene.onStage = showing;
            schedule(scene, scene.lastGesture ? 1200 : scene.config.firstGesture);
          });
        },
        { threshold: 0.5 },
      );
      scenes.forEach((scene) => {
        nearby.observe(scene.section);
        onStage.observe(scene.stage);
      });
    } else {
      scenes.forEach((scene) => {
        scene.visible = true;
        scene.onStage = true;
        schedule(scene, scene.config.firstGesture);
      });
    }

    scenes.forEach((scene) => {
      scene.kip.addEventListener('pointerdown', () => hop(scene));
      // Other parts of the page can ask for a gesture by name.
      scene.kip.addEventListener('kip:play', (event) => play(scene, event.detail));
      scheduleBlink(scene);
      // On his entrance the crown drops in from above and settles.
      scene.stage.addEventListener('reveal', () => {
        if (!scene.crown || reducedMotion.matches) return;
        scene.spring.y = -180;
        scene.spring.vy = 0;
        wake();
      });
    });

    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        reset();
        return;
      }
      scenes.forEach((scene) => schedule(scene, 1200));
      wake();
    });

    measure();
    wake();
  }
})();
