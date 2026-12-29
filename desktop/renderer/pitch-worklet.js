// Lightweight dual-tap Hann-windowed delay-line pitch shifter (100% offline, zero deps)
class AnonPitchShifterProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      {
        name: "semitones",
        defaultValue: 0,
        minValue: -12,
        maxValue: 12,
        automationRate: "k-rate",
      },
    ];
  }

  constructor() {
    super();
    this.bufSize = 8192;
    this.bufMask = this.bufSize - 1;
    this.windowSamples = 2048; // ~42ms at 48kHz — clean vocal grain
    this.channels = [];
    this.writeIndex = 0;
    this.phase = 0;
  }

  ensureChannels(count) {
    while (this.channels.length < count) {
      this.channels.push(new Float32Array(this.bufSize));
    }
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];
    if (!input || !output || input.length === 0) return true;

    const semitones = parameters.semitones[0] || 0;
    const chCount = Math.min(input.length, output.length);
    this.ensureChannels(chCount);

    // Exact bit-clean passthrough when pitch is 0
    if (Math.abs(semitones) < 0.01) {
      for (let c = 0; c < chCount; c += 1) {
        const inp = input[c];
        const out = output[c];
        const buf = this.channels[c];
        let wi = this.writeIndex;
        for (let i = 0; i < out.length; i += 1) {
          const s = inp[i];
          buf[wi] = s;
          out[i] = s;
          wi = (wi + 1) & this.bufMask;
        }
      }
      this.writeIndex = (this.writeIndex + output[0].length) & this.bufMask;
      return true;
    }

    const ratio = Math.pow(2, semitones / 12);
    const phaseStep = (1 - ratio) / this.windowSamples;
    const frameCount = output[0].length;
    const win = this.windowSamples;
    const mask = this.bufMask;

    for (let i = 0; i < frameCount; i += 1) {
      const wi = (this.writeIndex + i) & mask;
      let p1 = this.phase;
      p1 -= Math.floor(p1);
      if (p1 < 0) p1 += 1;
      const p2 = p1 >= 0.5 ? p1 - 0.5 : p1 + 0.5;

      const d1 = p1 * win + 64;
      const d2 = p2 * win + 64;
      const w1 = 0.5 - 0.5 * Math.cos(2 * Math.PI * p1);
      const w2 = 0.5 - 0.5 * Math.cos(2 * Math.PI * p2);

      const pos1 = wi - d1;
      const idx1a = Math.floor(pos1) & mask;
      const idx1b = (idx1a + 1) & mask;
      const frac1 = pos1 - Math.floor(pos1);

      const pos2 = wi - d2;
      const idx2a = Math.floor(pos2) & mask;
      const idx2b = (idx2a + 1) & mask;
      const frac2 = pos2 - Math.floor(pos2);

      for (let c = 0; c < chCount; c += 1) {
        const buf = this.channels[c];
        buf[wi] = input[c][i];
        const s1 = buf[idx1a] + (buf[idx1b] - buf[idx1a]) * frac1;
        const s2 = buf[idx2a] + (buf[idx2b] - buf[idx2a]) * frac2;
        output[c][i] = s1 * w1 + s2 * w2;
      }

      this.phase += phaseStep;
    }

    this.writeIndex = (this.writeIndex + frameCount) & mask;
    this.phase -= Math.floor(this.phase);
    return true;
  }
}

registerProcessor("anon-pitch-shifter", AnonPitchShifterProcessor);
