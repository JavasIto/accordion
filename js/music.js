const PITCH_NAMES = [
  "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B",
];

const PITCH_INDEX = Object.fromEntries(PITCH_NAMES.map((n, i) => [n, i]));

/** @param {string} pitchClass @param {number} semitones */
export function transpose(pitchClass, semitones) {
  const index = PITCH_INDEX[pitchClass];
  return PITCH_NAMES[((index + semitones) % 12 + 12) % 12];
}

/** @param {string} pitchClass @param {number} octave */
export function pitchToFrequency(pitchClass, octave) {
  const midi = (octave + 1) * 12 + PITCH_INDEX[pitchClass];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** @param {string} pitchClass */
export function isBlackKey(pitchClass) {
  return pitchClass.includes("#");
}

/** @param {string} displayName @param {number} [octave] */
export function formatNoteLabel(displayName, octave) {
  return octave !== undefined ? `${displayName}${octave}` : displayName;
}

export { PITCH_INDEX, PITCH_NAMES };
