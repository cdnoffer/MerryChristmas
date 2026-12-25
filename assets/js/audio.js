/* ==========================================================================
   Merry & Bright — the little Christmas radio
   Five instrumental carols, synthesised live with the Web Audio API:
     • Snowfall on Christmas Eve   (original, wistful piano)
     • A Quiet Midnight            (original, minor-key nocturne)
     • Silent Night                (traditional, 1818 — public domain)
     • Deck the Halls              (traditional Welsh air — public domain)
     • Jingle Bells                (traditional, 1857 — public domain)
   No samples, no downloads, no copyrighted recordings. A random carol is
   chosen every time the page opens.
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Notes & little helpers
     ------------------------------------------------------------------------ */

  const NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function midi(name) {
    if (typeof name === "number") return name;
    const match = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    if (!match) return 60;
    let value = NOTE_BASE[match[1]];
    if (match[2] === "#") value += 1;
    if (match[2] === "b") value -= 1;
    return 12 * (Number(match[3]) + 1) + value;
  }

  const noteFreq = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function pushPiano(events, beat, role, note, hold, vel, humanize = 0.008) {
    events.push({ type: "piano", role, midi: midi(note), beat, hold, vel, humanize });
  }

  function pushPad(events, beat, names, durBeats, vel) {
    names.forEach((name, index) => {
      events.push({ type: "pad", beat, midi: midi(name), durBeats, vel, index });
    });
  }

  function pushBell(events, beat, note, vel) {
    events.push({ type: "bell", beat, midi: midi(note), vel });
  }

  function pushJingle(events, beat, vel) {
    events.push({ type: "jingle", beat, vel });
  }

  /* ========================================================================
     TRACK 1 — "Snowfall on Christmas Eve" (original)
     A wistful D-major piano piece: 28 bars at 68 BPM, roughly 99 seconds.
     ======================================================================== */

  const SNOWFALL_BPM = 68;
  const SNOWFALL_BEAT = 60 / SNOWFALL_BPM;
  const SNOWFALL_BARS_COUNT = 28;

  const SNOWFALL_CHORDS = {
    Dadd9: { bass: "D2", tones: ["D3", "A3", "E4", "F#4", "A4", "D5", "F#5"], pad: ["D3", "A3", "E4", "F#4"] },
    Bm7: { bass: "B2", tones: ["F#3", "B3", "D4", "F#4", "A4", "B4", "D5"], pad: ["B2", "F#3", "A3", "D4"] },
    Gmaj7: { bass: "G2", tones: ["D3", "G3", "B3", "D4", "F#4", "A4", "B4"], pad: ["G2", "D3", "B3", "F#4"] },
    Asus4: { bass: "A2", tones: ["E3", "A3", "D4", "E4", "A4", "D5", "E5"], pad: ["A2", "E3", "A3", "D4"] },
    D: { bass: "D2", tones: ["D3", "A3", "D4", "F#4", "A4", "D5", "F#5"], pad: ["D3", "A3", "D4", "F#4"] },
    AoverC: { bass: "C#2", tones: ["C#3", "A3", "C#4", "E4", "A4", "C#5", "E5"], pad: ["C#3", "A3", "E4", "A4"] },
    Gadd9: { bass: "G2", tones: ["D3", "G3", "A3", "B3", "D4", "G4", "A4"], pad: ["G2", "D3", "A3", "B3"] },
    DoverF: { bass: "F#2", tones: ["F#3", "A3", "D4", "F#4", "A4", "D5", "F#5"], pad: ["F#2", "A3", "D4", "A4"] },
    Em7: { bass: "E2", tones: ["E3", "B3", "D4", "G4", "B4", "D5", "G5"], pad: ["E3", "B3", "D4", "G4"] },
    A: { bass: "A2", tones: ["E3", "A3", "C#4", "E4", "A4", "C#5", "E5"], pad: ["A2", "E3", "A3", "C#4"] },
    A6: { bass: "A2", tones: ["E3", "A3", "C#4", "F#4", "A4", "C#5", "F#5"], pad: ["A2", "E3", "C#4", "F#4"] },
    Fsm7: { bass: "F#2", tones: ["C#3", "F#3", "A3", "E4", "F#4", "A4", "C#5"], pad: ["F#2", "C#3", "A3", "E4"] },
    Em9: { bass: "E2", tones: ["B2", "G3", "D4", "F#4", "B4", "D5", "G5"], pad: ["E2", "B2", "G3", "D4", "F#4"] },
    A7sus4: { bass: "A2", tones: ["E3", "G3", "D4", "E4", "A4", "D5", "E5"], pad: ["A2", "E3", "G3", "D4"] },
    A7: { bass: "A2", tones: ["E3", "G3", "C#4", "E4", "A4", "C#5", "E5"], pad: ["A2", "E3", "G3", "C#4"] },
  };

  // Intro (4) · A theme (8) · B theme (8) · A theme reprise (8)
  const SNOWFALL_BARS = [
    "Dadd9", "Bm7", "Gmaj7", "Asus4",
    "D", "AoverC", "Bm7", "Gadd9", "DoverF", "Em7", "Asus4", "A",
    "Gmaj7", "A6", "Fsm7", "Bm7", "Em9", "A7sus4", "DoverF", "D",
    "D", "AoverC", "Bm7", "Gadd9", "DoverF", "Em7", "Asus4", "A7",
  ];

  // [beat in bar, note, length in beats]
  const SNOWFALL_MELODY = {
    5: [[0, "F#5", 1.5], [1.5, "E5", 0.5], [2, "D5", 1], [3, "A4", 1]],
    6: [[0, "C#5", 1.5], [1.5, "E5", 0.5], [2, "A4", 1.5], [3.5, "E5", 0.5]],
    7: [[0, "D5", 1], [1, "F#5", 1], [2, "E5", 0.5], [2.5, "D5", 0.5], [3, "B4", 1]],
    8: [[0, "D5", 1.5], [1.5, "E5", 0.5], [2, "B4", 1.5], [3.5, "A4", 0.5]],
    9: [[0, "A4", 0.5], [0.5, "D5", 0.5], [1, "F#5", 1.5], [2.5, "E5", 0.5], [3, "D5", 1]],
    10: [[0, "E5", 1.5], [1.5, "D5", 0.5], [2, "B4", 1], [3, "G4", 1]],
    11: [[0, "A4", 1], [1, "D5", 1], [2, "E5", 1.5], [3.5, "D5", 0.5]],
    12: [[0, "C#5", 1.5], [1.5, "B4", 0.5], [2, "A4", 2]],
    13: [[0, "B4", 1], [1, "D5", 1], [2, "F#5", 1.5], [3.5, "E5", 0.5]],
    14: [[0, "E5", 1], [1, "C#5", 1], [2, "F#5", 1], [3, "E5", 1]],
    15: [[0, "F#5", 1.5], [1.5, "E5", 0.5], [2, "C#5", 1], [3, "A4", 1]],
    16: [[0, "B4", 1], [1, "D5", 1], [2, "F#5", 1], [3, "E5", 0.5], [3.5, "D5", 0.5]],
    17: [[0, "E5", 1.5], [1.5, "F#5", 0.5], [2, "G5", 1], [3, "F#5", 1]],
    18: [[0, "E5", 1.5], [1.5, "D5", 0.5], [2, "B4", 1], [3, "A4", 1]],
    19: [[0, "D5", 1], [1, "F#5", 1], [2, "A5", 1.5], [3.5, "F#5", 0.5]],
    20: [[0, "E5", 1], [1, "D5", 1], [2, "A4", 2]],
    21: [[0, "F#5", 1.5], [1.5, "E5", 0.5], [2, "D5", 1], [3, "A4", 1]],
    22: [[0, "C#5", 1.5], [1.5, "E5", 0.5], [2, "A4", 1], [3, "E5", 1]],
    23: [[0, "D5", 1], [1, "F#5", 1], [2, "E5", 0.5], [2.5, "D5", 0.5], [3, "B4", 1]],
    24: [[0, "D5", 1.5], [1.5, "E5", 0.5], [2, "B4", 1], [3, "D5", 1]],
    25: [[0, "A4", 0.5], [0.5, "D5", 0.5], [1, "F#5", 1.5], [2.5, "E5", 0.5], [3, "D5", 1]],
    26: [[0, "E5", 1.5], [1.5, "D5", 0.5], [2, "B4", 1], [3, "G4", 1]],
    27: [[0, "A4", 1], [1, "D5", 1], [2, "E5", 1], [3, "D5", 0.5], [3.5, "E5", 0.5]],
    28: [[0, "C#5", 1.5], [1.5, "B4", 0.5], [2, "A4", 2]],
  };

  const SNOWFALL_INTRO_BELLS = ["A5", "F#5", "D6", "A5"];

  function buildSnowfall() {
    const events = [];

    SNOWFALL_BARS.forEach((chordKey, barIndex) => {
      const chord = SNOWFALL_CHORDS[chordKey];
      const barBeat = barIndex * 4;
      const isIntro = barIndex < 4;
      const isFinale = barIndex >= 20;
      const tones = chord.tones.map(midi);

      pushPad(events, barBeat, chord.pad, 4, isIntro ? 0.5 : 0.58);

      // left hand: low root on beat one
      pushPiano(events, barBeat, "bass", chord.bass, 1.85, isIntro ? 0.56 : 0.62, 0);

      // right hand: rolling broken chords
      if (isIntro) {
        [
          [0.5, 1, 0.3],
          [1.5, 2, 0.34],
          [2, 3, 0.4],
          [2.5, 4, 0.36],
          [3.5, 2, 0.27],
        ].forEach(([beat, toneIndex, velocity]) => {
          pushPiano(events, barBeat + beat, "arp", tones[Math.min(toneIndex, tones.length - 1)], 1.15, velocity, 0.012);
        });
      } else {
        [
          [0, 0, 0.38],
          [0.5, 1, 0.3],
          [1, 2, 0.35],
          [1.5, 3, 0.37],
          [2, 4, 0.4],
          [2.5, 3, 0.32],
          [3, 2, 0.34],
          [3.5, 1, 0.28],
        ].forEach(([beat, toneIndex, velocity]) => {
          pushPiano(events, barBeat + beat, "arp", tones[Math.min(toneIndex, tones.length - 1)], 1.12, velocity + (isFinale ? 0.03 : 0), 0.012);
        });
        if (isFinale) {
          pushPiano(events, barBeat + 2.5, "arp", tones[Math.min(5, tones.length - 1)], 0.95, 0.25, 0.015);
        }
      }

      // the tune
      const melody = SNOWFALL_MELODY[barIndex + 1] || [];
      melody.forEach(([beat, name, length]) => {
        const noteNumber = midi(name);
        const duration = length * SNOWFALL_BEAT;
        pushPiano(
          events,
          barBeat + beat,
          "melody",
          noteNumber,
          Math.min(2.25, Math.max(duration, 0.42) + 0.5),
          length >= 1.5 ? 0.88 : length >= 1 ? 0.82 : 0.74,
          0.006
        );

        if (barIndex >= 12) {
          pushBell(events, barBeat + beat, noteNumber + 12, isFinale ? 0.46 : 0.28);
        }
      });

      // delicate music-box snowflakes in the intro
      if (isIntro) {
        pushBell(events, barBeat + 2.5, SNOWFALL_INTRO_BELLS[barIndex], 0.25);
        pushBell(events, barBeat + 3.5, SNOWFALL_INTRO_BELLS[(barIndex + 2) % 4], 0.17);
      }
    });

    return { bpm: SNOWFALL_BPM, beatsPerBar: 4, bars: SNOWFALL_BARS_COUNT, totalBeats: SNOWFALL_BARS_COUNT * 4, events };
  }

  /* ========================================================================
     TRACK 2 — "A Quiet Midnight" (original)
     A wistful A-minor nocturne with rolling figures; 22 bars at 76 BPM.
     ======================================================================== */

  const QUIET_CHORDS = {
    Amadd9: { bass: "A2", tones: ["A3", "E4", "B4", "C5", "E5", "A5"], pad: ["A3", "E4", "B4", "C5"] },
    Am: { bass: "A2", tones: ["A3", "E4", "A4", "C5", "E5", "A5"], pad: ["A3", "E4", "A4", "C5"] },
    Fmaj7: { bass: "F2", tones: ["F3", "C4", "E4", "A4", "C5", "E5"], pad: ["F3", "C4", "E4", "A4"] },
    Cmaj7: { bass: "C2", tones: ["C3", "G3", "B3", "E4", "G4", "B4"], pad: ["C3", "G3", "B3", "E4"] },
    G6: { bass: "G2", tones: ["G3", "D4", "E4", "G4", "B4", "D5"], pad: ["G2", "D3", "E4", "B4"] },
    G: { bass: "G2", tones: ["G3", "D4", "G4", "B4", "D5", "G5"], pad: ["G2", "D3", "G3", "B4"] },
    Dm7: { bass: "D2", tones: ["D3", "A3", "C4", "F4", "A4", "C5"], pad: ["D3", "A3", "C4", "F4"] },
    E7sus4: { bass: "E2", tones: ["E3", "B3", "D4", "A4", "B4", "D5"], pad: ["E3", "B3", "A3", "D4"] },
    Em7: { bass: "E2", tones: ["E3", "B3", "D4", "G4", "B4", "D5"], pad: ["E3", "B3", "D4", "G4"] },
  };

  // Intro (2) · A theme (8) · B theme (8) · A theme reprise (4)
  const QUIET_BARS = [
    "Amadd9", "Fmaj7",
    "Am", "Fmaj7", "Cmaj7", "G6", "Am", "Fmaj7", "Dm7", "E7sus4",
    "Fmaj7", "G", "Em7", "Am", "Fmaj7", "G", "Cmaj7", "E7sus4",
    "Am", "Fmaj7", "Cmaj7", "G6",
  ];

  const QUIET_MELODY = {
    3: [[0, "E5", 1.5], [1.5, "D5", 0.5], [2, "C5", 1], [3, "B4", 1]],
    4: [[0, "C5", 1.5], [1.5, "A4", 0.5], [2, "C5", 1], [3, "E5", 1]],
    5: [[0, "D5", 1], [1, "E5", 1], [2, "G5", 1.5], [3.5, "E5", 0.5]],
    6: [[0, "D5", 1.5], [1.5, "B4", 0.5], [2, "G4", 2]],
    7: [[0, "E5", 1.5], [1.5, "D5", 0.5], [2, "C5", 1], [3, "B4", 1]],
    8: [[0, "A4", 1], [1, "C5", 1], [2, "E5", 1.5], [3.5, "D5", 0.5]],
    9: [[0, "F5", 1.5], [1.5, "E5", 0.5], [2, "D5", 1], [3, "A4", 1]],
    10: [[0, "B4", 1], [1, "D5", 1], [2, "E5", 1.5], [3.5, "D5", 0.5]],
    11: [[0, "A5", 1.5], [1.5, "G5", 0.5], [2, "F5", 1], [3, "C5", 1]],
    12: [[0, "B4", 1], [1, "D5", 1], [2, "G5", 1.5], [3.5, "F5", 0.5]],
    13: [[0, "E5", 1.5], [1.5, "D5", 0.5], [2, "B4", 1], [3, "G4", 1]],
    14: [[0, "A4", 1], [1, "C5", 1], [2, "E5", 1.5], [3.5, "D5", 0.5]],
    15: [[0, "C5", 1], [1, "E5", 1], [2, "A5", 1.5], [3.5, "G5", 0.5]],
    16: [[0, "G5", 1], [1, "E5", 1], [2, "D5", 1.5], [3.5, "B4", 0.5]],
    17: [[0, "C5", 1], [1, "E5", 1], [2, "G5", 1], [3, "E5", 1]],
    18: [[0, "D5", 1.5], [1.5, "B4", 0.5], [2, "A4", 1.5], [3.5, "B4", 0.5]],
    19: [[0, "E5", 1.5], [1.5, "D5", 0.5], [2, "C5", 1], [3, "B4", 1]],
    20: [[0, "C5", 1.5], [1.5, "A4", 0.5], [2, "C5", 1], [3, "E5", 1]],
    21: [[0, "D5", 1], [1, "E5", 1], [2, "G5", 1.5], [3.5, "E5", 0.5]],
    22: [[0, "D5", 1.5], [1.5, "B4", 0.5], [2, "G4", 2]],
  };

  const QUIET_INTRO_BELLS = [
    ["E5", "B5"],
    ["C6", "A5"],
  ];

  function buildQuietMidnight() {
    const bpm = 76;
    const beat = 60 / bpm;
    const events = [];

    QUIET_BARS.forEach((chordKey, barIndex) => {
      const chord = QUIET_CHORDS[chordKey];
      const barBeat = barIndex * 4;
      const isIntro = barIndex < 2;
      const isLift = barIndex >= 10;
      const isFinale = barIndex >= 18;
      const tones = chord.tones.map(midi);

      pushPad(events, barBeat, chord.pad, 4, isIntro ? 0.5 : 0.58);
      pushPiano(events, barBeat, "bass", chord.bass, 1.95, isIntro ? 0.54 : 0.62, 0);

      if (isLift) {
        pushPiano(events, barBeat + 2, "arp", midi(chord.bass) + 12, 0.9, isFinale ? 0.28 : 0.24, 0.012);
      }

      if (isIntro) {
        // gentle music-box-like broken chords before the tune arrives
        [
          [0.5, 1, 0.25],
          [1, 2, 0.29],
          [1.5, 3, 0.26],
          [2, 4, 0.31],
          [2.5, 3, 0.25],
          [3, 2, 0.28],
          [3.5, 1, 0.23],
        ].forEach(([offset, toneIndex, velocity]) => {
          pushPiano(events, barBeat + offset, "arp", tones[Math.min(toneIndex, tones.length - 1)], 0.95, velocity, 0.012);
        });

        const bells = QUIET_INTRO_BELLS[barIndex] || [];
        pushBell(events, barBeat + 1.5, bells[0], 0.24);
        pushBell(events, barBeat + 3.25, bells[1], 0.17);
      } else {
        const liftBonus = isFinale ? 0.025 : 0;
        [
          [0, 0, 0.35],
          [0.5, 1, 0.27],
          [1, 2, 0.31],
          [1.5, 3, 0.33],
          [2, 4, 0.37],
          [2.5, 3, 0.29],
          [3, 2, 0.31],
          [3.5, 1, 0.25],
        ].forEach(([offset, toneIndex, velocity]) => {
          pushPiano(events, barBeat + offset, "arp", tones[Math.min(toneIndex, tones.length - 1)], 1.02, velocity + liftBonus, 0.012);
        });
      }

      const melody = QUIET_MELODY[barIndex + 1] || [];
      melody.forEach(([offset, name, length]) => {
        const noteNumber = midi(name);
        const duration = length * beat;
        pushPiano(
          events,
          barBeat + offset,
          "melody",
          noteNumber,
          clamp(duration + 0.55, 0.65, 2.35),
          length >= 1.5 ? 0.87 : length >= 1 ? 0.8 : 0.72,
          0.006
        );
        if (isLift) {
          pushBell(events, barBeat + offset, noteNumber + 12, isFinale ? 0.3 : 0.24);
        }
      });
    });

    return { bpm, beatsPerBar: 4, bars: QUIET_BARS.length, totalBeats: QUIET_BARS.length * 4, events };
  }

  /* ========================================================================
     TRACK 3 — "Silent Night" (traditional, Franz Xaver Gruber, 1818)
     Original lullaby arrangement in D major, 6/8. Beat unit = one eighth note,
     six per bar; two verses (piano, then piano with a music-box halo).
     ======================================================================== */

  const SILENT_CHORDS = {
    D: { bass: "D2", tones: ["D3", "A3", "D4", "F#4", "A4", "D5"], pad: ["D3", "A3", "D4", "F#4"] },
    G: { bass: "G2", tones: ["D3", "G3", "B3", "D4", "G4", "B4"], pad: ["G2", "D3", "B3", "D4"] },
    A7: { bass: "A2", tones: ["E3", "G3", "A3", "C#4", "E4", "G4"], pad: ["A2", "E3", "G3", "C#4"] },
  };

  const SILENT_BARS = ["D", "D", "A7", "D", "G", "D", "G", "D", "A7", "D", "D", "D"];

  // [eighth-note position in a 6/8 bar, note, length in eighths]
  const SILENT_MELODY = [
    [[0, "A4", 1.5], [1.5, "B4", 0.5], [2, "A4", 1], [3, "F#4", 3]],
    [[0, "A4", 1.5], [1.5, "B4", 0.5], [2, "A4", 1], [3, "F#4", 3]],
    [[0, "E5", 2], [2, "E5", 1], [3, "C#5", 3]],
    [[0, "D5", 2], [2, "D5", 1], [3, "A4", 3]],
    [[0, "B4", 2], [2, "B4", 1], [3, "D5", 1.5], [4.5, "C#5", 0.5], [5, "B4", 1]],
    [[0, "A4", 1.5], [1.5, "B4", 0.5], [2, "A4", 1], [3, "F#4", 3]],
    [[0, "B4", 2], [2, "B4", 1], [3, "D5", 1.5], [4.5, "C#5", 0.5], [5, "B4", 1]],
    [[0, "A4", 1.5], [1.5, "B4", 0.5], [2, "A4", 1], [3, "F#4", 3]],
    [[0, "E5", 2], [2, "E5", 1], [3, "G5", 1.5], [4.5, "E5", 0.5], [5, "C#5", 1]],
    [[0, "D5", 3], [3, "F#5", 3]],
    [[0, "D5", 1], [1, "A4", 1], [2, "F#4", 1], [3, "A4", 1.5], [4.5, "G4", 0.5], [5, "E4", 1]],
    [[0, "D5", 6]],
  ];

  function buildSilentNight() {
    const bpm = 156; // eighth notes per minute → dotted-quarter pulse = 52 BPM
    const beat = 60 / bpm;
    const bars = 24;
    const events = [];

    for (let barIndex = 0; barIndex < bars; barIndex += 1) {
      const pass = barIndex < 12 ? 0 : 1;
      const sourceBar = barIndex % 12;
      const chord = SILENT_CHORDS[SILENT_BARS[sourceBar]];
      const barBeat = barIndex * 6;
      const tones = chord.tones.map(midi);

      pushPad(events, barBeat, chord.pad, 6, pass ? 0.62 : 0.54);
      pushPiano(events, barBeat, "bass", chord.bass, 2.1, pass ? 0.6 : 0.54, 0);
      if (pass) pushPiano(events, barBeat, "bass", midi(chord.bass) + 12, 1.45, 0.25, 0.01);

      // rocking 6/8 accompaniment: one note on each eighth after the bass
      [
        [1, 1, 0.23],
        [2, 2, 0.26],
        [3, 4, 0.3],
        [4, 3, 0.27],
        [5, 2, 0.22],
      ].forEach(([offset, toneIndex, velocity]) => {
        pushPiano(events, barBeat + offset, "arp", tones[Math.min(toneIndex, tones.length - 1)], 0.9, velocity + (pass ? 0.03 : 0), 0.012);
      });

      SILENT_MELODY[sourceBar].forEach(([offset, name, length]) => {
        const noteNumber = midi(name);
        const duration = length * beat;
        pushPiano(
          events,
          barBeat + offset,
          "melody",
          noteNumber,
          clamp(duration + 0.45, 0.65, 2.75),
          length >= 3 ? 0.84 : length >= 2 ? 0.8 : 0.73,
          0.006
        );
        if (pass) pushBell(events, barBeat + offset, noteNumber + 12, length >= 3 ? 0.25 : 0.2);
      });
    }

    // balance this arrangement against the other carols in the player
    events.forEach((event) => {
      if (typeof event.vel === "number") event.vel *= 0.82;
    });

    return { bpm, beatsPerBar: 6, bars, totalBeats: bars * 6, events };
  }

  /* ========================================================================
     TRACK 4 — "Deck the Halls" (traditional Welsh air, "Nos Galan")
     Original piano arrangement in F major, 4/4. Two verses at 112 BPM.
     ======================================================================== */

  const DECK_CHORDS = {
    F: { bass: "F2", tones: ["F3", "C4", "F4", "A4", "C5", "F5"], pad: ["F3", "C4", "F4", "A4"] },
    C7: { bass: "C2", tones: ["C3", "G3", "Bb3", "E4", "G4", "Bb4"], pad: ["C3", "G3", "Bb3", "E4"] },
    Bb: { bass: "Bb2", tones: ["F3", "Bb3", "D4", "F4", "Bb4", "D5"], pad: ["Bb2", "F3", "Bb3", "D4"] },
    Dm: { bass: "D2", tones: ["D3", "A3", "D4", "F4", "A4", "D5"], pad: ["D3", "A3", "D4", "F4"] },
  };

  const DECK_BARS = [
    "F", "F", "C7", "F", "F", "F", "C7", "F",
    "C7", "F", "Dm", "C7", "F", "F", "Bb", "F",
  ];

  const DECK_MELODY = [
    [[0, "C5", 1.5], [1.5, "Bb4", 0.5], [2, "A4", 1], [3, "G4", 1]],
    [[0, "F4", 1], [1, "G4", 1], [2, "A4", 1], [3, "F4", 1]],
    [[0, "G4", 0.5], [0.5, "A4", 0.5], [1, "Bb4", 0.5], [1.5, "G4", 0.5], [2, "A4", 1.5], [3.5, "G4", 0.5]],
    [[0, "F4", 1], [1, "E4", 1], [2, "F4", 2]],
    [[0, "C5", 1.5], [1.5, "Bb4", 0.5], [2, "A4", 1], [3, "G4", 1]],
    [[0, "F4", 1], [1, "G4", 1], [2, "A4", 1], [3, "F4", 1]],
    [[0, "G4", 0.5], [0.5, "A4", 0.5], [1, "Bb4", 0.5], [1.5, "G4", 0.5], [2, "A4", 1.5], [3.5, "G4", 0.5]],
    [[0, "F4", 1], [1, "E4", 1], [2, "F4", 2]],
    [[0, "G4", 1.5], [1.5, "A4", 0.5], [2, "Bb4", 1], [3, "G4", 1]],
    [[0, "A4", 1.5], [1.5, "Bb4", 0.5], [2, "C5", 1], [3, "G4", 1]],
    [[0, "A4", 0.5], [0.5, "B4", 0.5], [1, "C5", 1], [2, "D5", 0.5], [2.5, "E5", 0.5], [3, "F5", 1]],
    [[0, "E5", 1], [1, "D5", 1], [2, "C5", 2]],
    [[0, "C5", 1.5], [1.5, "Bb4", 0.5], [2, "A4", 1], [3, "G4", 1]],
    [[0, "F4", 1], [1, "G4", 1], [2, "A4", 1], [3, "F4", 1]],
    [[0, "D5", 0.5], [0.5, "D5", 0.5], [1, "D5", 0.5], [1.5, "D5", 0.5], [2, "C5", 1.5], [3.5, "Bb4", 0.5]],
    [[0, "A4", 1], [1, "G4", 1], [2, "F4", 2]],
  ];

  function buildDeckTheHalls() {
    const bpm = 112;
    const beat = 60 / bpm;
    const bars = 32;
    const events = [];

    for (let barIndex = 0; barIndex < bars; barIndex += 1) {
      const pass = barIndex >= 16 ? 1 : 0;
      const sourceBar = barIndex % 16;
      const chord = DECK_CHORDS[DECK_BARS[sourceBar]];
      const barBeat = barIndex * 4;
      const tones = chord.tones.map(midi);

      pushPad(events, barBeat, chord.pad, 4, pass ? 0.5 : 0.44);
      pushPiano(events, barBeat, "bass", chord.bass, 1.05, pass ? 0.64 : 0.58, 0);
      pushPiano(events, barBeat + 2, "bass", midi(chord.bass) + 12, 0.9, pass ? 0.36 : 0.3, 0.006);

      [
        [0.5, 1, 0.25],
        [1, 2, 0.29],
        [1.5, 3, 0.31],
        [2.5, 2, 0.26],
        [3, 3, 0.29],
        [3.5, 4, 0.31],
      ].forEach(([offset, toneIndex, velocity]) => {
        pushPiano(events, barBeat + offset, "arp", tones[Math.min(toneIndex, tones.length - 1)], 0.82, velocity + (pass ? 0.035 : 0), 0.012);
      });

      DECK_MELODY[sourceBar].forEach(([offset, name, length]) => {
        const noteNumber = midi(name);
        const duration = length * beat;
        const hold = clamp(duration * 0.82 + 0.38, 0.52, 1.35);
        const velocity = (length >= 2 ? 0.82 : length >= 1 ? 0.78 : 0.7) + (pass ? 0.04 : 0);
        pushPiano(events, barBeat + offset, "melody", noteNumber, hold, velocity, 0.006);
        if (pass) pushBell(events, barBeat + offset, noteNumber + 12, length >= 2 ? 0.27 : length >= 1 ? 0.23 : 0.18);
      });
    }

    // balance this arrangement against the other carols in the player
    events.forEach((event) => {
      if (typeof event.vel === "number") event.vel *= 0.78;
    });

    return { bpm, beatsPerBar: 4, bars, totalBeats: bars * 4, events };
  }

  /* ========================================================================
     TRACK 5 — "Jingle Bells" (traditional, James Lord Pierpont, 1857)
     Original stride-piano arrangement in G major with soft sleigh bells.
     Intro (2) · Verse (8) · Chorus (8) · Verse (8) · Chorus (8) · Outro (2)
     ======================================================================== */

  const JINGLE_CHORDS = {
    G: { bass: "G2", tones: ["G3", "B3", "D4", "G4", "B4", "D5"], pulse: ["B3", "D4", "G4"], pad: ["G2", "D3", "G3", "B3"] },
    C: { bass: "C2", tones: ["C3", "E3", "G3", "C4", "E4", "G4"], pulse: ["C4", "E4", "G4"], pad: ["C3", "G3", "C4", "E4"] },
    D7: { bass: "D2", tones: ["D3", "F#3", "A3", "C4", "D4", "F#4"], pulse: ["A3", "C4", "F#4"], pad: ["D3", "A3", "C4", "F#4"] },
    Am: { bass: "A2", tones: ["E3", "A3", "C4", "E4", "A4", "C5"], pulse: ["A3", "C4", "E4"], pad: ["A2", "E3", "A3", "C4"] },
  };

  const JINGLE_VERSE_CHORDS = [
    ["G", "G"], ["G", "C"], ["Am", "D7"], ["D7", "G"],
    ["G", "G"], ["G", "C"], ["Am", "D7"], ["D7", "G"],
  ];

  const JINGLE_CHORUS_CHORDS = [
    ["G", "G"], ["G", "G"], ["C", "G"], ["G", "D7"],
    ["G", "G"], ["G", "G"], ["C", "G"], ["D7", "G"],
  ];

  const JINGLE_INTRO_CHORDS = [["G", "G"], ["G", "D7"]];
  const JINGLE_OUTRO_CHORDS = [["G", "D7"], ["G", "G"]];

  const JINGLE_VERSE_MELODY = [
    [[0, "D4", 0.5], [0.5, "B4", 0.5], [1, "A4", 0.5], [1.5, "G4", 0.5], [2, "D4", 1.5], [3.5, "D4", 0.5]],
    [[0, "D4", 0.5], [0.5, "B4", 0.5], [1, "A4", 0.5], [1.5, "G4", 0.5], [2, "E4", 2]],
    [[0, "E4", 0.5], [0.5, "C5", 0.5], [1, "B4", 0.5], [1.5, "A4", 0.5], [2, "F#4", 1.5], [3.5, "D5", 0.5]],
    [[0, "E5", 0.5], [0.5, "D5", 0.5], [1, "C5", 0.5], [1.5, "A4", 0.5], [2, "B4", 2]],
    [[0, "D4", 0.5], [0.5, "B4", 0.5], [1, "A4", 0.5], [1.5, "G4", 0.5], [2, "D4", 2]],
    [[0, "D4", 0.5], [0.5, "B4", 0.5], [1, "A4", 0.5], [1.5, "G4", 0.5], [2, "E4", 1.5], [3.5, "E4", 0.5]],
    [[0, "E4", 0.5], [0.5, "C5", 0.5], [1, "B4", 0.5], [1.5, "A4", 0.5], [2, "D5", 0.5], [2.5, "D5", 0.5], [3, "D5", 0.5], [3.5, "D5", 0.5]],
    [[0, "E5", 0.5], [0.5, "D5", 0.5], [1, "C5", 0.5], [1.5, "A4", 0.5], [2, "G4", 1]],
  ];

  const JINGLE_CHORUS_MELODY = [
    [[0, "B4", 0.5], [0.5, "B4", 0.5], [1, "B4", 1], [2, "B4", 0.5], [2.5, "B4", 0.5], [3, "B4", 1]],
    [[0, "B4", 0.5], [0.5, "D5", 0.5], [1, "G4", 0.75], [1.75, "A4", 0.25], [2, "B4", 2]],
    [[0, "C5", 0.5], [0.5, "C5", 0.5], [1, "C5", 0.75], [1.75, "C5", 0.25], [2, "C5", 0.5], [2.5, "B4", 0.5], [3, "B4", 0.5], [3.5, "B4", 0.25], [3.75, "B4", 0.25]],
    [[0, "B4", 0.5], [0.5, "A4", 0.5], [1, "A4", 0.5], [1.5, "B4", 0.5], [2, "A4", 1], [3, "D5", 1]],
    [[0, "B4", 0.5], [0.5, "B4", 0.5], [1, "B4", 1], [2, "B4", 0.5], [2.5, "B4", 0.5], [3, "B4", 1]],
    [[0, "B4", 0.5], [0.5, "D5", 0.5], [1, "G4", 0.75], [1.75, "A4", 0.25], [2, "B4", 2]],
    [[0, "C5", 0.5], [0.5, "C5", 0.5], [1, "C5", 0.75], [1.75, "C5", 0.25], [2, "C5", 0.5], [2.5, "B4", 0.5], [3, "B4", 0.5], [3.5, "B4", 0.25], [3.75, "B4", 0.25]],
    [[0, "D5", 0.5], [0.5, "D5", 0.5], [1, "C5", 0.5], [1.5, "A4", 0.5], [2, "G4", 2]],
  ];

  function buildJingleBells() {
    const bpm = 126;
    const beat = 60 / bpm;
    const events = [];

    const sections = [
      { kind: "intro", bars: JINGLE_INTRO_CHORDS, length: 2 },
      { kind: "verse", bars: JINGLE_VERSE_CHORDS, melody: JINGLE_VERSE_MELODY, length: 8, bells: 0, lift: 0 },
      { kind: "chorus", bars: JINGLE_CHORUS_CHORDS, melody: JINGLE_CHORUS_MELODY, length: 8, bells: 0.22, lift: 0.03 },
      { kind: "verse", bars: JINGLE_VERSE_CHORDS, melody: JINGLE_VERSE_MELODY, length: 8, bells: 0.2, lift: 0.03 },
      { kind: "chorus", bars: JINGLE_CHORUS_CHORDS, melody: JINGLE_CHORUS_MELODY, length: 8, bells: 0.3, lift: 0.055 },
      { kind: "outro", bars: JINGLE_OUTRO_CHORDS, length: 2 },
    ];

    let barIndex = 0;

    sections.forEach((section) => {
      for (let localBar = 0; localBar < section.length; localBar += 1) {
        const cells = section.bars[localBar];
        const barBeat = barIndex * 4;
        const isMain = section.kind === "verse" || section.kind === "chorus";
        const lift = section.lift || 0;

        // a soft harmonic cushion on the first chord of each bar
        pushPad(events, barBeat, JINGLE_CHORDS[cells[0]].pad, 4, isMain ? 0.36 : 0.3);

        if (!isMain) {
          // flowing broken chords for the intro and outro
          cells.forEach((chordKey, cellIndex) => {
            const chord = JINGLE_CHORDS[chordKey];
            const cellBeat = barBeat + cellIndex * 2;
            pushPiano(events, cellBeat, "bass", chord.bass, 0.95, 0.5, 0);
            pushPiano(events, cellBeat + 0.5, "arp", chord.tones[1], 0.65, 0.24, 0.012);
            pushPiano(events, cellBeat + 1, "arp", chord.tones[2], 0.65, 0.28, 0.012);
            pushPiano(events, cellBeat + 1.5, "arp", chord.tones[3], 0.65, 0.26, 0.012);
          });
          pushJingle(events, barBeat + 1.5, 0.17);
          pushJingle(events, barBeat + 3.5, 0.2);
        } else {
          // stride left hand + bouncy right-hand chords, one pair per half-bar
          cells.forEach((chordKey, cellIndex) => {
            const chord = JINGLE_CHORDS[chordKey];
            const cellBeat = barBeat + cellIndex * 2;

            pushPiano(events, cellBeat, "bass", chord.bass, 0.95, 0.58 + lift, 0);

            chord.pulse.forEach((name, noteIndex) => {
              const stagger = noteIndex * 0.007;
              pushPiano(events, cellBeat + 1 + stagger, "arp", name, 0.5, 0.31 + lift * 0.45, 0.006);
              pushPiano(events, cellBeat + 1.5 + stagger, "arp", name, 0.38, 0.21 + lift * 0.35, 0.006);
            });
          });

          // sleigh bells on the off-beats
          [
            [0.5, 0.3],
            [1.5, 0.22],
            [2.5, 0.28],
            [3.5, 0.2],
          ].forEach(([offset, velocity]) => {
            pushJingle(events, barBeat + offset, velocity + lift * 0.9);
          });

          // the tune
          section.melody[localBar].forEach(([offset, name, length]) => {
            const noteNumber = midi(name);
            const duration = length * beat;
            const hold = clamp(duration * 0.82 + 0.32, 0.36, 1.15);
            pushPiano(events, barBeat + offset, "melody", noteNumber, hold, (length >= 1 ? 0.83 : 0.76) + lift, 0.006);
            if (section.bells > 0) {
              pushBell(events, barBeat + offset, noteNumber + 12, section.bells * (length >= 1 ? 1 : 0.8));
            }
          });
        }

        barIndex += 1;
      }
    });

    return { bpm, beatsPerBar: 4, bars: barIndex, totalBeats: barIndex * 4, events };
  }

  /* ------------------------------------------------------------------------
     The track list — one of these is chosen at random on every page open
     ------------------------------------------------------------------------ */

  const TRACKS = [
    {
      id: "snowfall",
      title: "Snowfall on Christmas Eve",
      shortTitle: "Snowfall",
      subtitle: "Original · felt piano",
      source: "Original composition",
      build: buildSnowfall,
    },
    {
      id: "quiet-midnight",
      title: "A Quiet Midnight",
      shortTitle: "Quiet Midnight",
      subtitle: "Original · minor nocturne",
      source: "Original composition",
      build: buildQuietMidnight,
    },
    {
      id: "silent-night",
      title: "Silent Night",
      shortTitle: "Silent Night",
      subtitle: "Traditional · lullaby",
      source: "Franz Xaver Gruber, 1818 — public domain",
      build: buildSilentNight,
    },
    {
      id: "deck-the-halls",
      title: "Deck the Halls",
      shortTitle: "Deck the Halls",
      subtitle: "Traditional · Welsh carol",
      source: "Nos Galan, traditional — public domain",
      build: buildDeckTheHalls,
    },
    {
      id: "jingle-bells",
      title: "Jingle Bells",
      shortTitle: "Jingle Bells",
      subtitle: "Traditional · sleigh ride",
      source: "James Lord Pierpont, 1857 — public domain",
      build: buildJingleBells,
    },
  ];

  const TRACK_STORAGE_KEY = "merry-bright-track";

  function readLastTrack() {
    try {
      const raw = window.sessionStorage.getItem(TRACK_STORAGE_KEY);
      if (raw === null) return -1;
      const stored = Number(raw);
      return Number.isInteger(stored) && stored >= 0 && stored < TRACKS.length ? stored : -1;
    } catch (error) {
      return -1;
    }
  }

  function writeLastTrack(index) {
    try {
      window.sessionStorage.setItem(TRACK_STORAGE_KEY, String(index));
    } catch (error) {
      /* private mode or file:// restrictions — random choice still works */
    }
  }

  function pickRandomIndex(exclude = -1) {
    const pool = TRACKS.map((_, index) => index).filter((index) => index !== exclude);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function trackMeta(index = currentTrackIndex) {
    const track = TRACKS[index];
    return {
      id: track.id,
      title: track.title,
      shortTitle: track.shortTitle,
      subtitle: track.subtitle,
      source: track.source,
      index,
      count: TRACKS.length,
    };
  }

  // random on every page open; avoid playing the same carol twice in a row
  let currentTrackIndex = pickRandomIndex(readLastTrack());
  writeLastTrack(currentTrackIndex);

  /* ------------------------------------------------------------------------
     Audio graph & instruments
     ------------------------------------------------------------------------ */

  let ctx = null;
  let graph = null;
  let pianoWave = null;
  let noiseBuffer = null;
  let activeTrack = null;

  let playing = false;
  let schedulerId = 0;
  let nextEventIndex = 0;
  let loopStart = 0;

  const SFX_CHIMES = [
    ["D6", "F#6", "A6", "D7"],
    ["E6", "A6", "B6", "E7"],
    ["F#6", "A6", "B6", "D7"],
    ["A6", "B6", "D7", "E7"],
    ["D6", "F#6", "B6", "D7"],
  ];

  function makeReverbImpulse(context, seconds, decay) {
    const rate = context.sampleRate;
    const length = Math.max(1, Math.floor(rate * seconds));
    const impulse = context.createBuffer(2, length, rate);
    let seed = 20261225;

    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 4294967296) * 2 - 1;
    };

    for (let channel = 0; channel < 2; channel += 1) {
      const data = impulse.getChannelData(channel);
      let smooth = 0;
      for (let i = 0; i < length; i += 1) {
        const progress = i / length;
        // softly low-passed noise gives a warm, woody hall rather than a bright plate
        smooth = smooth * 0.62 + random() * 0.38;
        let sample = smooth * Math.pow(1 - progress, decay);
        if (i < rate * 0.018) sample *= i / (rate * 0.018);
        data[i] = sample * 1.45;
      }
    }
    return impulse;
  }

  function makeNoiseBuffer(context) {
    const length = Math.floor(context.sampleRate * 0.35);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 424242;
    for (let i = 0; i < length; i += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 4294967296) * 2 - 1;
    }
    return buffer;
  }

  function createPianoWave(context) {
    const harmonics = [0, 1, 0.52, 0.29, 0.16, 0.095, 0.055, 0.032, 0.018, 0.01];
    const real = new Float32Array(harmonics.length);
    const imag = new Float32Array(harmonics);
    return context.createPeriodicWave(real, imag, { disableNormalization: false });
  }

  function buildGraph() {
    const dry = ctx.createGain();
    dry.gain.value = 0.9;

    const wetSend = ctx.createGain();
    wetSend.gain.value = 0.46;

    const convolver = ctx.createConvolver();
    convolver.buffer = makeReverbImpulse(ctx, 3.2, 2.7);

    const wetReturn = ctx.createGain();
    wetReturn.gain.value = 1;

    const musicFade = ctx.createGain();
    musicFade.gain.value = 0;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 24;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.26;

    const master = ctx.createGain();
    master.gain.value = 0.86;

    const sfx = ctx.createGain();
    sfx.gain.value = 0.95;

    dry.connect(musicFade);
    wetSend.connect(convolver);
    convolver.connect(wetReturn);
    wetReturn.connect(musicFade);
    musicFade.connect(compressor);
    compressor.connect(master);
    sfx.connect(master);
    master.connect(ctx.destination);

    graph = { dry, wetSend, convolver, wetReturn, musicFade, compressor, master, sfx };
  }

  function ensureAudio() {
    if (ctx) return true;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    try {
      ctx = new AudioContextClass();
    } catch (error) {
      ctx = null;
      return false;
    }
    buildGraph();
    pianoWave = createPianoWave(ctx);
    noiseBuffer = makeNoiseBuffer(ctx);
    document.addEventListener("visibilitychange", handleVisibility);
    return true;
  }

  function loadTrack(index) {
    const track = TRACKS[index];
    const built = track.build();
    activeTrack = {
      ...built,
      events: built.events.slice().sort((a, b) => a.beat - b.beat),
      beatLength: 60 / built.bpm,
    };
  }

  function playPiano(noteNumber, when, velocity, hold, role) {
    const t = Math.max(when, ctx.currentTime + 0.003);
    const frequency = noteFreq(noteNumber);
    const duration = hold + 1.02;

    const voiceGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.35;
    filter.frequency.value =
      role === "bass"
        ? clamp(frequency * 7.2 * (0.8 + velocity * 0.4), 520, 1250)
        : clamp(frequency * (5.2 + velocity * 5.6), 920, 5400);

    const panner = ctx.createStereoPanner();
    const basePan = clamp((noteNumber - 62) / 46, -0.38, 0.36);
    panner.pan.value = clamp(basePan + (role === "melody" ? 0.06 : 0), -0.52, 0.52);

    const oscA = ctx.createOscillator();
    oscA.setPeriodicWave(pianoWave);
    oscA.frequency.value = frequency;
    oscA.detune.value = -2.4;

    const oscB = ctx.createOscillator();
    oscB.setPeriodicWave(pianoWave);
    oscB.frequency.value = frequency;
    oscB.detune.value = 2.6;

    const oscillatorMix = ctx.createGain();
    oscillatorMix.gain.value = 0.52;
    oscA.connect(oscillatorMix);
    oscB.connect(oscillatorMix);
    oscillatorMix.connect(filter);
    filter.connect(voiceGain);
    voiceGain.connect(panner);
    panner.connect(graph.dry);
    panner.connect(graph.wetSend);

    const roleGain = role === "melody" ? 0.2 : role === "bass" ? 0.185 : 0.112;
    const peak = roleGain * velocity;
    const attack = 0.014;
    const decay = Math.min(0.42, hold * 0.45);

    voiceGain.gain.setValueAtTime(0.0001, t);
    voiceGain.gain.exponentialRampToValueAtTime(peak, t + attack);
    voiceGain.gain.exponentialRampToValueAtTime(peak * 0.48, t + attack + decay);
    voiceGain.gain.exponentialRampToValueAtTime(peak * 0.17, t + attack + hold);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + 0.95);

    oscA.start(t);
    oscB.start(t);
    oscA.stop(t + duration + 0.08);
    oscB.stop(t + duration + 0.08);
  }

  function playPadNote(noteNumber, when, duration, velocity, index) {
    const t = Math.max(when, ctx.currentTime + 0.003);
    const frequency = noteFreq(noteNumber);
    const attack = Math.min(1.15, Math.max(0.35, duration * 0.42));
    const release = 1.55;
    const total = duration + release;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.3;
    filter.frequency.setValueAtTime(460, t);
    filter.frequency.linearRampToValueAtTime(740, t + Math.max(0.2, duration * 0.48));
    filter.frequency.linearRampToValueAtTime(540, t + total);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.058 * velocity, t + attack);
    gain.gain.setValueAtTime(0.058 * velocity, t + Math.max(attack, duration - 0.05));
    gain.gain.linearRampToValueAtTime(0.0001, t + total);

    const panner = ctx.createStereoPanner();
    panner.pan.value = clamp((index - 1.5) * 0.16, -0.4, 0.4);
    gain.connect(panner);
    panner.connect(graph.dry);
    panner.connect(graph.wetSend);

    const triangle = ctx.createOscillator();
    triangle.type = "triangle";
    triangle.frequency.value = frequency;
    triangle.detune.value = -4;

    const saw = ctx.createOscillator();
    saw.type = "sawtooth";
    saw.frequency.value = frequency;
    saw.detune.value = 5;

    const sawGain = ctx.createGain();
    sawGain.gain.value = 0.16;

    triangle.connect(filter);
    saw.connect(sawGain);
    sawGain.connect(filter);
    filter.connect(gain);

    triangle.start(t);
    saw.start(t);
    triangle.stop(t + total + 0.1);
    saw.stop(t + total + 0.1);
  }

  function playBell(noteNumber, when, velocity, decay, isSfx) {
    const t = Math.max(when, ctx.currentTime + 0.003);
    const frequency = noteFreq(noteNumber);
    const totalDecay = decay || clamp(2.1 - Math.max(0, noteNumber - 80) * 0.025, 1.15, 2.1);

    const output = ctx.createGain();
    output.gain.value = 1;

    const panner = ctx.createStereoPanner();
    panner.pan.value = clamp((noteNumber - 86) / 34, -0.42, 0.42);
    output.connect(panner);

    if (isSfx) {
      panner.connect(graph.sfx);
      const send = ctx.createGain();
      send.gain.value = 0.4;
      panner.connect(send);
      send.connect(graph.wetSend);
    } else {
      panner.connect(graph.dry);
      panner.connect(graph.wetSend);
    }

    const partials = [
      { ratio: 1, amp: 1, decay: totalDecay },
      { ratio: 2.0, amp: 0.2, decay: totalDecay * 0.58 },
      { ratio: 3.01, amp: 0.075, decay: totalDecay * 0.38 },
      { ratio: 4.19, amp: 0.045, decay: totalDecay * 0.27 },
      { ratio: 5.43, amp: 0.02, decay: totalDecay * 0.2 },
    ];

    const peak = (isSfx ? 0.08 : 0.068) * velocity;

    partials.forEach((partial) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = frequency * partial.ratio;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * partial.amp, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + partial.decay);

      osc.connect(g);
      g.connect(output);
      osc.start(t);
      osc.stop(t + partial.decay + 0.06);
    });
  }

  // tiny sleigh-bell cluster: three short band-passed noise shakes
  function playJingle(when, velocity) {
    const t = Math.max(when, ctx.currentTime + 0.004);

    for (let i = 0; i < 3; i += 1) {
      const burstAt = t + i * 0.042;
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;

      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 6200 + Math.random() * 2000;
      band.Q.value = 3.1;

      const high = ctx.createBiquadFilter();
      high.type = "highpass";
      high.frequency.value = 4800;

      const g = ctx.createGain();
      const peak = 0.062 * velocity * (i === 0 ? 1 : 0.72);
      g.gain.setValueAtTime(0.0001, burstAt);
      g.gain.exponentialRampToValueAtTime(peak, burstAt + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, burstAt + 0.085);

      source.connect(band);
      band.connect(high);
      high.connect(g);
      g.connect(graph.dry);

      const send = ctx.createGain();
      send.gain.value = 0.22;
      g.connect(send);
      send.connect(graph.wetSend);

      source.start(burstAt, Math.random() * 0.15, 0.12);
    }
  }

  /* ------------------------------------------------------------------------
     Sequencer
     ------------------------------------------------------------------------ */

  function triggerEvent(event, when) {
    switch (event.type) {
      case "piano": {
        const offset = event.humanize ? (Math.random() * 2 - 1) * event.humanize : 0;
        const velocity = clamp(event.vel + (event.humanize ? (Math.random() * 2 - 1) * 0.035 : 0), 0.14, 1);
        playPiano(event.midi, when + offset, velocity, event.hold, event.role);
        break;
      }
      case "pad":
        playPadNote(event.midi, when, event.durBeats * activeTrack.beatLength, event.vel, event.index);
        break;
      case "bell":
        playBell(event.midi, when, event.vel, undefined, false);
        break;
      case "jingle":
        playJingle(when + (Math.random() * 2 - 1) * 0.006, event.vel);
        break;
      default:
        break;
    }
  }

  function scheduleAhead() {
    if (!playing || !ctx || !activeTrack) return;
    const now = ctx.currentTime;
    const horizon = now + 0.38;
    const { events, beatLength, totalBeats } = activeTrack;

    for (let guard = 0; guard < 200; guard += 1) {
      const event = events[nextEventIndex];
      if (!event) {
        nextEventIndex = 0;
        loopStart += totalBeats * beatLength;
        continue;
      }

      const when = loopStart + event.beat * beatLength;
      if (when > horizon) break;

      nextEventIndex += 1;
      if (nextEventIndex >= events.length) {
        nextEventIndex = 0;
        loopStart += totalBeats * beatLength;
      }

      // If the timer was throttled, quietly skip notes that are already in the past.
      if (when < now - 0.07) continue;
      triggerEvent(event, Math.max(when, now + 0.006));
    }
  }

  function startScheduler() {
    window.clearInterval(schedulerId);
    schedulerId = window.setInterval(scheduleAhead, 55);
    scheduleAhead();
  }

  function stopScheduler() {
    window.clearInterval(schedulerId);
    schedulerId = 0;
  }

  async function resumeContext() {
    if (ctx && ctx.state === "suspended" && !document.hidden) {
      await ctx.resume();
    }
  }

  function holdCurrentFade(now) {
    const fade = graph.musicFade.gain;
    if (typeof fade.cancelAndHoldAtTime === "function") {
      fade.cancelAndHoldAtTime(now);
    } else {
      fade.cancelScheduledValues(now);
      fade.setValueAtTime(0, now);
    }
    return fade;
  }

  async function startMusic() {
    if (!ensureAudio()) {
      throw new Error("Web Audio is not available in this browser.");
    }

    if (playing) {
      await resumeContext();
      return;
    }

    playing = true;
    loadTrack(currentTrackIndex);

    const now = ctx.currentTime;
    const fade = holdCurrentFade(now);
    fade.linearRampToValueAtTime(1, now + 1.15);

    loopStart = now + 0.16;
    nextEventIndex = 0;
    startScheduler();

    try {
      await resumeContext();
    } catch (error) {
      playing = false;
      stopScheduler();
      throw error;
    }
  }

  function stopMusic() {
    playing = false;
    stopScheduler();

    if (!ctx || !graph) return;
    const now = ctx.currentTime;
    const fade = holdCurrentFade(now);
    fade.linearRampToValueAtTime(0, now + 0.45);
  }

  // quick, gentle crossfade when switching carols while music is playing
  function restartCurrentTrack() {
    if (!ctx || !graph || !playing) return;
    stopScheduler();
    loadTrack(currentTrackIndex);

    const now = ctx.currentTime;
    const fade = holdCurrentFade(now);
    fade.linearRampToValueAtTime(0.0001, now + 0.26);
    fade.setValueAtTime(0.0001, now + 0.34);
    fade.linearRampToValueAtTime(1, now + 1.25);

    loopStart = now + 0.42;
    nextEventIndex = 0;
    startScheduler();
  }

  function selectTrack(index) {
    const numeric = Number(index);
    if (!Number.isInteger(numeric) || numeric < 0 || numeric >= TRACKS.length) {
      return trackMeta();
    }
    if (numeric === currentTrackIndex) return trackMeta();

    currentTrackIndex = numeric;
    writeLastTrack(currentTrackIndex);
    if (playing) restartCurrentTrack();
    const meta = trackMeta();
    try {
      window.dispatchEvent(new CustomEvent("christmas:trackchange", { detail: meta }));
    } catch (error) {
      /* CustomEvent unavailable — the app still refreshes after its own clicks */
    }
    return meta;
  }

  function nextTrack() {
    return selectTrack(pickRandomIndex(currentTrackIndex));
  }

  function handleVisibility() {
    if (!ctx) return;
    if (document.hidden) {
      if (ctx.state === "running") ctx.suspend().catch(() => {});
    } else if (playing) {
      ctx.resume().catch(() => {});
    }
  }

  /* ------------------------------------------------------------------------
     Little sparkle when a gift is opened
     ------------------------------------------------------------------------ */

  function chime(index) {
    if (!ensureAudio() || !ctx) return;
    if (ctx.state === "suspended" && !document.hidden) {
      ctx.resume().catch(() => {});
    }

    const safeIndex = ((Number(index) || 0) % SFX_CHIMES.length + SFX_CHIMES.length) % SFX_CHIMES.length;
    const notes = SFX_CHIMES[safeIndex];
    const start = ctx.currentTime + 0.025;

    notes.forEach((name, i) => {
      playBell(midi(name), start + i * 0.082, 0.76 - i * 0.055, 2.15 - i * 0.16, true);
    });
  }

  window.ChristmasAudio = {
    start: startMusic,
    stop: stopMusic,
    chime,
    selectTrack,
    nextTrack,
    get isPlaying() {
      return playing;
    },
    get currentTrack() {
      return trackMeta();
    },
    get tracks() {
      return TRACKS.map((_, index) => trackMeta(index));
    },
  };
})();
