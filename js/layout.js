import { PITCH_INDEX, transpose } from "./music.js";

/**
 * Treble-side layout generation (C-system / B-system).
 * Based on standard chromatic button accordion row definitions.
 */

/** @typedef {{ id: string, row: number, column: number, pitchClass: string, displayName: string, octave: number, x: number, y: number }} AccordionButton */

const TREBLE_SYSTEM_DEFINITIONS = {
  "c-system": {
    rows: [
      { start: "F#", step: 3, displayCycle: ["F#", "A", "C", "Eb"], startOctave: 3 },
      { start: "E", step: 3, displayCycle: ["E", "G", "Bb", "C#"], startOctave: 3 },
      { start: "F", step: 3, displayCycle: ["F", "Ab", "B", "D"], startOctave: 3 },
      { start: "D#", step: 3, displayCycle: ["Eb", "F#", "A", "C"], startOctave: 3 },
      { start: "E", step: 3, displayCycle: ["E", "G", "Bb", "C#"], startOctave: 3 },
    ],
  },
  "b-system": {
    rows: [
      { start: "B", step: 3, displayCycle: ["B", "D", "F", "Ab"], startOctave: 3 },
      { start: "A#", step: 3, displayCycle: ["Bb", "C#", "E", "G"], startOctave: 3 },
      { start: "C", step: 3, displayCycle: ["C", "Eb", "Gb", "A"], startOctave: 4 },
      { start: "B", step: 3, displayCycle: ["B", "D", "F", "Ab"], startOctave: 3 },
      { start: "C#", step: 3, displayCycle: ["C#", "E", "G", "Bb"], startOctave: 4 },
    ],
  },
};

const ROW_GROUP_OFFSETS = [0, -1, -1, -2, -2];
const BASE_COLUMNS = 18;

function getExtraColumnsForRow(row) {
  return row === 1 || row === 3 ? 1 : 0;
}

function getOctaveNumber(rowDefinition, semitoneOffset) {
  const startIndex = PITCH_INDEX[rowDefinition.start];
  const absoluteSemitone = rowDefinition.startOctave * 12 + startIndex + semitoneOffset;
  return Math.floor(absoluteSemitone / 12);
}

function getDisplayNameForColumn(rowDefinition, column) {
  return rowDefinition.displayCycle[column % rowDefinition.displayCycle.length];
}

/**
 * @param {"c-system"|"b-system"} system
 * @param {3|4|5} rowCount
 * @param {{ buttonSize?: number, spacing?: number, angle?: number }} [opts]
 * @returns {AccordionButton[]}
 */
export function generateTrebleLayout(system, rowCount, opts = {}) {
  const buttonSize = opts.buttonSize ?? 38;
  const spacing = opts.spacing ?? 1.05;
  const angle = opts.angle ?? 18;

  const xGap = buttonSize * spacing;
  const yGap = buttonSize * spacing * 0.88;
  const diagonalDx = yGap * Math.tan((angle * Math.PI) / 180);
  const systemDefinition = TREBLE_SYSTEM_DEFINITIONS[system];

  return Array.from({ length: rowCount }).flatMap((_, row) => {
    const rowDefinition = systemDefinition.rows[row];
    const columns = BASE_COLUMNS + getExtraColumnsForRow(row);
    const groupOffsetPx = ROW_GROUP_OFFSETS[row] * xGap;
    const diagonalOffsetPx = row * diagonalDx;
    const visualRow = rowCount - 1 - row;

    return Array.from({ length: columns }).map((_, column) => {
      const semitoneOffset = column * rowDefinition.step;
      const pitchClass = transpose(rowDefinition.start, semitoneOffset);
      const octave = getOctaveNumber(rowDefinition, semitoneOffset);
      const displayName = getDisplayNameForColumn(rowDefinition, column);

      return {
        id: `treble-${row}-${column}`,
        row,
        column,
        pitchClass,
        displayName,
        octave,
        x: 20 + column * xGap + groupOffsetPx + diagonalOffsetPx,
        y: 10 + visualRow * yGap,
      };
    });
  });
}
