/**
 * Accordion reed synthesis using Web Audio API.
 * Layered detuned oscillators with a warm filter simulate free-reed tone.
 */
export class AccordionSynth {
  constructor() {
    /** @type {AudioContext|null} */
    this.ctx = null;
    /** @type {GainNode|null} */
    this.masterGain = null;
    /** @type {Map<string, { nodes: AudioNode[], gain: GainNode }>} */
    this.activeNotes = new Map();
    this.volume = 0.7;
  }

  ensureContext() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /** @param {number} value 0–1 */
  setVolume(value) {
    this.volume = value;
    if (this.masterGain) {
      this.masterGain.gain.value = value;
    }
  }

  /**
   * @param {number} frequency
   * @param {string} noteId
   */
  playNote(frequency, noteId) {
    if (this.activeNotes.has(noteId)) return;

    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2800;
    filter.Q.value = 0.7;

    const vibratoGain = ctx.createGain();
    vibratoGain.gain.value = 2.5;

    const vibratoOsc = ctx.createOscillator();
    vibratoOsc.frequency.value = 5.5;
    vibratoOsc.connect(vibratoGain);

    const nodes = [];
    const detunes = [0, 4, -4, 8];
    const types = ["sawtooth", "triangle", "sawtooth", "triangle"];
    const levels = [0.35, 0.2, 0.15, 0.1];

    detunes.forEach((detune, i) => {
      const osc = ctx.createOscillator();
      osc.type = /** @type {OscillatorType} */ (types[i]);
      osc.frequency.value = frequency;
      osc.detune.value = detune;

      const oscGain = ctx.createGain();
      oscGain.gain.value = levels[i];

      vibratoGain.connect(osc.detune);
      osc.connect(oscGain);
      oscGain.connect(gain);
      osc.start(now);
      nodes.push(osc, oscGain);
    });

    vibratoOsc.start(now);
    nodes.push(vibratoOsc, vibratoGain);

    gain.connect(filter);
    filter.connect(this.masterGain);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.12);

    this.activeNotes.set(noteId, { nodes, gain });
  }

  /** @param {string} noteId */
  stopNote(noteId) {
    const note = this.activeNotes.get(noteId);
    if (!note || !this.ctx) return;

    const now = this.ctx.currentTime;
    note.gain.gain.cancelScheduledValues(now);
    note.gain.gain.setValueAtTime(Math.max(note.gain.gain.value, 0.001), now);
    note.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    note.nodes.forEach((node) => {
      if (node instanceof OscillatorNode) {
        try {
          node.stop(now + 0.08);
        } catch {
          /* already stopped */
        }
      }
    });

    this.activeNotes.delete(noteId);
  }

  stopAll() {
    for (const id of [...this.activeNotes.keys()]) {
      this.stopNote(id);
    }
  }
}
