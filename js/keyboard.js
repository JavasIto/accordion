/**
 * Computer keyboard → C-system accordion rows 1–4.
 * Each row advances by minor thirds (diminished 7th pattern).
 * Octave rises every 4 keys along a row.
 */

/** Accordion row 1 (bottom) → row 4 (top), bottom-to-top on the keyboard */
export const KEY_MAP_ROWS = [
  "zxcvbnm,./",
  "sdfghjkl;'\\",
  "ertyuiop[]",
  "4567890-=",
];

/** Display spelling → normalized pitch class */
const DISPLAY_TO_PITCH = {
  C: "C",
  Eb: "D#",
  "F#": "F#",
  A: "A",
  "C#": "C#",
  E: "E",
  G: "G",
  Bb: "A#",
  D: "D",
  F: "F",
  Ab: "G#",
  B: "B",
};

/** @typedef {{ pitchClass: string, displayName: string, octave: number, accordionRow: number }} KeyboardNote */

/** C-system row patterns aligned to Z=C, S=C#, E=D, 4=Eb */
const C_SYSTEM_KEYBOARD_PATTERNS = [
  { cycle: ["C", "Eb", "F#", "A"] },
  { cycle: ["C#", "E", "G", "Bb"] },
  { cycle: ["D", "F", "Ab", "B"] },
  { cycle: ["Eb", "F#", "A", "C"] },
];

const KEYBOARD_BASE_OCTAVE = 4;

/**
 * @param {number} accordionRow 0–3
 * @param {number} column key index within the row
 * @returns {KeyboardNote}
 */
export function getKeyboardNote(accordionRow, column) {
  const pattern = C_SYSTEM_KEYBOARD_PATTERNS[accordionRow];
  const cycleIndex = column % pattern.cycle.length;
  const displayName = pattern.cycle[cycleIndex];
  const pitchClass = DISPLAY_TO_PITCH[displayName];
  const octave = KEYBOARD_BASE_OCTAVE + Math.floor(column / pattern.cycle.length);

  return { pitchClass, displayName, octave, accordionRow };
}

/** @returns {Map<string, KeyboardNote>} */
export function buildKeyboardMap() {
  const map = new Map();
  KEY_MAP_ROWS.forEach((keys, row) => {
    for (let i = 0; i < keys.length; i++) {
      map.set(keys[i], getKeyboardNote(row, i));
    }
  });
  return map;
}

/** @param {string} pitchClass */
export function pitchClassFromDisplay(displayName) {
  return DISPLAY_TO_PITCH[displayName] ?? displayName;
}

export { KEYBOARD_BASE_OCTAVE, C_SYSTEM_KEYBOARD_PATTERNS };
