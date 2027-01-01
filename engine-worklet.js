class UltraPrecisionOscillator extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: "frequency", defaultValue: 432, minValue: 0.01, maxValue: 24000, automationRate: "a-rate" },
      { name: "gain", defaultValue: 0.5, minValue: 0, maxValue: 1, automationRate: "a-rate" },
      { name: "pan", defaultValue: 0, minValue: -1, maxValue: 1, automationRate: "k-rate" },
      { name: "waveform", defaultValue: 0, minValue: 0, maxValue: 3, automationRate: "k-rate" }
    ];
  }

  constructor() {
    super();
    this.phase = 0;
  }

  process(inputs, outputs, parameters) {
    const output = outputs[0];
    if (!output || output.length === 0) return true;

    const leftChannel = output[0];
    const rightChannel = output.length > 1 ? output[1] : null;
    const freqArr = parameters.frequency;
    const gainArr = parameters.gain;
    const pan = parameters.pan[0];
    const wave = Math.round(parameters.waveform[0]);

    const panAngle = (pan + 1) * (Math.PI / 4);
    const gainL = Math.cos(panAngle);
    const gainR = Math.sin(panAngle);

    const twoPi = 2 * Math.PI;

    for (let i = 0; i < leftChannel.length; i++) {
      const f = freqArr.length > 1 ? freqArr[i] : freqArr[0];
      const g = gainArr.length > 1 ? gainArr[i] : gainArr[0];

      let sample = 0;
      if (wave === 0) {
        sample = Math.sin(this.phase);
      } else if (wave === 1) {
        sample = (2 / Math.PI) * Math.asin(Math.sin(this.phase));
      } else if (wave === 2) {
        sample = Math.tanh(8 * Math.sin(this.phase));
      } else {
        const t = this.phase / twoPi;
        sample = 2 * (t - Math.floor(0.5 + t));
      }

      const outSample = sample * g;
      leftChannel[i] = outSample * gainL;
      if (rightChannel) rightChannel[i] = outSample * gainR;

      this.phase += (twoPi * f) / sampleRate;
      if (this.phase >= twoPi) this.phase -= twoPi;
    }

    return true;
  }
}

registerProcessor("ultra-precision-osc", UltraPrecisionOscillator);
