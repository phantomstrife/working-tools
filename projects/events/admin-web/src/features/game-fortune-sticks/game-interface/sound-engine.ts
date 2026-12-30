export class FortuneSoundEngine {
   private ctx: AudioContext | null = null;
   public muted = false;

   private getContext(): AudioContext | null {
      if (this.muted || typeof window === 'undefined') {
         return null;
      }

      if (!this.ctx) {
         const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

         if (!AudioCtx) {
            return null;
         }

         this.ctx = new AudioCtx();
      }

      if (this.ctx.state === 'suspended') {
         void this.ctx.resume().catch(() => {
            // Ignore autoplay restriction errors until user gesture
         });
      }

      return this.ctx;
   }

   /**
    * Synthesizes one calm 640ms forward-and-back bamboo cylinder rock:
    * - Soft wooden rustle on forward lean (+60ms)
    * - Gentle hollow bamboo tap on pull-back (+360ms)
    */
   public playShakeCycle(intensity = 1): void {
      const ctx = this.getContext();
      if (!ctx) {
         return;
      }

      const now = ctx.currentTime;

      // Phase A (+60ms): Soft bamboo slip rustle on forward lean
      const slideAt = now + 0.06;
      const slideOsc = ctx.createOscillator();
      const slideFilter = ctx.createBiquadFilter();
      const slideGain = ctx.createGain();

      slideOsc.type = 'triangle';
      slideOsc.frequency.setValueAtTime(240, slideAt);
      slideOsc.frequency.exponentialRampToValueAtTime(185, slideAt + 0.11);

      slideFilter.type = 'bandpass';
      slideFilter.frequency.setValueAtTime(340, slideAt);
      slideFilter.Q.setValueAtTime(3.0, slideAt);

      slideGain.gain.setValueAtTime(0.001, slideAt);
      slideGain.gain.linearRampToValueAtTime(0.038 * intensity, slideAt + 0.025);
      slideGain.gain.exponentialRampToValueAtTime(0.001, slideAt + 0.12);

      slideOsc.connect(slideFilter);
      slideFilter.connect(slideGain);
      slideGain.connect(ctx.destination);

      slideOsc.start(slideAt);
      slideOsc.stop(slideAt + 0.13);

      // Phase B (+360ms): Gentle hollow wooden clatter on pull-back toward viewer
      const pullBase = now + 0.36;
      const hitCount = 2;

      for (let i = 0; i < hitCount; i += 1) {
         const startAt = pullBase + i * 0.045;

         const woodOsc = ctx.createOscillator();
         const woodFilter = ctx.createBiquadFilter();
         const woodGain = ctx.createGain();

         const baseFreq = 370 + ((i * 130) % 210) + Math.random() * 40;
         woodOsc.type = 'triangle';
         woodOsc.frequency.setValueAtTime(baseFreq * 1.15, startAt);
         woodOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.76, startAt + 0.07);

         woodFilter.type = 'bandpass';
         woodFilter.frequency.setValueAtTime(baseFreq * 1.45, startAt);
         woodFilter.Q.setValueAtTime(5.2, startAt);

         const peakGain = Math.min(0.15, (0.095 + (i === 0 ? 0.035 : 0)) * intensity);
         woodGain.gain.setValueAtTime(0.001, startAt);
         woodGain.gain.linearRampToValueAtTime(peakGain, startAt + 0.007);
         woodGain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.078);

         woodOsc.connect(woodFilter);
         woodFilter.connect(woodGain);
         woodGain.connect(ctx.destination);

         woodOsc.start(startAt);
         woodOsc.stop(startAt + 0.085);

         const clickOsc = ctx.createOscillator();
         const clickGain = ctx.createGain();
         clickOsc.type = 'sine';
         clickOsc.frequency.setValueAtTime(1120 + Math.random() * 240, startAt);
         clickOsc.frequency.exponentialRampToValueAtTime(430, startAt + 0.022);

         clickGain.gain.setValueAtTime(peakGain * 0.42, startAt);
         clickGain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.025);

         clickOsc.connect(clickGain);
         clickGain.connect(ctx.destination);

         clickOsc.start(startAt);
         clickOsc.stop(startAt + 0.028);
      }
   }

   /**
    * Synthesizes an upward bamboo-slip launch whoosh + golden bell shimmer when N sticks fly out.
    */
   public playSticksLaunch(stickCount: number): void {
      const ctx = this.getContext();
      if (!ctx) {
         return;
      }

      const now = ctx.currentTime;
      const shimmerSteps = Math.min(6, Math.max(2, stickCount));
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

      for (let i = 0; i < shimmerSteps; i += 1) {
         const t = now + i * 0.042;
         const osc = ctx.createOscillator();
         const gain = ctx.createGain();

         osc.type = 'sine';
         osc.frequency.setValueAtTime(pentatonic[i % pentatonic.length], t);
         osc.frequency.exponentialRampToValueAtTime(pentatonic[i % pentatonic.length] * 1.03, t + 0.18);

         gain.gain.setValueAtTime(0.09, t);
         gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

         osc.connect(gain);
         gain.connect(ctx.destination);

         osc.start(t);
         osc.stop(t + 0.24);
      }
   }

   /**
    * Synthesizes a festive Eastern pentatonic golden chime celebration on ticket reveal.
    */
   public playFestiveWin(): void {
      const ctx = this.getContext();
      if (!ctx) {
         return;
      }

      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 880.0, 1046.5, 1318.51];
      const timings = [0, 0.09, 0.18, 0.28, 0.4, 0.54];

      notes.forEach((freq, idx) => {
         const startAt = now + timings[idx];
         const osc = ctx.createOscillator();
         const overtone = ctx.createOscillator();
         const gain = ctx.createGain();

         osc.type = 'triangle';
         osc.frequency.setValueAtTime(freq, startAt);

         overtone.type = 'sine';
         overtone.frequency.setValueAtTime(freq * 2, startAt);

         const overtoneGain = ctx.createGain();
         overtoneGain.gain.setValueAtTime(0.04, startAt);
         overtoneGain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.45);

         gain.gain.setValueAtTime(0.16, startAt);
         gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.58);

         osc.connect(gain);
         overtone.connect(overtoneGain);
         overtoneGain.connect(gain);
         gain.connect(ctx.destination);

         osc.start(startAt);
         overtone.start(startAt);
         osc.stop(startAt + 0.6);
         overtone.stop(startAt + 0.48);
      });
   }
}
