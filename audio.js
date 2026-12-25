/**
 * ============================================================================
 *  IRON CAGE 3D FPS — Procedural Web Audio Engine (audio.js)
 *  Built by Hamid
 * ============================================================================
 *  Synthesizes authentic weapon SFX for AK47, MP5, Pump-Action Shotgun
 *  (with mechanical pump rack), and Sniper AWM (with thunderous crack + bolt
 *  cycle), plus footsteps, grenade explosions, headshot dink, and UI cues.
 * ============================================================================
 */

(function (global) {
  'use strict';

  class TacticalAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.muted = false;
      this.noiseBuf = null;
    }

    unlock() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = this.muted ? 0 : 0.34;
          this.master.connect(this.ctx.destination);
          this.noiseBuf = this._makeNoise(1.2);
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      } catch (e) {
        // Ignore restricted audio environments
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.34, this.ctx.currentTime, 0.02);
      }
      return this.muted;
    }

    _ready() {
      return !!(this.ctx && !this.muted && this.ctx.state === 'running');
    }

    _makeNoise(duration) {
      const len = Math.floor(this.ctx.sampleRate * duration);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    }

    /** AK-47: Heavy punchy metallic bark */
    playAK47(vol = 1.0) {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(920 + Math.random() * 110, t);
      bp.frequency.exponentialRampToValueAtTime(220, t + 0.14);
      bp.Q.value = 0.85;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.65 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      src.connect(bp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.17);

      const punch = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      punch.type = 'triangle';
      punch.frequency.setValueAtTime(165, t);
      punch.frequency.exponentialRampToValueAtTime(42, t + 0.09);
      pg.gain.setValueAtTime(0.55 * vol, t);
      pg.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      punch.connect(pg).connect(this.master);
      punch.start(t);
      punch.stop(t + 0.11);
    }

    /** MP5: Tight rapid SMG pop */
    playMP5(vol = 1.0) {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450 + Math.random() * 200, t);
      bp.frequency.exponentialRampToValueAtTime(480, t + 0.065);
      bp.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.38 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      src.connect(bp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.08);

      const pop = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(240, t);
      pop.frequency.exponentialRampToValueAtTime(75, t + 0.05);
      pg.gain.setValueAtTime(0.28 * vol, t);
      pg.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      pop.connect(pg).connect(this.master);
      pop.start(t);
      pop.stop(t + 0.06);
    }

    /** Pump-Action Shotgun: Booming blast + mechanical chk-chk rack */
    playShotgun(vol = 1.0) {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, t);
      lp.frequency.exponentialRampToValueAtTime(160, t + 0.34);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.95 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      src.connect(lp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.38);

      const boom = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(125, t);
      boom.frequency.exponentialRampToValueAtTime(28, t + 0.22);
      bg.gain.setValueAtTime(0.8 * vol, t);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      boom.connect(bg).connect(this.master);
      boom.start(t);
      boom.stop(t + 0.25);

      // Mechanical pump rack (chk-chk)
      if (vol > 0.4) {
        this._mechClick(t + 0.34, 480, 0.22);
        this._mechClick(t + 0.46, 620, 0.24);
      }
    }

    /** Sniper AWM: Thunderous supersonic crack + echo tail + bolt action */
    playAWM(vol = 1.0) {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'lowpass';
      bp.frequency.setValueAtTime(3400, t);
      bp.frequency.exponentialRampToValueAtTime(190, t + 0.72);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(1.0 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.78);
      src.connect(bp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.8);

      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(150, t);
      sub.frequency.exponentialRampToValueAtTime(26, t + 0.45);
      sg.gain.setValueAtTime(0.65 * vol, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      sub.connect(sg).connect(this.master);
      sub.start(t);
      sub.stop(t + 0.5);

      // Iconic metallic bolt cycle
      if (vol > 0.4) {
        this._mechClick(t + 0.58, 760, 0.2);
        this._mechClick(t + 0.74, 520, 0.18);
        this._mechClick(t + 0.9, 860, 0.22);
      }
    }

    _mechClick(when, freq, gainVal) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(freq, when);
      o.frequency.exponentialRampToValueAtTime(freq * 0.6, when + 0.045);
      g.gain.setValueAtTime(gainVal, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.055);
      o.connect(g).connect(this.master);
      o.start(when);
      o.stop(when + 0.06);
    }

    playKnife() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1800, t);
      bp.frequency.exponentialRampToValueAtTime(420, t + 0.14);
      bp.Q.value = 1.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      src.connect(bp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.16);
    }

    playExplosion() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(680, t);
      lp.frequency.exponentialRampToValueAtTime(55, t + 0.85);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(1.1, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      src.connect(lp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.92);
    }

    playHitmarker(isHeadshot = false) {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = isHeadshot ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(isHeadshot ? 1950 : 1200, t);
      o.frequency.exponentialRampToValueAtTime(isHeadshot ? 2600 : 750, t + (isHeadshot ? 0.08 : 0.04));
      g.gain.setValueAtTime(isHeadshot ? 0.42 : 0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (isHeadshot ? 0.11 : 0.05));
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 0.12);
    }

    playKill() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      [659.25, 880].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t + i * 0.055);
        g.gain.setValueAtTime(0.26, t + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.18);
        o.connect(g).connect(this.master);
        o.start(t + i * 0.055);
        o.stop(t + i * 0.055 + 0.19);
      });
    }

    playReload() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      this._mechClick(t, 420, 0.2);
      this._mechClick(t + 0.18, 600, 0.18);
    }

    playSwitch() {
      if (!this._ready()) return;
      this._mechClick(this.ctx.currentTime, 700, 0.14);
    }

    playStep() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 320 + Math.random() * 80;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      src.connect(lp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.065);
    }

    playHeal() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      [440, 554.37, 659.25].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t + i * 0.09);
        g.gain.setValueAtTime(0.22, t + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.25);
        o.connect(g).connect(this.master);
        o.start(t + i * 0.09);
        o.stop(t + i * 0.09 + 0.26);
      });
    }

    playHurt() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.14);
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 0.16);
    }
  }

  global.TacticalAudio = TacticalAudio;
})(window);
