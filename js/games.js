/* ==========================================================================
   Drishti — All 7 Eye-Exercise Games, Minimalist SVG Icons & Routines
   Zero scores, zero win/loss, HiDPI responsive Canvas renderers.
   ========================================================================== */

export const CATEGORIES = {
  'far-focus': { id: 'far-focus', label: 'Far Focus' },
  'smooth-movement': { id: 'smooth-movement', label: 'Smooth Movement' },
  blinking: { id: 'blinking', label: 'Blinking & Moisture' },
  'deep-rest': { id: 'deep-rest', label: 'Deep Rest' },
};

const GAME_ICONS = {
  'horizon-shift': `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h22"/><path d="M7 20a7 7 0 0 1 14 0"/><path d="M14 5v3M6.2 9.2l2.1 2.1M21.8 9.2l-2.1 2.1"/><path d="M5 23.5h18" opacity="0.45"/></svg>`,
  'firefly-drift': `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14c0-3 2.5-5 5-5 3.5 0 4.5 10 8 10 2.5 0 4.5-2 4.5-5s-2-5-4.5-5c-3.5 0-4.5 10-8 10-2.5 0-5-2-5-5Z" opacity="0.75"/><circle cx="20" cy="9.5" r="2.6" fill="currentColor" stroke="none"/></svg>`,
  'lotus-blink': `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5c2.5 3.5 3.5 6.8 3.5 10 0 2.5-1.5 4.5-3.5 5.5-2-1-3.5-3-3.5-5.5 0-3.2 1-6.5 3.5-10Z"/><path d="M10.8 18.5C7 17.5 5 14.5 5 10.5c3.2.8 5.2 2.5 6 5.2"/><path d="M17.2 18.5c3.8-1 5.8-4 5.8-8-3.2.8-5.2 2.5-6 5.2"/><path d="M6 22.5c2.6 1 5.3 1.5 8 1.5s5.4-.5 8-1.5" opacity="0.55"/></svg>`,
  'starlight-compass': `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="14" r="9.5" stroke-dasharray="2.5 3.5" opacity="0.55"/><circle cx="14" cy="4.5" r="2" fill="currentColor" stroke="none"/><circle cx="23.5" cy="14" r="1.4" fill="currentColor" opacity="0.55" stroke="none"/><circle cx="14" cy="23.5" r="1.4" fill="currentColor" opacity="0.55" stroke="none"/><circle cx="4.5" cy="14" r="1.4" fill="currentColor" opacity="0.55" stroke="none"/><path d="M14 10v8M10 14h8" opacity="0.6"/></svg>`,
  'depth-weaver': `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="14" cy="14" r="10" opacity="0.35"/><circle cx="14" cy="14" r="6" opacity="0.7"/><circle cx="14" cy="14" r="2.2" fill="currentColor" stroke="none"/></svg>`,
  'peripheral-bloom': `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="14" cy="14" r="3" fill="currentColor" stroke="none"/><circle cx="5.5" cy="8.5" r="2.3" opacity="0.65"/><circle cx="22.5" cy="8.5" r="2.3" opacity="0.65"/><circle cx="5.5" cy="19.5" r="2.3" opacity="0.65"/><circle cx="22.5" cy="19.5" r="2.3" opacity="0.65"/><circle cx="14" cy="14" r="9.5" opacity="0.22"/></svg>`,
  'warm-palming': `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 14C7.5 9.5 10.8 7.5 14 7.5s6.5 2 9.5 6.5" opacity="0.45"/><path d="M6.5 16c2 2.4 4.5 3.6 7.5 3.6s5.5-1.2 7.5-3.6"/><path d="M10.5 21.5a4 4 0 0 0 7 0" opacity="0.6"/></svg>`,
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function fireOnce(state, key, fn) {
  if (!state.fired.has(key)) {
    state.fired.add(key);
    fn();
  }
}

function getPalette(isLight) {
  if (isLight) {
    return {
      bg: '#f5f1e8',
      bgDeep: '#ebe4d6',
      surface: '#fcfaf4',
      primary: '#3b7d64',
      primaryRgb: '59, 125, 100',
      accent: '#c07f30',
      accentRgb: '192, 127, 48',
      lavender: '#6f5ca4',
      lavenderRgb: '111, 92, 164',
      mistRgb: '82, 134, 150',
      text: '#1e2421',
      textRgb: '30, 36, 33',
      hillBack: '#cbd7cd',
      hillMid: '#b5c7ba',
      hillFront: '#9ab4a2',
      waterTop: '#dde5df',
      waterBottom: '#c9d7cf',
    };
  }
  return {
    bg: '#101514',
    bgDeep: '#090d0c',
    surface: '#18201e',
    primary: '#7ec4a8',
    primaryRgb: '126, 196, 168',
    accent: '#e6b87d',
    accentRgb: '230, 184, 125',
    lavender: '#b7a9dc',
    lavenderRgb: '183, 169, 220',
    mistRgb: '136, 194, 206',
    text: '#e9efea',
    textRgb: '233, 239, 234',
    hillBack: '#1b2b27',
    hillMid: '#152320',
    hillFront: '#101a18',
    waterTop: '#131d1b',
    waterBottom: '#0b1211',
  };
}

function generateStars(count = 42, seed = 1337) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: rand(),
      y: rand(),
      r: 0.7 + rand() * 1.5,
      phase: rand() * Math.PI * 2,
      speed: 0.5 + rand() * 0.9,
      alpha: 0.16 + rand() * 0.42,
    });
  }
  return stars;
}

function drawProgressArc(ctx, cx, cy, r, progress, colorRgba, trackRgba) {
  ctx.save();
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.strokeStyle = trackRgba;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  if (progress > 0) {
    ctx.strokeStyle = colorRgba;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStars(ctx, stars, width, height, elapsedSec, rgbStr, maxAlphaScale = 1, maxYRatio = 1) {
  for (const st of stars) {
    const twinkle = 0.65 + 0.35 * Math.sin(elapsedSec * st.speed + st.phase);
    const a = st.alpha * twinkle * maxAlphaScale;
    ctx.fillStyle = `rgba(${rgbStr}, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(st.x * width, st.y * height * maxYRatio, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* --------------------------------------------------------------------------
   1. HORIZON SHIFT (20-20-20 Distance Reset — Far Focus, Eyes-Off)
   -------------------------------------------------------------------------- */
function getHorizonPhase(s) {
  if (s < 6) {
    return {
      key: 'near0',
      label: 'Near Anchor',
      caption: 'Soft gaze on the center orb',
      subCaption: 'We will look far away in a moment',
      isFar: false,
      edgeGlow: 'sage',
      cycleIndex: 0,
      phaseProgress: s / 6,
    };
  }
  if (s < 28) {
    return {
      key: 'far1',
      label: 'Look Far',
      caption: 'Look far away — out a window or across the room',
      subCaption: 'Let your eyes soften on something 6+ meters away',
      isFar: true,
      edgeGlow: 'amber',
      cycleIndex: 1,
      phaseProgress: (s - 6) / 22,
    };
  }
  if (s < 34) {
    return {
      key: 'near1',
      label: 'Return Gently',
      caption: 'Return to the screen and blink twice',
      subCaption: 'Keep your jaw and shoulders relaxed',
      isFar: false,
      edgeGlow: 'sage',
      cycleIndex: 1,
      phaseProgress: (s - 28) / 6,
    };
  }
  if (s < 56) {
    return {
      key: 'far2',
      label: 'Look Far',
      caption: 'Look far away again. Relax your jaw.',
      subCaption: 'Soften into the farthest outline you can see',
      isFar: true,
      edgeGlow: 'amber',
      cycleIndex: 2,
      phaseProgress: (s - 34) / 22,
    };
  }
  if (s < 62) {
    return {
      key: 'near2',
      label: 'Return Gently',
      caption: 'Return gently and take two easy blinks',
      subCaption: 'Notice how soft the screen feels',
      isFar: false,
      edgeGlow: 'sage',
      cycleIndex: 2,
      phaseProgress: (s - 56) / 6,
    };
  }
  if (s < 84) {
    return {
      key: 'far3',
      label: 'Look Far',
      caption: 'One last far gaze — notice the farthest detail',
      subCaption: 'Trees, clouds, buildings, or the far wall corner',
      isFar: true,
      edgeGlow: 'amber',
      cycleIndex: 3,
      phaseProgress: (s - 62) / 22,
    };
  }
  return {
    key: 'return-end',
    label: 'Welcome Back',
    caption: 'Welcome back. Take a relaxed blink.',
    subCaption: 'Finishing softly',
    isFar: false,
    edgeGlow: 'sage',
    cycleIndex: 3,
    phaseProgress: (s - 84) / 6,
  };
}

const horizonShiftGame = {
  id: 'horizon-shift',
  name: 'Horizon Shift',
  category: 'far-focus',
  benefitLabel: 'Far Focus',
  screenMode: 'Eyes-Off',
  isEyesOff: true,
  description: 'Alternates gentle near focus with far-distance window gazes.',
  icon: GAME_ICONS['horizon-shift'],
  toneKeys: [
    { chime: 'chimeFar', label: 'Look far away (open chord)' },
    { chime: 'chimeNear', label: 'Return gently (soft bell)' },
  ],
  createState() {
    return {
      fired: new Set(),
      stars: generateStars(38, 101),
      expand: 0,
      lanterns: [
        { x: 0.18, y: 0.62, r: 6, speed: 0.012, drift: 0.7, phase: 0.2 },
        { x: 0.36, y: 0.54, r: 4.5, speed: 0.009, drift: 0.5, phase: 2.1 },
        { x: 0.67, y: 0.58, r: 5.5, speed: 0.011, drift: 0.6, phase: 4.0 },
        { x: 0.82, y: 0.65, r: 4.2, speed: 0.014, drift: 0.8, phase: 1.4 },
      ],
    };
  },
  onStart({ audio, state }) {
    fireOnce(state, 'start', () => audio.speak('Soft gaze on the center orb.', { delayMs: 250 }));
  },
  update({ dt, elapsedSec, durationSec, state, audio }) {
    const s = (elapsedSec / durationSec) * 90;
    const phase = getHorizonPhase(s);
    const targetExpand = phase.isFar ? 1 : 0;
    state.expand = lerp(state.expand, targetExpand, Math.min(1, dt * 1.4));

    if (s >= 6) {
      fireOnce(state, 'far1', () =>
        audio.cue('chimeFar', 'Look far away — out a window or across the room.')
      );
    }
    if (s >= 17) {
      fireOnce(state, 'far1-mid', () =>
        audio.speak('Let your eyes trace a distant outline.')
      );
    }
    if (s >= 28) {
      fireOnce(state, 'near1', () => audio.cue('chimeNear', 'Return gently and blink twice.'));
    }
    if (s >= 34) {
      fireOnce(state, 'far2', () => audio.cue('chimeFar', 'Look far away again. Relax your jaw.'));
    }
    if (s >= 56) {
      fireOnce(state, 'near2', () => audio.cue('chimeNear', 'Return gently and blink twice.'));
    }
    if (s >= 62) {
      fireOnce(state, 'far3', () =>
        audio.cue('chimeFar', 'One last far gaze. Notice the farthest detail you can see.')
      );
    }
    if (s >= 84) {
      fireOnce(state, 'end', () => audio.speak('Welcome back. Take a relaxed blink.'));
    }
  },
  getPhaseInfo({ elapsedSec, durationSec }) {
    const s = (elapsedSec / durationSec) * 90;
    const phase = getHorizonPhase(s);
    return {
      label: phase.label,
      caption: phase.caption,
      subCaption: phase.subCaption,
      edgeGlow: phase.edgeGlow,
      palmingDark: false,
    };
  },
  render({ ctx, width, height, elapsedSec, durationSec, state, isLight }) {
    const pal = getPalette(isLight);
    const s = (elapsedSec / durationSec) * 90;
    const phase = getHorizonPhase(s);
    const cx = width / 2;
    const horizonY = height * lerp(0.58, 0.64, state.expand);

    // Sky shift: golden dusk (cycle 1) -> twilight teal (cycle 2) -> serene starlight (cycle 3)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (isLight) {
      if (phase.cycleIndex >= 2 && phase.isFar) {
        skyGrad.addColorStop(0, '#d8e3df');
        skyGrad.addColorStop(0.55, '#ede8da');
        skyGrad.addColorStop(1, '#f5f1e8');
      } else {
        skyGrad.addColorStop(0, '#e8e0cf');
        skyGrad.addColorStop(0.55, '#f2ecdf');
        skyGrad.addColorStop(1, '#f5f1e8');
      }
    } else if (phase.cycleIndex === 2) {
      skyGrad.addColorStop(0, '#102026');
      skyGrad.addColorStop(0.58, '#172928');
      skyGrad.addColorStop(1, '#0d1413');
    } else if (phase.cycleIndex >= 3) {
      skyGrad.addColorStop(0, '#0d1421');
      skyGrad.addColorStop(0.58, '#142022');
      skyGrad.addColorStop(1, '#0c1211');
    } else {
      skyGrad.addColorStop(0, '#181e1d');
      skyGrad.addColorStop(0.58, '#23241d');
      skyGrad.addColorStop(1, '#0f1413');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Stars (brighter in later far phases)
    const starAlpha = isLight ? 0.14 : lerp(0.28, 0.85, state.expand * (phase.cycleIndex >= 2 ? 1 : 0.55));
    drawStars(ctx, state.stars, width, height, elapsedSec, isLight ? pal.primaryRgb : pal.textRgb, starAlpha, 0.58);

    // Expanding horizontal horizon glow during Far phases
    const bandGlow = ctx.createRadialGradient(
      cx,
      horizonY,
      10,
      cx,
      horizonY,
      Math.max(width, height) * lerp(0.24, 0.72, state.expand)
    );
    const glowRgb = phase.cycleIndex === 2 ? pal.primaryRgb : pal.accentRgb;
    bandGlow.addColorStop(0, `rgba(${glowRgb}, ${lerp(0.2, 0.34, state.expand)})`);
    bandGlow.addColorStop(0.55, `rgba(${glowRgb}, ${lerp(0.05, 0.11, state.expand)})`);
    bandGlow.addColorStop(1, `rgba(${glowRgb}, 0)`);
    ctx.fillStyle = bandGlow;
    ctx.fillRect(0, 0, width, height);

    // Central breathing sun orb (contracts gently when Near, expands softly when Far)
    const breathe = 1 + 0.08 * Math.sin(elapsedSec * 1.4);
    const baseR = Math.min(width, height) * 0.075;
    const orbR = baseR * lerp(1.0, 1.85, state.expand) * breathe;
    const orbY = lerp(height * 0.44, horizonY - baseR * 0.1, state.expand);

    const orbGrad = ctx.createRadialGradient(cx, orbY, orbR * 0.1, cx, orbY, orbR * 1.45);
    orbGrad.addColorStop(0, `rgba(${pal.accentRgb}, ${lerp(0.92, 0.52, state.expand)})`);
    orbGrad.addColorStop(0.5, `rgba(${glowRgb}, ${lerp(0.38, 0.2, state.expand)})`);
    orbGrad.addColorStop(1, `rgba(${glowRgb}, 0)`);
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(cx, orbY, orbR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp core during Near phases
    ctx.fillStyle = `rgba(${pal.accentRgb}, ${lerp(0.95, 0.3, state.expand)})`;
    ctx.beginPath();
    ctx.arc(cx, orbY, baseR * lerp(0.52, 0.36, state.expand) * breathe, 0, Math.PI * 2);
    ctx.fill();

    // Floating warm lanterns during Far horizon phases
    if (state.expand > 0.08) {
      for (const lan of state.lanterns) {
        const ly = ((lan.y - elapsedSec * lan.speed) % 0.62 + 0.62) % 0.62 + 0.08;
        const lx = lan.x + Math.sin(elapsedSec * lan.drift + lan.phase) * 0.025;
        const px = lx * width;
        const py = ly * height;
        const a = state.expand * 0.72;
        const lg = ctx.createRadialGradient(px, py, 1, px, py, lan.r * 3.2);
        lg.addColorStop(0, `rgba(${pal.accentRgb}, ${a})`);
        lg.addColorStop(1, `rgba(${pal.accentRgb}, 0)`);
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(px, py, lan.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 238, 200, ${a * 0.9})`;
        ctx.beginPath();
        ctx.arc(px, py, lan.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Layered minimal hills expanding outward
    const drawHill = (yOffset, amp, freq, phaseShift, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, height);
      const steps = 48;
      for (let i = 0; i <= steps; i += 1) {
        const x = (i / steps) * width;
        const norm = (i / steps) * Math.PI * freq + phaseShift;
        const y = horizonY + yOffset + Math.sin(norm) * amp + Math.cos(norm * 0.6) * (amp * 0.45);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
    };

    const spread = lerp(0, 26, state.expand);
    drawHill(-6 + spread * 0.2, 24, 1.4, 0.4, pal.hillBack);
    drawHill(34 + spread * 0.6, 20, 1.9, 2.2, pal.hillMid);
    drawHill(78 + spread, 15, 2.4, 4.1, pal.hillFront);

    // Subtle circular progress arc for current phase
    drawProgressArc(
      ctx,
      cx,
      height * 0.44,
      Math.min(width, height) * 0.16,
      phase.phaseProgress,
      `rgba(${phase.isFar ? pal.accentRgb : pal.primaryRgb}, 0.5)`,
      `rgba(${pal.textRgb}, 0.08)`
    );
  },
};

/* --------------------------------------------------------------------------
   2. FIREFLY DRIFT (Smooth Pursuit Tracking — Screen Follow)
   -------------------------------------------------------------------------- */
function evalFireflyPath(pathIdx, u, cx, cy, rx, ry, reducedMotion) {
  // u is normalized seconds inside the 18s segment (0..18)
  const pace = reducedMotion ? 0.7 : 1.0;
  const tau = u * pace;

  switch (pathIdx) {
    case 0: {
      // Horizontal infinity (figure-8), calm period ~6s per loop
      const w = (Math.PI * 2) / 6.0;
      return {
        x: cx + rx * Math.sin(w * tau),
        y: cy + ry * 0.55 * Math.sin(2 * w * tau),
      };
    }
    case 1: {
      // Wide gentle ellipse: CW first 9s, smoothly eased reversal CCW next 9s
      const norm = u / 18;
      // Angle rises smoothly to peak at norm=0.5, then reverses cleanly with zero jump
      const angle = (Math.PI * 2 * 1.15 * pace) * Math.sin(norm * Math.PI);
      return {
        x: cx + rx * 0.94 * Math.sin(angle),
        y: cy - ry * 0.88 * Math.cos(angle),
      };
    }
    case 2: {
      // Diagonal sweeps: TL<->BR (0..9s), smooth curve to TR<->BL (9..18s)
      const w = (Math.PI * 2) / 9.0;
      const sweep1 = {
        x: cx - rx * 0.88 * Math.cos(w * tau),
        y: cy - ry * 0.86 * Math.cos(w * tau),
      };
      const sweep2 = {
        x: cx + rx * 0.88 * Math.cos(w * (tau - 9 * pace)),
        y: cy - ry * 0.86 * Math.cos(w * (tau - 9 * pace)),
      };
      const blend = smoothstep((u - 8.1) / 1.8);
      return {
        x: lerp(sweep1.x, sweep2.x, blend),
        y: lerp(sweep1.y, sweep2.y, blend),
      };
    }
    case 3: {
      // Vertical wave / upright figure-8
      const w = (Math.PI * 2) / 6.4;
      return {
        x: cx + rx * 0.55 * Math.sin(2 * w * tau),
        y: cy + ry * Math.sin(w * tau),
      };
    }
    default: {
      // Calming inward spiral -> gentle breathing pulse in final 4s
      const shrink = 1 - smoothstep(Math.min(1, u / 14));
      const radiusFactor = lerp(0, 0.92, shrink);
      const turns = 2.6 * pace;
      const angle = smoothstep(Math.min(1, u / 14)) * Math.PI * 2 * turns;
      return {
        x: cx + rx * radiusFactor * Math.cos(angle),
        y: cy + ry * radiusFactor * Math.sin(angle),
      };
    }
  }
}

const FIREFLY_LABELS = [
  { label: 'Figure-8', caption: 'Keep your head still. Follow the firefly with only your eyes.' },
  { label: 'Wide Orbit', caption: 'Let your gaze glide smoothly around the wide ellipse.' },
  { label: 'Diagonal Sweeps', caption: 'Smooth diagonal glides — keep your neck relaxed.' },
  { label: 'Vertical Ribbon', caption: 'Trace the upright figure-8 up and down softly.' },
  { label: 'Inward Spiral', caption: 'Follow gently inward and settle with a slow blink.' },
];

const fireflyDriftGame = {
  id: 'firefly-drift',
  name: 'Firefly Drift',
  category: 'smooth-movement',
  benefitLabel: 'Smooth Pursuit',
  screenMode: 'Screen Follow',
  isEyesOff: false,
  description: 'Smooth curves, loops, and figure-8 tracking with head still.',
  icon: GAME_ICONS['firefly-drift'],
  createState() {
    return {
      fired: new Set(),
      stars: generateStars(48, 202),
      trail: [],
      lastTrailTime: -1,
    };
  },
  onStart({ audio, state }) {
    fireOnce(state, 'start', () => audio.speak('Head still. Follow the firefly.', { delayMs: 250 }));
  },
  update({ elapsedSec, durationSec, state, audio }) {
    const s = (elapsedSec / durationSec) * 90;
    const pathIdx = Math.min(4, Math.floor(s / 18));
    if (pathIdx > 0) {
      fireOnce(state, `path_${pathIdx}`, () => audio.chime('chimeStep'));
    }
    if (s >= 45) {
      fireOnce(state, 'mid', () => audio.speak('Keep your shoulders loose and blink naturally.'));
    }
  },
  getPhaseInfo({ elapsedSec, durationSec }) {
    const s = (elapsedSec / durationSec) * 90;
    const pathIdx = Math.min(4, Math.floor(s / 18));
    const meta = FIREFLY_LABELS[pathIdx];
    return {
      label: meta.label,
      caption: meta.caption,
      subCaption: 'Eyes glide effortlessly · never force the corners',
      edgeGlow: 'sage',
      palmingDark: false,
    };
  },
  render({ ctx, width, height, elapsedSec, durationSec, state, isLight, reducedMotion }) {
    const pal = getPalette(isLight);
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.05,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    bgGrad.addColorStop(0, isLight ? '#ece7da' : '#172220');
    bgGrad.addColorStop(1, pal.bgDeep);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    drawStars(ctx, state.stars, width, height, elapsedSec, isLight ? pal.primaryRgb : pal.textRgb, isLight ? 0.2 : 0.65);

    const marginRatio = width >= 769 ? 0.12 : 0.1;
    const padX = Math.max(28, width * marginRatio);
    const padY = Math.max(76, height * Math.max(marginRatio, 0.14));
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(40, width / 2 - padX);
    const ry = Math.max(40, height / 2 - padY);

    const s = (elapsedSec / durationSec) * 90;
    const pathIdx = Math.min(4, Math.floor(s / 18));
    const u = s - pathIdx * 18;

    // 1.5s smoothstep morph blend between previous path and current path so zero teleportation
    let pos = evalFireflyPath(pathIdx, u, cx, cy, rx, ry, reducedMotion);
    if (pathIdx > 0 && u < 1.5) {
      const prevPos = evalFireflyPath(pathIdx - 1, 18, cx, cy, rx, ry, reducedMotion);
      const blend = smoothstep(u / 1.5);
      pos = {
        x: lerp(prevPos.x, pos.x, blend),
        y: lerp(prevPos.y, pos.y, blend),
      };
    }

    // Record up to 35 smooth ribbon positions
    if (elapsedSec !== state.lastTrailTime) {
      state.lastTrailTime = elapsedSec;
      state.trail.push({ x: pos.x, y: pos.y });
      if (state.trail.length > 35) {
        state.trail.shift();
      }
    }

    // Draw fading golden-sage ribbon trail
    if (state.trail.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < state.trail.length; i += 1) {
        const t = i / state.trail.length;
        const p0 = state.trail[i - 1];
        const p1 = state.trail[i];
        ctx.strokeStyle = `rgba(${i > state.trail.length * 0.6 ? pal.accentRgb : pal.primaryRgb}, ${(t * 0.5).toFixed(3)})`;
        ctx.lineWidth = lerp(2, 12, t);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Firefly orb (radius 10-14px scaled to viewport)
    const minDim = Math.min(width, height);
    const orbBase = Math.max(10, Math.min(14, minDim * 0.02));
    const isFinalPulse = pathIdx === 4 && u >= 14;
    const pulse = isFinalPulse ? 1 + 0.35 * Math.sin((u - 14) * 2.2) : 1 + 0.08 * Math.sin(elapsedSec * 5);
    const r = orbBase * pulse;

    const halo = ctx.createRadialGradient(pos.x, pos.y, 1, pos.x, pos.y, r * 4.2);
    halo.addColorStop(0, `rgba(${pal.accentRgb}, 0.55)`);
    halo.addColorStop(0.4, `rgba(${pal.primaryRgb}, 0.25)`);
    halo.addColorStop(1, `rgba(${pal.primaryRgb}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r * 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isLight ? pal.accent : '#f5d49c';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff9eb';
    ctx.beginPath();
    ctx.arc(pos.x - r * 0.2, pos.y - r * 0.2, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
  },
};

/* --------------------------------------------------------------------------
   3. LOTUS BLINK (Conscious Full Blinking & Moisture Reset — Eyes-Off)
   -------------------------------------------------------------------------- */
function evalLotusState(s) {
  // Phase 1: 0..36s (6 slow complete blinks, 6s each)
  if (s < 36) {
    const cycle = Math.floor(s / 6);
    const t = s - cycle * 6;
    if (t < 2.0) {
      return {
        phase: 1,
        sub: 'close',
        cycle,
        openness: 1 - smoothstep(t / 2.0),
        squeezePulse: 0,
        dim: lerp(0, 0.32, smoothstep(t / 2.0)),
        sparkle: 0,
        label: 'Slow Close',
        caption: 'Close your eyes gently',
        subCaption: `Slow blink ${cycle + 1} of 6`,
        edgeGlow: 'lavender',
      };
    }
    if (t < 3.0) {
      const p = (t - 2.0) / 1.0;
      return {
        phase: 1,
        sub: 'hold',
        cycle,
        openness: 0,
        squeezePulse: Math.sin(p * Math.PI),
        dim: 0.34,
        sparkle: 0,
        label: 'Soft Hold',
        caption: 'Hold closed — soft squeeze',
        subCaption: 'Gentle moisture press, never scrunch',
        edgeGlow: 'lavender',
      };
    }
    const p = (t - 3.0) / 3.0;
    return {
      phase: 1,
      sub: 'open',
      cycle,
      openness: smoothstep(p),
      squeezePulse: 0,
      dim: lerp(0.32, 0, smoothstep(p)),
      sparkle: 0,
      label: 'Soft Open',
      caption: 'Open softly and relax',
      subCaption: `Slow blink ${cycle + 1} of 6`,
      edgeGlow: 'sage',
    };
  }

  // Phase 2: 36..56s (Butterfly flutters: 2 sets of 6 x 0.8s blinks, separated by 5s open pause)
  if (s < 56) {
    const u = s - 36;
    if (u < 4.8) {
      const bIdx = Math.floor(u / 0.8);
      const bt = (u - bIdx * 0.8) / 0.8;
      const openness = bt < 0.5 ? 1 - smoothstep(bt * 2) : smoothstep((bt - 0.5) * 2);
      return {
        phase: 2,
        sub: 'flutter1',
        cycle: bIdx,
        openness,
        squeezePulse: 0,
        dim: 0,
        sparkle: Math.sin(bt * Math.PI),
        label: 'Butterfly Flutters',
        caption: 'Light, breezy butterfly blinks',
        subCaption: `Flutter ${bIdx + 1} of 6`,
        edgeGlow: 'sage',
      };
    }
    if (u < 9.8) {
      return {
        phase: 2,
        sub: 'pause',
        cycle: 0,
        openness: 1,
        squeezePulse: 0,
        dim: 0,
        sparkle: 0.25,
        label: 'Fresh Pause',
        caption: 'Pause and feel the freshness',
        subCaption: 'Eyes open, easy gaze on the lotus',
        edgeGlow: 'sage',
      };
    }
    if (u < 14.6) {
      const f2 = u - 9.8;
      const bIdx = Math.floor(f2 / 0.8);
      const bt = (f2 - bIdx * 0.8) / 0.8;
      const openness = bt < 0.5 ? 1 - smoothstep(bt * 2) : smoothstep((bt - 0.5) * 2);
      return {
        phase: 2,
        sub: 'flutter2',
        cycle: bIdx,
        openness,
        squeezePulse: 0,
        dim: 0,
        sparkle: Math.sin(bt * Math.PI),
        label: 'Butterfly Flutters',
        caption: 'One more set of light flutters',
        subCaption: `Flutter ${bIdx + 1} of 6`,
        edgeGlow: 'sage',
      };
    }
    return {
      phase: 2,
      sub: 'settle',
      cycle: 0,
      openness: 1,
      squeezePulse: 0,
      dim: 0,
      sparkle: 0.2,
      label: 'Fresh Pause',
      caption: 'Rest easy before deep breath blinks',
      subCaption: 'Tear film refreshed',
      edgeGlow: 'sage',
    };
  }

  // Phase 3: 56..90s (5 breath-synced deep blinks of 6.8s each: 3.0s exhale closed, 3.8s inhale open)
  const u = Math.min(33.99, s - 56);
  const cycle = Math.floor(u / 6.8);
  const t = u - cycle * 6.8;
  if (t < 3.0) {
    const p = t / 3.0;
    return {
      phase: 3,
      sub: 'exhale-close',
      cycle,
      openness: 1 - smoothstep(p),
      squeezePulse: p > 0.72 ? Math.sin(((p - 0.72) / 0.28) * Math.PI) * 0.6 : 0,
      dim: lerp(0, 0.48, smoothstep(p)),
      sparkle: 0,
      label: 'Exhale & Close',
      caption: 'Breathe out — close gently',
      subCaption: `Deep blink ${cycle + 1} of 5`,
      edgeGlow: 'lavender',
    };
  }
  const p = (t - 3.0) / 3.8;
  return {
    phase: 3,
    sub: 'inhale-open',
    cycle,
    openness: smoothstep(p),
    squeezePulse: 0,
    dim: lerp(0.48, 0, smoothstep(p)),
    sparkle: 0.15,
    label: 'Inhale & Open',
    caption: 'Breathe in — bloom open',
    subCaption: `Deep blink ${cycle + 1} of 5`,
    edgeGlow: 'sage',
  };
}

const lotusBlinkGame = {
  id: 'lotus-blink',
  name: 'Lotus Blink',
  category: 'blinking',
  benefitLabel: 'Dry-Eye Relief',
  screenMode: 'Eyes-Off',
  isEyesOff: true,
  description: 'Full slow blinks and flutters synced to a blooming lotus.',
  icon: GAME_ICONS['lotus-blink'],
  toneKeys: [
    { chime: 'chimeBlinkClose', label: 'Close eyes gently (low drop)' },
    { chime: 'chimeBlinkOpen', label: 'Open eyes gently (light lift)' },
  ],
  createState() {
    return {
      fired: new Set(),
      ripples: [],
      sparkles: generateStars(22, 303),
    };
  },
  update({ elapsedSec, durationSec, state, audio }) {
    const s = (elapsedSec / durationSec) * 90;
    const st = evalLotusState(s);

    if (st.phase === 1) {
      if (st.sub === 'close') {
        fireOnce(state, `p1c_${st.cycle}`, () => {
          audio.cue('chimeBlinkClose', st.cycle === 0 ? 'Close your eyes gently.' : '');
        });
      } else if (st.sub === 'hold') {
        fireOnce(state, `p1h_${st.cycle}`, () => {
          if (st.cycle === 0) audio.speak('Hold closed — soft squeeze.');
        });
      } else if (st.sub === 'open') {
        fireOnce(state, `p1o_${st.cycle}`, () => {
          state.ripples.push({ born: elapsedSec, maxDur: 3.2 });
          audio.cue('chimeBlinkOpen', st.cycle === 0 ? 'Open softly and relax.' : '');
        });
      }
    } else if (st.phase === 2) {
      fireOnce(state, 'p2_start', () => {
        audio.cue('chimeStep', 'Now, light butterfly blinks.');
      });
      if (st.sub === 'pause') {
        fireOnce(state, 'p2_pause', () => {
          audio.cue('chimeBlinkOpen', 'Pause and feel the freshness.');
        });
      } else if (st.sub === 'flutter2') {
        fireOnce(state, 'p2_flutter2', () => {
          audio.chime('chimeStep');
        });
      }
    } else if (st.phase === 3) {
      if (st.sub === 'exhale-close') {
        fireOnce(state, `p3c_${st.cycle}`, () => {
          audio.cue('chimeBlinkClose', st.cycle === 0 ? 'Breathe out and close gently.' : '');
        });
      } else if (st.sub === 'inhale-open') {
        fireOnce(state, `p3o_${st.cycle}`, () => {
          state.ripples.push({ born: elapsedSec, maxDur: 3.8 });
          audio.cue('chimeBlinkOpen', st.cycle === 0 ? 'Breathe in and open softly.' : '');
        });
      }
    }

    state.ripples = state.ripples.filter((r) => elapsedSec - r.born < r.maxDur);
  },
  getPhaseInfo({ elapsedSec, durationSec }) {
    const s = (elapsedSec / durationSec) * 90;
    const st = evalLotusState(s);
    return {
      label: st.label,
      caption: st.caption,
      subCaption: st.subCaption,
      edgeGlow: st.edgeGlow,
      palmingDark: false,
    };
  },
  render({ ctx, width, height, elapsedSec, durationSec, state, isLight }) {
    const pal = getPalette(isLight);
    const s = (elapsedSec / durationSec) * 90;
    const st = evalLotusState(s);
    const cx = width / 2;
    const cy = height * 0.46;
    const minDim = Math.min(width, height);

    // Water gradient
    const water = ctx.createRadialGradient(cx, cy, minDim * 0.04, cx, cy, Math.max(width, height) * 0.72);
    water.addColorStop(0, pal.waterTop);
    water.addColorStop(1, pal.waterBottom);
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, width, height);

    // Expanding water ripples
    for (const rp of state.ripples) {
      const p = (elapsedSec - rp.born) / rp.maxDur;
      const r = lerp(minDim * 0.08, minDim * 0.46, smoothstep(p));
      ctx.strokeStyle = `rgba(${pal.primaryRgb}, ${(1 - p) * 0.32})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle butterfly water sparkles
    if (st.sparkle > 0.05) {
      drawStars(ctx, state.sparkles, width, height, elapsedSec * 2.2, pal.accentRgb, st.sparkle * 0.65);
    }

    // Draw layered lotus petals synced to openness (0.0 bud -> 1.0 full bloom)
    const drawPetalLayer = (count, length, spreadWidth, openAngleMax, fillRgba, strokeRgba, offsetAngle = 0) => {
      for (let i = 0; i < count; i += 1) {
        const baseAngle = (i / count) * Math.PI * 2 + offsetAngle;
        const spread = lerp(0.18, 1.0, st.openness);
        const tilt = lerp(0.32, openAngleMax, st.openness);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(baseAngle);
        ctx.scale(spread, 1);

        const len = length * lerp(0.68, 1.05, tilt);
        const w = spreadWidth * lerp(0.6, 1.0, st.openness);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-w, -len * 0.35, -w * 0.72, -len * 0.82, 0, -len);
        ctx.bezierCurveTo(w * 0.72, -len * 0.82, w, -len * 0.35, 0, 0);
        ctx.closePath();
        ctx.fillStyle = fillRgba;
        ctx.fill();
        ctx.strokeStyle = strokeRgba;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
    };

    const maxR = minDim * 0.24;
    // Outer soft leaves / petals
    drawPetalLayer(8, maxR, maxR * 0.36, 1.0, `rgba(${pal.primaryRgb}, 0.22)`, `rgba(${pal.primaryRgb}, 0.55)`, Math.PI / 8);
    // Inner glowing petals
    drawPetalLayer(8, maxR * 0.78, maxR * 0.3, 0.92, `rgba(${pal.lavenderRgb}, ${lerp(0.36, 0.2, st.openness)})`, `rgba(${pal.textRgb}, 0.4)`, 0);

    // Golden inner squeeze pulse when eyes hold gently closed
    const coreR = maxR * lerp(0.16, 0.23, st.openness) + st.squeezePulse * 14;
    const coreGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR * 2.1);
    coreGlow.addColorStop(0, `rgba(${pal.accentRgb}, ${0.55 + st.squeezePulse * 0.38})`);
    coreGlow.addColorStop(1, `rgba(${pal.accentRgb}, 0)`);
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(${pal.accentRgb}, ${0.72 + st.squeezePulse * 0.25})`;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.12 + st.squeezePulse * 4, 0, Math.PI * 2);
    ctx.fill();

    // Subtle eyelid-comfort darkness dim during closed phases
    if (st.dim > 0.01 && !isLight) {
      ctx.fillStyle = `rgba(4, 7, 6, ${st.dim.toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
    }
  },
};

/* --------------------------------------------------------------------------
   4. STARLIGHT COMPASS (Controlled Saccades & Agility — Screen Follow)
   -------------------------------------------------------------------------- */
const COMPASS_NAMES = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
// Pentatonic pitches mapped subtly to star height (higher = brighter)
const COMPASS_FREQ = [880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99];
const CONSTELLATION_SEQ = [0, 4, 7, 3, 6, 1, 5, 2, 7, -1]; // -1 = Center, every hop >= 3 slots

function buildCompassEvents(reducedMotion) {
  const slow = reducedMotion ? 1 / 0.7 : 1.0;
  const events = [];
  const pushSeq = (seq, start, end, baseStep, phaseLabel, caption) => {
    const step = baseStep * slow;
    let t = start;
    let idx = 0;
    while (t < end - 0.15) {
      const target = seq[idx % seq.length];
      events.push({ time: t, target, phaseLabel, caption });
      t += step;
      idx += 1;
    }
  };

  pushSeq([0, 4, 2, 6], 0, 20, 2.2, 'Cardinal Cross', 'Hop softly north, south, east, and west');
  events.push({ time: 20, target: -1, breather: true, phaseLabel: 'Center Breather', caption: 'Rest at the center and blink' });

  pushSeq([7, 3, 1, 5], 24, 44, 2.2, 'Diagonal X', 'Glide diagonally between opposite corners');
  events.push({ time: 44, target: -1, breather: true, phaseLabel: 'Center Breather', caption: 'Rest at the center and blink' });

  pushSeq([0, 1, 2, 3, 4, 5, 6, 7, 0, 7, 6, 5, 4, 3, 2, 1], 48, 68, 1.8, 'Compass Wheel', 'Trace the starlight wheel smoothly around');
  events.push({ time: 68, target: -1, breather: true, phaseLabel: 'Center Breather', caption: 'Rest at the center and blink' });

  // Constellation hops ending on center
  const step4 = 2.0 * slow;
  let t4 = 72;
  let cIdx = 0;
  while (t4 < 87 && cIdx < CONSTELLATION_SEQ.length - 1) {
    events.push({
      time: t4,
      target: CONSTELLATION_SEQ[cIdx],
      phaseLabel: 'Constellation Hops',
      caption: 'Playful jumps across the sky — keep head still',
    });
    t4 += step4;
    cIdx += 1;
  }
  events.push({
    time: 87,
    target: -1,
    phaseLabel: 'Settling Home',
    caption: 'Return to Polaris and take a soft blink',
  });

  return events;
}

function getCompassCoords(idx, width, height) {
  const cx = width / 2;
  const cy = height * 0.48;
  if (idx < 0) return { x: cx, y: cy };
  const margin = 0.14;
  const rx = Math.max(55, width * (0.5 - margin));
  const ry = Math.max(55, height * (0.45 - margin * 0.72));
  const angle = -Math.PI / 2 + (idx / 8) * Math.PI * 2;
  return {
    x: cx + rx * Math.cos(angle),
    y: cy + ry * Math.sin(angle),
  };
}

const starlightCompassGame = {
  id: 'starlight-compass',
  name: 'Starlight Compass',
  category: 'smooth-movement',
  benefitLabel: 'Eye Agility',
  screenMode: 'Screen Follow',
  isEyesOff: false,
  description: 'Gentle guided hops around eight calm compass stars.',
  icon: GAME_ICONS['starlight-compass'],
  createState({ reducedMotion }) {
    return {
      fired: new Set(),
      stars: generateStars(50, 404),
      events: buildCompassEvents(reducedMotion),
      activeEventIdx: 0,
      prevTarget: -1,
      currTarget: 0,
      hopElapsed: 0.35,
    };
  },
  update({ dt, elapsedSec, durationSec, state, audio }) {
    const s = (elapsedSec / durationSec) * 90;
    let foundIdx = 0;
    for (let i = state.events.length - 1; i >= 0; i -= 1) {
      if (s >= state.events[i].time) {
        foundIdx = i;
        break;
      }
    }

    if (foundIdx !== state.activeEventIdx || !state.fired.has('ev_0')) {
      const ev = state.events[foundIdx];
      state.prevTarget = state.currTarget;
      state.currTarget = ev.target;
      state.activeEventIdx = foundIdx;
      state.hopElapsed = 0;

      fireOnce(state, `ev_${foundIdx}`, () => {
        if (ev.breather) {
          audio.cue('chimeNear', 'Rest at the center and blink.');
        } else {
          const freq = ev.target >= 0 ? COMPASS_FREQ[ev.target] : 659.25;
          audio.chime('chimeStep', { freqOverride: freq });
        }
      });
    } else {
      state.hopElapsed += dt;
    }
  },
  getPhaseInfo({ state }) {
    const ev = state.events[state.activeEventIdx] || state.events[0];
    return {
      label: ev.phaseLabel,
      caption: ev.caption,
      subCaption: ev.target >= 0 ? `Target: ${COMPASS_NAMES[ev.target]}` : 'Center anchor · Polaris',
      edgeGlow: ev.breather ? 'lavender' : 'sage',
      palmingDark: false,
    };
  },
  render({ ctx, width, height, elapsedSec, state, isLight }) {
    const pal = getPalette(isLight);
    ctx.fillStyle = isLight ? pal.bg : '#0e1415';
    ctx.fillRect(0, 0, width, height);

    drawStars(ctx, state.stars, width, height, elapsedSec, isLight ? pal.primaryRgb : pal.textRgb, isLight ? 0.16 : 0.45);

    const center = getCompassCoords(-1, width, height);

    // Subtle ellipse guide ring
    const north = getCompassCoords(0, width, height);
    const east = getCompassCoords(2, width, height);
    ctx.save();
    ctx.strokeStyle = `rgba(${pal.textRgb}, 0.08)`;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, Math.abs(east.x - center.x), Math.abs(center.y - north.y), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Dotted comet arc gliding from previous star to active star over 350ms
    if (state.prevTarget !== state.currTarget) {
      const p0 = getCompassCoords(state.prevTarget, width, height);
      const p1 = getCompassCoords(state.currTarget, width, height);
      const hopP = smoothstep(Math.min(1, state.hopElapsed / 0.35));
      const mx = (p0.x + p1.x) / 2;
      const my = (p0.y + p1.y) / 2 - 18;

      ctx.save();
      ctx.strokeStyle = `rgba(${pal.primaryRgb}, 0.38)`;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 7]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(mx, my, p1.x, p1.y);
      ctx.stroke();
      ctx.restore();

      if (hopP < 1) {
        const bx = (1 - hopP) * (1 - hopP) * p0.x + 2 * (1 - hopP) * hopP * mx + hopP * hopP * p1.x;
        const by = (1 - hopP) * (1 - hopP) * p0.y + 2 * (1 - hopP) * hopP * my + hopP * hopP * p1.y;
        ctx.fillStyle = `rgba(${pal.accentRgb}, 0.9)`;
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw all 8 compass nodes + center Polaris star
    const drawNode = (idx) => {
      const pt = getCompassCoords(idx, width, height);
      const isActive = state.currTarget === idx;
      const baseR = idx < 0 ? 7 : 6;
      const pulse = isActive ? 1 + 0.16 * Math.sin(elapsedSec * 5.2) : 1;

      if (isActive) {
        const ringR = baseR * 3.4 + ((state.hopElapsed * 24) % 20);
        ctx.strokeStyle = `rgba(${pal.accentRgb}, ${Math.max(0, 0.55 - (ringR - 20) / 42)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, ringR, 0, Math.PI * 2);
        ctx.stroke();

        const halo = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, baseR * 5);
        halo.addColorStop(0, `rgba(${pal.accentRgb}, 0.55)`);
        halo.addColorStop(1, `rgba(${pal.accentRgb}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, baseR * 5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isActive
        ? (isLight ? pal.accent : '#f5d49c')
        : `rgba(${pal.textRgb}, 0.25)`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, (isActive ? baseR * 1.9 : baseR) * pulse, 0, Math.PI * 2);
      ctx.fill();

      if (idx >= 0) {
        ctx.font = '500 11px ui-rounded, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = isActive ? `rgba(${pal.textRgb}, 0.82)` : `rgba(${pal.textRgb}, 0.26)`;
        ctx.fillText(COMPASS_NAMES[idx], pt.x, pt.y + (isActive ? 28 : 20));
      }
    };

    drawNode(-1);
    for (let i = 0; i < 8; i += 1) {
      drawNode(i);
    }
  },
};

/* --------------------------------------------------------------------------
   5. DEPTH WEAVER (Near-Mid-Far Accommodative Rock — Far Focus, Eyes-Off)
   -------------------------------------------------------------------------- */
function evalDepthPhase(s) {
  if (s < 10) {
    return {
      plane: 'setup',
      cycle: 0,
      label: 'Setup',
      caption: 'Hold one thumb or pen about 20 cm in front of your nose',
      subCaption: 'Slightly below eye level · shoulders relaxed',
      edgeGlow: 'sage',
      phaseProgress: s / 10,
    };
  }
  if (s < 85) {
    const u = s - 10;
    const cycle = Math.floor(u / 15);
    const t = u - cycle * 15;
    if (t < 4) {
      return {
        plane: 'near',
        cycle,
        label: 'Near · 20 cm',
        caption: 'Focus on your thumb',
        subCaption: 'Notice the fine lines cleanly',
        edgeGlow: 'sage',
        phaseProgress: t / 4,
      };
    }
    if (t < 8) {
      return {
        plane: 'mid',
        cycle,
        label: 'Mid · Screen',
        caption: 'Shift to the screen',
        subCaption: 'Soft focus on the rotating center glyph',
        edgeGlow: 'sage',
        phaseProgress: (t - 4) / 4,
      };
    }
    return {
      plane: 'far',
      cycle,
      label: 'Far · 3–6+ m',
      caption: 'Now look far past the screen',
      subCaption: 'Let your eyes relax into the distance',
      edgeGlow: 'amber',
      phaseProgress: (t - 8) / 7,
    };
  }
  return {
    plane: 'cooldown',
    cycle: 5,
    label: 'Cool-Down',
    caption: 'Lower your hand and take two slow blinks',
    subCaption: 'Nice flexible focus shift',
    edgeGlow: 'lavender',
    phaseProgress: (s - 85) / 5,
  };
}

const depthWeaverGame = {
  id: 'depth-weaver',
  name: 'Depth Weaver',
  category: 'far-focus',
  benefitLabel: 'Focus Agility',
  screenMode: 'Eyes-Off',
  isEyesOff: true,
  description: 'Shifts focus cleanly across thumb, screen, and far distance.',
  icon: GAME_ICONS['depth-weaver'],
  toneKeys: [
    { chime: 'chimeNear', label: 'Near — thumb (low bell)' },
    { chime: 'chimeStep', label: 'Mid — screen glyph (soft ping)' },
    { chime: 'chimeFar', label: 'Far — distant object (open chord)' },
  ],
  createState() {
    return {
      fired: new Set(),
      focusNear: 0.3,
      focusMid: 0.6,
      focusFar: 0.3,
    };
  },
  onStart({ audio, state }) {
    fireOnce(state, 'setup', () =>
      audio.speak('Hold one thumb or pen about 20 centimeters in front of your nose.', { delayMs: 220 })
    );
  },
  update({ dt, elapsedSec, durationSec, state, audio }) {
    const s = (elapsedSec / durationSec) * 90;
    const p = evalDepthPhase(s);
    const k = Math.min(1, dt * 4);
    state.focusNear = lerp(state.focusNear, p.plane === 'near' ? 1 : 0.18, k);
    state.focusMid = lerp(state.focusMid, p.plane === 'mid' || p.plane === 'setup' ? 1 : 0.18, k);
    state.focusFar = lerp(state.focusFar, p.plane === 'far' ? 1 : 0.18, k);

    if (p.plane === 'near') {
      fireOnce(state, `c${p.cycle}_near`, () => {
        audio.cue('chimeNear', p.cycle <= 1 ? 'Focus on your thumb.' : 'Thumb.');
      });
    } else if (p.plane === 'mid') {
      fireOnce(state, `c${p.cycle}_mid`, () => {
        audio.chime('chimeStep', { freqOverride: 587.33 });
        if (p.cycle <= 1) audio.speak('Shift to the screen.', { delayMs: 160 });
      });
    } else if (p.plane === 'far') {
      fireOnce(state, `c${p.cycle}_far`, () => {
        audio.cue('chimeFar', p.cycle <= 1 ? 'Now look far past the screen.' : 'Far away.');
      });
    } else if (p.plane === 'cooldown') {
      fireOnce(state, 'cooldown', () => {
        audio.cue('chimeNear', 'Lower your hand and take two slow blinks.');
      });
    }
  },
  getPhaseInfo({ elapsedSec, durationSec }) {
    const s = (elapsedSec / durationSec) * 90;
    const p = evalDepthPhase(s);
    return {
      label: p.label,
      caption: p.caption,
      subCaption: p.subCaption,
      edgeGlow: p.edgeGlow,
      palmingDark: false,
    };
  },
  render({ ctx, width, height, elapsedSec, durationSec, state, isLight }) {
    const pal = getPalette(isLight);
    const s = (elapsedSec / durationSec) * 90;
    const p = evalDepthPhase(s);
    const cx = width / 2;
    const cy = height * 0.46;
    const minDim = Math.min(width, height);

    ctx.fillStyle = isLight ? pal.bg : (p.plane === 'far' ? '#0b1111' : pal.bg);
    ctx.fillRect(0, 0, width, height);

    // Far Ring (wide soft twilight horizon glow)
    const farR = minDim * 0.34;
    const farHalo = ctx.createRadialGradient(cx, cy, farR * 0.65, cx, cy, farR * 1.25);
    farHalo.addColorStop(0, `rgba(${pal.accentRgb}, ${state.focusFar * 0.24})`);
    farHalo.addColorStop(1, `rgba(${pal.accentRgb}, 0)`);
    ctx.fillStyle = farHalo;
    ctx.beginPath();
    ctx.arc(cx, cy, farR * 1.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = `rgba(${pal.accentRgb}, ${state.focusFar * 0.85})`;
    ctx.lineWidth = p.plane === 'far' ? 3.5 : 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, farR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Mid Ring (crisp sage geometric glyph in screen center)
    const midR = minDim * 0.2;
    ctx.save();
    ctx.strokeStyle = `rgba(${pal.primaryRgb}, ${state.focusMid * 0.85})`;
    ctx.lineWidth = p.plane === 'mid' ? 3 : 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, midR, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating crisp geometric symbol inside Mid ring
    ctx.translate(cx, cy);
    ctx.rotate(elapsedSec * 0.42);
    ctx.strokeStyle = `rgba(${pal.primaryRgb}, ${state.focusMid * 0.9})`;
    ctx.lineWidth = 2;
    const gSize = midR * 0.44;
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const gx = Math.cos(a) * gSize;
      const gy = Math.sin(a) * gSize;
      if (i === 0) ctx.moveTo(gx, gy);
      else ctx.lineTo(gx, gy);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Near Ring (warm amber small sharp ring)
    const nearR = minDim * 0.068;
    ctx.save();
    ctx.fillStyle = `rgba(${pal.accentRgb}, ${state.focusNear * 0.25})`;
    ctx.beginPath();
    ctx.arc(cx, cy, nearR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(${pal.accentRgb}, ${state.focusNear})`;
    ctx.lineWidth = p.plane === 'near' ? 3.2 : 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, nearR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Clean labels anchored subtly below rings
    ctx.font = '600 11px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(${pal.textRgb}, ${0.28 + state.focusFar * 0.6})`;
    ctx.fillText('FAR · 3–6+ m', cx, cy - farR - 12);
    ctx.fillStyle = `rgba(${pal.primaryRgb}, ${0.28 + state.focusMid * 0.6})`;
    ctx.fillText('MID · SCREEN', cx, cy + midR + 18);

    // Subtle progress arc
    const arcColor = p.plane === 'far' ? pal.accentRgb : pal.primaryRgb;
    drawProgressArc(ctx, cx, cy, farR + 18, p.phaseProgress, `rgba(${arcColor}, 0.45)`, `rgba(${pal.textRgb}, 0.06)`);
  },
};

/* --------------------------------------------------------------------------
   6. PERIPHERAL BLOOM (Soft Gaze & Tunnel-Vision Release — Screen Follow)
   -------------------------------------------------------------------------- */
const PERIPHERAL_ZONES = [
  { x: 0.14, y: 0.24 }, // 0 top-left
  { x: 0.5, y: 0.18 },  // 1 top
  { x: 0.86, y: 0.24 }, // 2 top-right
  { x: 0.88, y: 0.5 },  // 3 right
  { x: 0.86, y: 0.75 }, // 4 bottom-right
  { x: 0.5, y: 0.8 },   // 5 bottom
  { x: 0.14, y: 0.75 }, // 6 bottom-left
  { x: 0.12, y: 0.5 },  // 7 left
];

function drawPetalBloom(ctx, x, y, radius, alpha, rgbStr, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 1.9);
  glow.addColorStop(0, `rgba(${rgbStr}, ${alpha * 0.55})`);
  glow.addColorStop(1, `rgba(${rgbStr}, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.9, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 6; i += 1) {
    ctx.save();
    ctx.rotate((i / 6) * Math.PI * 2);
    ctx.fillStyle = `rgba(${rgbStr}, ${alpha * 0.5})`;
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.48, radius * 0.26, radius * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = `rgba(${rgbStr}, ${alpha * 0.85})`;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const peripheralBloomGame = {
  id: 'peripheral-bloom',
  name: 'Peripheral Bloom',
  category: 'deep-rest',
  benefitLabel: 'Soft Gaze',
  screenMode: 'Screen Follow',
  isEyesOff: false,
  description: 'Hold center gaze while noticing soft edge blooms widen.',
  icon: GAME_ICONS['peripheral-bloom'],
  createState() {
    return {
      fired: new Set(),
      blooms: [],
      nextSingleIdx: 0,
      nextSingleTime: 0.4,
      nextDualIdx: 0,
      nextDualTime: 30.2,
      nextPanoTime: 60.2,
    };
  },
  onStart({ audio, state }) {
    fireOnce(state, 'start', () =>
      audio.speak('Rest a soft gaze on the center orb.', { delayMs: 260 })
    );
  },
  update({ elapsedSec, durationSec, state, audio }) {
    const s = (elapsedSec / durationSec) * 90;
    const colorChoices = ['primary', 'accent', 'mist'];

    if (s < 30 && s >= state.nextSingleTime) {
      const zoneOrder = [7, 3, 1, 5, 0, 4, 2, 6];
      const z = zoneOrder[state.nextSingleIdx % zoneOrder.length];
      state.blooms.push({
        zone: z,
        born: elapsedSec,
        dur: 4.0,
        color: colorChoices[state.nextSingleIdx % 3],
      });
      state.nextSingleIdx += 1;
      state.nextSingleTime += 3.5;
    }

    if (s >= 30 && s < 60 && s >= state.nextDualTime) {
      fireOnce(state, 'dual_voice', () =>
        audio.cue('chimeStep', 'Keep eyes centered — notice both sides at once.')
      );
      const pairs = [
        [7, 3],
        [0, 4],
        [1, 5],
        [2, 6],
      ];
      const pair = pairs[state.nextDualIdx % pairs.length];
      state.blooms.push(
        { zone: pair[0], born: elapsedSec, dur: 4.0, color: 'primary' },
        { zone: pair[1], born: elapsedSec, dur: 4.0, color: 'accent' }
      );
      state.nextDualIdx += 1;
      state.nextDualTime += 4.2;
    }

    if (s >= 60 && s < 82 && s >= state.nextPanoTime) {
      fireOnce(state, 'pano_voice', () =>
        audio.cue('chimeStep', 'Open your full field of view softly.')
      );
      [0, 2, 4, 6].forEach((z, idx) => {
        state.blooms.push({
          zone: z,
          born: elapsedSec,
          dur: 4.4,
          color: colorChoices[idx % 3],
        });
      });
      state.nextPanoTime += 5.2;
    }

    if (s >= 82) {
      fireOnce(state, 'settle', () => audio.speak('Let your awareness settle gently back to center.'));
    }

    state.blooms = state.blooms.filter((b) => elapsedSec - b.born < b.dur);
  },
  getPhaseInfo({ elapsedSec, durationSec }) {
    const s = (elapsedSec / durationSec) * 90;
    if (s < 30) {
      return {
        label: 'Single Blooms',
        caption: 'Soft gaze on center · notice each edge bloom',
        subCaption: 'No need to click or move your eyes',
        edgeGlow: 'sage',
        palmingDark: false,
      };
    }
    if (s < 60) {
      return {
        label: 'Dual Balance',
        caption: 'Keep eyes centered — notice both sides at once',
        subCaption: 'Widen your relaxed awareness',
        edgeGlow: 'sage',
        palmingDark: false,
      };
    }
    if (s < 82) {
      return {
        label: 'Full Panorama',
        caption: 'Hold all four corners lightly in your periphery',
        subCaption: 'Breathe softly as the aurora ripples out',
        edgeGlow: 'lavender',
        palmingDark: false,
      };
    }
    return {
      label: 'Soft Settle',
      caption: 'Settle peacefully back to the center orb',
      subCaption: 'Notice how open your vision feels',
      edgeGlow: 'sage',
      palmingDark: false,
    };
  },
  render({ ctx, width, height, elapsedSec, durationSec, state, isLight }) {
    const pal = getPalette(isLight);
    const s = (elapsedSec / durationSec) * 90;
    const cx = width / 2;
    const cy = height / 2;
    const minDim = Math.min(width, height);

    ctx.fillStyle = isLight ? pal.bg : '#0f1615';
    ctx.fillRect(0, 0, width, height);

    // 360-degree outward aurora wave during Full Panorama (60..82s)
    if (s >= 60 && s < 84) {
      const waveP = ((elapsedSec * 0.24) % 1);
      const wr = lerp(minDim * 0.08, Math.max(width, height) * 0.72, waveP);
      ctx.strokeStyle = `rgba(${pal.mistRgb}, ${(1 - waveP) * 0.22})`;
      ctx.lineWidth = 14 * (1 - waveP * 0.4);
      ctx.beginPath();
      ctx.arc(cx, cy, wr, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw fading outer blooms (1.2s in, 1.6s glow, 1.2s out)
    for (const b of state.blooms) {
      const age = elapsedSec - b.born;
      let alpha = 0;
      if (age < 1.2) {
        alpha = smoothstep(age / 1.2);
      } else if (age < b.dur - 1.2) {
        alpha = 1;
      } else {
        alpha = 1 - smoothstep((age - (b.dur - 1.2)) / 1.2);
      }
      const z = PERIPHERAL_ZONES[b.zone];
      const rgb = b.color === 'accent' ? pal.accentRgb : b.color === 'mist' ? pal.mistRgb : pal.primaryRgb;
      const rad = Math.max(28, minDim * 0.068) * lerp(0.75, 1.15, alpha);
      drawPetalBloom(ctx, z.x * width, z.y * height, rad, alpha * (isLight ? 0.78 : 0.9), rgb, age * 0.3);
    }

    // Calm center breathing orb (4s rhythm)
    const breath = 0.5 + 0.5 * Math.sin((elapsedSec / 4) * Math.PI * 2 - Math.PI / 2);
    const r = minDim * lerp(0.055, 0.082, breath);
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 2.4);
    grad.addColorStop(0, `rgba(${pal.primaryRgb}, 0.5)`);
    grad.addColorStop(0.55, `rgba(${pal.primaryRgb}, 0.14)`);
    grad.addColorStop(1, `rgba(${pal.primaryRgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(${pal.primaryRgb}, 0.85)`;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  },
};

/* --------------------------------------------------------------------------
   7. WARM PALMING (Optic Nerve Darkness Sanctuary — Eyes Closed)
   -------------------------------------------------------------------------- */
function evalPalmingPhase(s) {
  if (s < 14) {
    return {
      mode: 'setup',
      darkness: 0,
      breathPhase: 'warm',
      cycle: 0,
      label: 'Warm & Cup',
      caption: s < 7 ? 'Rub your palms together briskly until warm' : 'Gently cup palms over closed eyes — zero pressure',
      subCaption: 'Let fingers rest lightly on your forehead',
      edgeGlow: 'amber',
      palmingDark: false,
    };
  }
  if (s < 80) {
    const u = s - 14;
    const darkness = s < 16 ? smoothstep((s - 14) / 2) : 1;
    // 6 calm 4-6 breathing cycles (10s each) anchored inside 16..76s, quiet settle 76..80s
    const bu = Math.max(0, s - 16);
    if (bu < 60) {
      const cycle = Math.floor(bu / 10);
      const t = bu - cycle * 10;
      const isInhale = t < 4;
      return {
        mode: 'dark',
        darkness,
        breathPhase: isInhale ? 'inhale' : 'exhale',
        breathT: isInhale ? t / 4 : (t - 4) / 6,
        cycle,
        label: isInhale ? 'Inhale · 4s' : 'Exhale · 6s',
        caption: isInhale ? 'Breathe in slowly' : 'Let your eyes soften as you breathe out',
        subCaption: `Breath ${cycle + 1} of 6`,
        edgeGlow: 'lavender',
        palmingDark: u > 1.5,
      };
    }
    return {
      mode: 'dark',
      darkness: 1,
      breathPhase: 'rest',
      breathT: 1,
      cycle: 6,
      label: 'Still Darkness',
      caption: 'Rest softly in the warmth',
      subCaption: '',
      edgeGlow: 'lavender',
      palmingDark: true,
    };
  }
  // 80..90s Gentle Re-Entry: fades back from black over 4s
  const fadeBack = 1 - smoothstep(Math.min(1, (s - 80) / 4));
  return {
    mode: 'reentry',
    darkness: fadeBack,
    breathPhase: 'reentry',
    cycle: 6,
    label: 'Gentle Return',
    caption: 'Slowly lower your hands, then blink gently open',
    subCaption: 'Take your time adjusting to light',
    edgeGlow: 'sage',
    palmingDark: fadeBack > 0.55,
  };
}

const warmPalmingGame = {
  id: 'warm-palming',
  name: 'Warm Palming',
  category: 'deep-rest',
  benefitLabel: 'Deep Rest',
  screenMode: 'Eyes Closed',
  isEyesOff: true,
  description: 'Warm palms cupped lightly over closed eyes with slow breathing.',
  icon: GAME_ICONS['warm-palming'],
  toneKeys: [
    { chime: 'chimeBowl', label: 'Inhale / exhale singing bowl' },
    { chime: 'chimeComplete', label: 'Gentle wake-up arpeggio' },
  ],
  createState() {
    return {
      fired: new Set(),
    };
  },
  onStart({ audio, state }) {
    fireOnce(state, 'rub', () =>
      audio.speak('Rub your palms together briskly until warm.', { delayMs: 240 })
    );
  },
  update({ elapsedSec, durationSec, state, audio }) {
    const s = (elapsedSec / durationSec) * 90;
    const p = evalPalmingPhase(s);

    if (s >= 7) {
      fireOnce(state, 'cup', () =>
        audio.speak('Now gently cup them over your closed eyes without pressing on your eyeballs.')
      );
    }

    if (p.mode === 'dark' && p.cycle < 6) {
      if (p.breathPhase === 'inhale') {
        fireOnce(state, `in_${p.cycle}`, () => {
          audio.chime('chimeBowl', { direction: 'in' });
          if (p.cycle === 0 || p.cycle === 3) {
            audio.speak('Breathe in slowly.', { delayMs: 220 });
          }
        });
      } else if (p.breathPhase === 'exhale') {
        fireOnce(state, `out_${p.cycle}`, () => {
          audio.chime('chimeBowl', { direction: 'out' });
          if (p.cycle === 0 || p.cycle === 3) {
            audio.speak('And let your eyes soften as you breathe out.', { delayMs: 220 });
          }
        });
      }
    }

    if (s >= 80) {
      fireOnce(state, 'reentry', () => {
        audio.cue(
          'chimeComplete',
          'Slowly lower your hands, keep eyes closed a moment, then blink gently open.'
        );
      });
    }
  },
  getPhaseInfo({ elapsedSec, durationSec }) {
    const s = (elapsedSec / durationSec) * 90;
    const p = evalPalmingPhase(s);
    return {
      label: p.label,
      caption: p.caption,
      subCaption: p.subCaption,
      edgeGlow: p.edgeGlow,
      palmingDark: p.palmingDark,
    };
  },
  render({ ctx, width, height, elapsedSec, durationSec, isLight }) {
    const pal = getPalette(isLight);
    const s = (elapsedSec / durationSec) * 90;
    const p = evalPalmingPhase(s);
    const cx = width / 2;
    const cy = height * 0.45;
    const minDim = Math.min(width, height);

    // Base warm sage backdrop
    ctx.fillStyle = isLight ? pal.bg : '#131a18';
    ctx.fillRect(0, 0, width, height);

    // Setup warm amber animated hand-rubbing icon (0..14s)
    if (p.mode === 'setup' || p.mode === 'reentry') {
      const rubAmp = s < 7 ? 14 : 4;
      const rubOffset = Math.sin(elapsedSec * (s < 7 ? 8 : 2.2)) * rubAmp;
      const warmGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, minDim * 0.28);
      warmGlow.addColorStop(0, `rgba(${pal.accentRgb}, ${p.mode === 'setup' ? 0.34 : 0.22})`);
      warmGlow.addColorStop(1, `rgba(${pal.accentRgb}, 0)`);
      ctx.fillStyle = warmGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Two stylized soft palm shapes rubbing / cupping gently
      ctx.save();
      ctx.strokeStyle = `rgba(${pal.accentRgb}, 0.85)`;
      ctx.fillStyle = `rgba(${pal.accentRgb}, 0.16)`;
      ctx.lineWidth = 2.6;

      // Left palm
      ctx.beginPath();
      ctx.ellipse(cx - 28, cy + rubOffset * 0.65, 22, 34, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Right palm
      ctx.beginPath();
      ctx.ellipse(cx + 28, cy - rubOffset * 0.65, 22, 34, 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Fade smoothly to OLED-safe near-black #040505 during darkness sanctuary
    if (p.darkness > 0.001) {
      ctx.fillStyle = `rgba(4, 5, 5, ${p.darkness.toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);

      // Ultra-dim breathing aura inside pure darkness so zero glare leaks
      const breathAlpha = p.breathPhase === 'inhale'
        ? lerp(0.04, 0.11, smoothstep(p.breathT))
        : p.breathPhase === 'exhale'
          ? lerp(0.11, 0.04, smoothstep(p.breathT))
          : 0.04;
      const r = minDim * (p.breathPhase === 'inhale' ? lerp(0.12, 0.19, smoothstep(p.breathT)) : lerp(0.19, 0.12, smoothstep(p.breathT || 1)));
      const dimGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      dimGrad.addColorStop(0, `rgba(230, 184, 125, ${(breathAlpha * p.darkness).toFixed(3)})`);
      dimGrad.addColorStop(1, 'rgba(230, 184, 125, 0)');
      ctx.fillStyle = dimGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

export const GAMES = [
  horizonShiftGame,
  fireflyDriftGame,
  lotusBlinkGame,
  starlightCompassGame,
  depthWeaverGame,
  peripheralBloomGame,
  warmPalmingGame,
];

export const GAME_MAP = new Map(GAMES.map((g) => [g.id, g]));

export const ROUTINES = [
  {
    id: 'post-study-reset',
    name: 'Post-Study Reset',
    description: 'Ideal right after long reading or laptop sessions.',
    gameIds: ['lotus-blink', 'horizon-shift', 'warm-palming'],
  },
  {
    id: 'distance-focus-refresh',
    name: 'Distance & Focus Refresh',
    description: 'Directly breaks 50 cm near-lock across focal ranges.',
    gameIds: ['firefly-drift', 'depth-weaver', 'horizon-shift'],
  },
  {
    id: 'mid-day-wake-up',
    name: 'Mid-Day Wake-Up',
    description: 'Gentle energy and agility without harsh screen strain.',
    gameIds: ['starlight-compass', 'peripheral-bloom', 'lotus-blink'],
  },
  {
    id: 'complete-eye-sanctuary',
    name: 'Complete Eye Sanctuary',
    description: 'A full restorative sequence across every eye-care pillar.',
    gameIds: ['lotus-blink', 'firefly-drift', 'depth-weaver', 'peripheral-bloom', 'warm-palming'],
  },
];

export function getNextRecommendedGameId(currentGameId) {
  const idx = GAMES.findIndex((g) => g.id === currentGameId);
  if (idx === -1) return GAMES[0].id;
  return GAMES[(idx + 1) % GAMES.length].id;
}
