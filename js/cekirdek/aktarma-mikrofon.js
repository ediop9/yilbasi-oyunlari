// Ses iş parçacığı: mikrofonu 60 ms'lik parçalara böler (48 kHz, tek kanal).
const BOY = 2880;
registerProcessor('yo-mikrofon', class extends AudioWorkletProcessor {
  constructor() { super(); this.kare = new Float32Array(BOY); this.n = 0; }
  process([giris]) {
    const g = giris[0];
    if (g) for (let i = 0; i < g.length; i++) {
      this.kare[this.n++] = g[i];
      if (this.n === BOY) { this.port.postMessage(this.kare); this.n = 0; }
    }
    return true;
  }
});
