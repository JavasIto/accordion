import { generateTrebleLayout } from "./layout.js";
import { AccordionSynth } from "./audio.js";
import { pitchToFrequency, isBlackKey, formatNoteLabel } from "./music.js";
import { buildKeyboardMap } from "./keyboard.js";

const synth = new AccordionSynth();

/** @type {Map<string, import("./keyboard.js").KeyboardNote>} */
let keyToNote = buildKeyboardMap();
/** @type {Map<string, HTMLElement>} */
const buttonElements = new Map();
/** @type {Map<string, { pitchClass: string, displayName: string, octave: number, row: number, column: number }>} */
const buttonData = new Map();
/** @type {Map<string, { displayName: string, octave: number, buttonId: string|null }>} */
const activeNotes = new Map();
/** @type {Set<string>} */
const heldKeys = new Set();

const keyboardEl = document.getElementById("keyboard");
const activeNotesEl = document.getElementById("active-notes");
const statusEl = document.getElementById("status");
const systemSelect = document.getElementById("system-select");
const rowsSelect = document.getElementById("rows-select");
const volumeSlider = document.getElementById("volume");
const showKeysCheckbox = document.getElementById("show-keys");
const showOctavesCheckbox = document.getElementById("show-octaves");

function audioStarted() {
  statusEl.textContent = "Audio ready — play away!";
}

function noteId(pitchClass, octave) {
  return `${pitchClass}-${octave}`;
}

function updateActiveNotesDisplay() {
  if (activeNotes.size === 0) {
    activeNotesEl.textContent = "—";
    return;
  }
  const labels = [...activeNotes.values()]
    .map((n) => formatNoteLabel(n.displayName, n.octave))
    .sort();
  activeNotesEl.textContent = labels.join("  ·  ");
}

/**
 * Find the first matching button on the accordion row for keyboard highlight.
 * @param {import("./keyboard.js").KeyboardNote} note
 */
function findButtonForKeyboardNote(note) {
  let bestId = null;
  let bestColumn = Infinity;

  for (const [id, data] of buttonData) {
    if (data.row !== note.accordionRow) continue;
    if (data.pitchClass !== note.pitchClass) continue;
    if (data.column < bestColumn) {
      bestColumn = data.column;
      bestId = id;
    }
  }

  return bestId;
}

/**
 * @param {{ pitchClass: string, displayName: string, octave: number }} note
 * @param {string|null} [buttonId]
 */
function pressNote(note, buttonId = null) {
  const id = noteId(note.pitchClass, note.octave);
  if (activeNotes.has(id)) return;

  synth.ensureContext();
  audioStarted();
  synth.playNote(pitchToFrequency(note.pitchClass, note.octave), id);

  activeNotes.set(id, {
    displayName: note.displayName,
    octave: note.octave,
    buttonId: buttonId ?? null,
  });

  if (buttonId) {
    buttonElements.get(buttonId)?.classList.add("active");
  }
  updateActiveNotesDisplay();
}

/** @param {string} id note id (pitchClass-octave) */
function releaseNote(id) {
  const entry = activeNotes.get(id);
  if (!entry) return;

  synth.stopNote(id);
  activeNotes.delete(id);

  if (entry.buttonId) {
    buttonElements.get(entry.buttonId)?.classList.remove("active");
  }
  updateActiveNotesDisplay();
}

function pressButton(buttonId) {
  const data = buttonData.get(buttonId);
  if (!data) return;
  pressNote(data, buttonId);
}

function releaseButton(buttonId) {
  const data = buttonData.get(buttonId);
  if (!data) return;
  releaseNote(noteId(data.pitchClass, data.octave));
}

/** @returns {Map<string, string>} button id → key hint */
function buildButtonKeyHints() {
  const hints = new Map();

  for (const [key, note] of keyToNote) {
    const buttonId = findButtonForKeyboardNote(note);
    if (buttonId && !hints.has(buttonId)) {
      hints.set(buttonId, key);
    }
  }

  return hints;
}

function rebuildKeyMap() {
  keyToNote = buildKeyboardMap();
}

function renderKeyboard() {
  const system = /** @type {"c-system"|"b-system"} */ (systemSelect.value);
  const rows = /** @type {3|4|5} */ (Number(rowsSelect.value));
  const showKeys = showKeysCheckbox.checked;
  const showOctaves = showOctavesCheckbox.checked;

  keyboardEl.innerHTML = "";
  buttonElements.clear();
  buttonData.clear();
  activeNotes.clear();
  synth.stopAll();
  rebuildKeyMap();

  const buttons = generateTrebleLayout(system, rows);
  const keyHints = system === "c-system" ? buildButtonKeyHints() : new Map();

  for (const btn of buttons) {
    buttonData.set(btn.id, {
      pitchClass: btn.pitchClass,
      displayName: btn.displayName,
      octave: btn.octave,
      row: btn.row,
      column: btn.column,
    });

    const el = document.createElement("button");
    el.type = "button";
    el.className = `accordion-btn ${isBlackKey(btn.pitchClass) ? "black" : "white"}`;
    el.style.left = `${btn.x}px`;
    el.style.top = `${btn.y}px`;
    el.dataset.id = btn.id;
    el.setAttribute("aria-label", formatNoteLabel(btn.displayName, btn.octave));

    if (btn.displayName === "C" || btn.pitchClass === "C") {
      el.classList.add("c-mark");
    }
    if (btn.displayName === "F" || btn.pitchClass === "F") {
      el.classList.add("f-mark");
    }

    const noteSpan = document.createElement("span");
    noteSpan.className = "btn-note";
    noteSpan.textContent = btn.displayName;
    el.appendChild(noteSpan);

    if (showOctaves) {
      const octSpan = document.createElement("span");
      octSpan.className = "btn-octave";
      octSpan.textContent = String(btn.octave);
      el.appendChild(octSpan);
    }

    if (showKeys) {
      const keyHint = keyHints.get(btn.id);
      if (keyHint) {
        const keySpan = document.createElement("span");
        keySpan.className = "btn-key";
        keySpan.textContent = keyHint;
        el.appendChild(keySpan);
      }
    }

    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      pressButton(btn.id);
    });
    el.addEventListener("pointerup", () => releaseButton(btn.id));
    el.addEventListener("pointerleave", () => releaseButton(btn.id));
    el.addEventListener("pointercancel", () => releaseButton(btn.id));

    keyboardEl.appendChild(el);
    buttonElements.set(btn.id, el);
  }

  const maxX = Math.max(...buttons.map((b) => b.x)) + 50;
  const maxY = Math.max(...buttons.map((b) => b.y)) + 50;
  keyboardEl.style.width = `${maxX}px`;
  keyboardEl.style.height = `${maxY}px`;

  updateActiveNotesDisplay();
}

function normalizeKey(key) {
  if (key === "Minus") return "-";
  if (key === "Equal") return "=";
  if (key === "Comma") return ",";
  if (key === "Period") return ".";
  if (key === "Slash") return "/";
  if (key === "Semicolon") return ";";
  if (key === "Quote") return "'";
  if (key === "Backslash") return "\\";
  if (key === "BracketLeft") return "[";
  if (key === "BracketRight") return "]";
  if (key.length === 1) return key.toLowerCase();
  return key;
}

function handleKeyDown(e) {
  if (e.repeat) return;
  if (systemSelect.value !== "c-system") return;

  const key = normalizeKey(e.key);
  const note = keyToNote.get(key);
  if (!note) return;

  e.preventDefault();
  if (heldKeys.has(key)) return;

  heldKeys.add(key);
  const buttonId = findButtonForKeyboardNote(note);
  pressNote(note, buttonId);
}

function handleKeyUp(e) {
  if (systemSelect.value !== "c-system") return;

  const key = normalizeKey(e.key);
  const note = keyToNote.get(key);
  if (!note) return;

  e.preventDefault();
  heldKeys.delete(key);
  releaseNote(noteId(note.pitchClass, note.octave));
}

function handleBlur() {
  for (const key of heldKeys) {
    const note = keyToNote.get(key);
    if (note) {
      releaseNote(noteId(note.pitchClass, note.octave));
    }
  }
  heldKeys.clear();
}

systemSelect.addEventListener("change", renderKeyboard);
rowsSelect.addEventListener("change", renderKeyboard);
showKeysCheckbox.addEventListener("change", renderKeyboard);
showOctavesCheckbox.addEventListener("change", renderKeyboard);

volumeSlider.addEventListener("input", () => {
  synth.setVolume(Number(volumeSlider.value) / 100);
});

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", handleBlur);

document.body.addEventListener(
  "click",
  () => {
    synth.ensureContext();
    audioStarted();
  },
  { once: true },
);

renderKeyboard();
