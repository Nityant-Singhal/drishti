/* ==========================================================================
   Drishti — Web Audio API Harmonic Synthesizer & Web Speech API Cues
   Zero external audio files. Calm, warm, non-jarring tones.
   ========================================================================== */

let audioCtx = null;
let masterGain = null;
let speechTimeoutId = null;
let activeNodes = new Set();

let currentSettings = {
  cueMode: 'chimes-voice',
  volume: 0.75,
  voiceRate: 0.95,
  voiceURI: '',
};

let sessionMuted = false;

function ensureContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = currentSettings.volume;
    masterGain.connect(audioCtx.destination);
  }
  return audioCtx;
}

export function setAudioSettings(settings) {
  currentSettings = {
    cueMode: settings.cueMode || 'chimes-voice',
    volume: typeof settings.volume === 'number' ? Math.max(0, Math.min(1, settings.volume)) : 0.75,
    voiceRate: typeof settings.voiceRate === 'number' ? Math.max(0.8, Math.min(1.15, settings.voiceRate)) : 0.95,
    voiceURI: settings.voiceURI || '',
  };
  if (masterGain && audioCtx) {
    try {
      masterGain.gain.setTargetAtTime(
        sessionMuted ? 0 : currentSettings.volume,
        audioCtx.currentTime,
        0.04
      );
    } catch {
      masterGain.gain.value = sessionMuted ? 0 : currentSettings.volume;
    }
  }
}

export function setSessionMuted(muted) {
  sessionMuted = Boolean(muted);
  if (sessionMuted) {
    stopSpeech();
  }
  if (masterGain && audioCtx) {
    try {
      masterGain.gain.setTargetAtTime(
        sessionMuted ? 0 : currentSettings.volume,
        audioCtx.currentTime,
        0.03
      );
    } catch {
      masterGain.gain.value = sessionMuted ? 0 : currentSettings.volume;
    }
  }
}

export function isSessionMuted() {
  return sessionMuted;
}

/**
 * Unlock and resume shared AudioContext inside a direct user click/tap gesture.
 */
export function unlockAudio() {
  try {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (masterGain) {
      masterGain.gain.value = sessionMuted ? 0 : currentSettings.volume;
    }
  } catch {
    // Web Audio unavailable — fail softly.
  }
}

function playSoftNote({
  freq,
  startTime,
  duration = 0.9,
  gain = 0.16,
  triangleRatio = 0.22,
  attack = 0.04,
}) {
  const ctx = ensureContext();
  if (!ctx || !masterGain || ctx.state === 'closed') return;

  const t0 = startTime;
  const end = t0 + attack + duration;

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, end);
  env.connect(masterGain);

  // Warm fundamental sine
  const oscSine = ctx.createOscillator();
  oscSine.type = 'sine';
  oscSine.frequency.setValueAtTime(freq, t0);
  oscSine.connect(env);

  // Gentle triangle harmonic
  const triGain = ctx.createGain();
  triGain.gain.value = triangleRatio;
  triGain.connect(env);

  const oscTri = ctx.createOscillator();
  oscTri.type = 'triangle';
  oscTri.frequency.setValueAtTime(freq, t0);
  oscTri.connect(triGain);

  const tracked = { oscSine, oscTri, env, triGain };
  activeNodes.add(tracked);

  oscSine.onended = () => {
    activeNodes.delete(tracked);
    try {
      oscSine.disconnect();
      oscTri.disconnect();
      triGain.disconnect();
      env.disconnect();
    } catch {
      // Ignore cleanup race
    }
  };

  oscSine.start(t0);
  oscTri.start(t0);
  oscSine.stop(end + 0.04);
  oscTri.stop(end + 0.04);
}

/**
 * Plays one of the 8 warm synthesized chimes.
 * forcePlay bypasses cueMode='visual-only' (used for Tone Key preview & Test button).
 */
export function playChime(name, options = {}) {
  const { forcePlay = false, freqOverride = null, direction = 'in' } = options;
  if (!forcePlay && (sessionMuted || currentSettings.cueMode === 'visual-only')) return;
  if (currentSettings.volume <= 0.001) return;

  try {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime + 0.015;

    switch (name) {
      case 'chimeStart':
        // Gentle rising triad: C5 -> E5 -> G5 spaced 110ms apart
        playSoftNote({ freq: 523.25, startTime: now, duration: 0.72, gain: 0.14 });
        playSoftNote({ freq: 659.25, startTime: now + 0.11, duration: 0.85, gain: 0.15 });
        playSoftNote({ freq: 783.99, startTime: now + 0.22, duration: 1.05, gain: 0.16 });
        break;

      case 'chimeFar':
        // Open horizon chord: D5 + A5 warm fifth ascending gently
        playSoftNote({ freq: 587.33, startTime: now, duration: 1.15, gain: 0.15, triangleRatio: 0.18 });
        playSoftNote({ freq: 880.0, startTime: now + 0.09, duration: 1.35, gain: 0.13, triangleRatio: 0.16 });
        break;

      case 'chimeNear':
        // Return soft bell: F4 -> A4 soft step
        playSoftNote({ freq: 349.23, startTime: now, duration: 0.75, gain: 0.15 });
        playSoftNote({ freq: 440.0, startTime: now + 0.12, duration: 0.9, gain: 0.14 });
        break;

      case 'chimeBlinkClose':
        // Soft low drop: warm E4 gentle sine decay
        playSoftNote({ freq: 329.63, startTime: now, duration: 0.85, gain: 0.15, triangleRatio: 0.12 });
        break;

      case 'chimeBlinkOpen':
        // Soft light lift: warm B4 gentle sine decay
        playSoftNote({ freq: 493.88, startTime: now, duration: 0.82, gain: 0.14, triangleRatio: 0.16 });
        break;

      case 'chimeStep':
        // Subtle water droplet: G5 (or pentatonic pitch override), gain 0.08, 180ms decay
        playSoftNote({
          freq: freqOverride || 783.99,
          startTime: now,
          duration: 0.18,
          gain: 0.08,
          triangleRatio: 0.14,
          attack: 0.02,
        });
        break;

      case 'chimeBowl': {
        // Warm palming singing bowl: 220 + 440 + 659 Hz soft hum, 2.2s gentle decay
        const scale = direction === 'out' ? 0.94 : 1.0;
        playSoftNote({ freq: 220 * scale, startTime: now, duration: 2.2, gain: 0.11, triangleRatio: 0.1, attack: 0.18 });
        playSoftNote({ freq: 440 * scale, startTime: now, duration: 2.0, gain: 0.055, triangleRatio: 0.08, attack: 0.22 });
        playSoftNote({ freq: 659 * scale, startTime: now, duration: 1.7, gain: 0.035, triangleRatio: 0.06, attack: 0.25 });
        break;
      }

      case 'chimeComplete':
        // Peaceful finish arpeggio: C5 -> E5 -> G5 -> C6
        playSoftNote({ freq: 523.25, startTime: now, duration: 0.95, gain: 0.13 });
        playSoftNote({ freq: 659.25, startTime: now + 0.13, duration: 1.05, gain: 0.13 });
        playSoftNote({ freq: 783.99, startTime: now + 0.26, duration: 1.15, gain: 0.14 });
        playSoftNote({ freq: 1046.5, startTime: now + 0.39, duration: 1.4, gain: 0.15, triangleRatio: 0.15 });
        break;

      default:
        break;
    }
  } catch {
    // Ignore synth errors silently.
  }
}

export function getAvailableVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  const calmHints = [
    'samantha', 'serena', 'moira', 'karen', 'tessa', 'fiona',
    'google uk english female', 'aria', 'sonia', 'libby', 'ava',
    'allison', 'natural', 'neural', 'zira', 'hazel', 'daniel',
  ];
  return [...voices].sort((a, b) => {
    const aEn = /^en/i.test(a.lang) ? 0 : 1;
    const bEn = /^en/i.test(b.lang) ? 0 : 1;
    if (aEn !== bEn) return aEn - bEn;
    const aHint = calmHints.some((h) => a.name.toLowerCase().includes(h)) ? 0 : 1;
    const bHint = calmHints.some((h) => b.name.toLowerCase().includes(h)) ? 0 : 1;
    if (aHint !== bHint) return aHint - bHint;
    return a.name.localeCompare(b.name);
  });
}

function resolvePreferredVoice() {
  const voices = getAvailableVoices();
  if (voices.length === 0) return null;
  if (currentSettings.voiceURI) {
    const exact = voices.find((v) => v.voiceURI === currentSettings.voiceURI);
    if (exact) return exact;
  }
  return voices.find((v) => /^en/i.test(v.lang)) || voices[0];
}

export function stopSpeech() {
  if (speechTimeoutId !== null) {
    window.clearTimeout(speechTimeoutId);
    speechTimeoutId = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}

export function speak(text, { forceSpeak = false, delayMs = 0 } = {}) {
  if (!text) return;
  if (!forceSpeak && (sessionMuted || currentSettings.cueMode !== 'chimes-voice')) return;
  if (currentSettings.volume <= 0.001) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  stopSpeech();

  const fire = () => {
    speechTimeoutId = null;
    if (!forceSpeak && (sessionMuted || currentSettings.cueMode !== 'chimes-voice')) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voice = resolvePreferredVoice();
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = 'en-US';
      }
      utter.rate = currentSettings.voiceRate;
      utter.pitch = 0.96;
      utter.volume = Math.min(1, currentSettings.volume * 0.95);
      window.speechSynthesis.speak(utter);
    } catch {
      // Seamlessly continue with chimes only if speech fails.
    }
  };

  if (delayMs > 0) {
    speechTimeoutId = window.setTimeout(fire, delayMs);
  } else {
    fire();
  }
}

/**
 * Triggers a synchronized chime + optional delayed calm voice command (180ms).
 */
export function cue(chimeName, text, options = {}) {
  if (chimeName) {
    playChime(chimeName, options);
  }
  if (text) {
    speak(text, { delayMs: chimeName ? 180 : 0 });
  }
}

/**
 * Immediately silences speech, cancels delayed cues, stops active oscillators,
 * and suspends the AudioContext so nothing leaks in background tabs.
 */
export function stopAllAudio() {
  stopSpeech();
  for (const node of activeNodes) {
    try {
      node.oscSine.stop();
      node.oscTri.stop();
    } catch {
      // Already stopped
    }
  }
  activeNodes.clear();
  if (audioCtx && audioCtx.state === 'running') {
    audioCtx.suspend().catch(() => {});
  }
}

export function testChimeAndVoice() {
  unlockAudio();
  playChime('chimeStart', { forcePlay: true });
  speak('Welcome to Drishti. Your eyes can rest here.', { forceSpeak: true, delayMs: 360 });
}
