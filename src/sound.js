// 一笔群岛 • 白帆. All music and effects are synthesized locally.
(() => {
  'use strict';
  const TAU = 2 * Math.PI, eighth = 60 / (106 * 3), bar = eighth * 6, intro = .64;
  const limit = n => Math.min(1, Math.max(0, Number(n) || 0));
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function random(seed) {
    return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  }

  // D major. Each voicing contains a bass note followed by four inner parts.
  const voices = {
    D: [38,57,62,64,66], C: [37,57,61,64,69],
    B: [35,54,59,62,69], F: [42,57,61,64,66],
    G: [43,55,59,62,69], I: [42,57,62,66,69],
    E: [40,55,59,62,64], A: [45,57,61,64,71],
    S: [45,55,57,62,64], M: [47,57,61,62,66],
    J: [43,55,59,62,66], T: [38,54,57,62,64]
  };
  // Phrases in six eighths. [onset, MIDI pitch, length] with breath rests implicit.
  const sections = [
    ['DCBFGIES', [
      [[0,74,2.75],[3,69,1.6],[5,71,1]],
      [[0,73,2],[2,71,.88],[3,69,2.2]],
      [[.5,66,1.3],[2,69,.88],[3,71,2],[5,74,1]],
      [[0,76,3],[3,73,1.75]],
      [[0,74,2],[2,71,1],[3,69,2],[5,67,1]],
      [[0,66,2.7],[3,64,1],[4,66,1],[5,69,1]],
      [[0,71,3.6],[4,69,1],[5,67,1]],
      [[0,69,3.35],[4,69,.9],[5,74,1]]
    ]],
    ['GAFBGSDA', [
      [[0,78,2.75],[3,76,2],[5,74,1]],
      [[0,76,2.75],[3,73,2],[5,69,1]],
      [[0,73,2],[2,74,1],[3,76,1.75],[5,78,1]],
      [[0,74,4.3],[5,71,1]],
      [[0,67,1.9],[2,69,1],[3,71,2.4]],
      [[0,74,2],[2,71,1],[3,69,1.7],[5,64,1]],
      [[0,66,2.75],[3,62,2.75]],
      [[3,64,.85],[4,66,.85],[5,69,1]]
    ]],
    ['DCBFGIES', [
      [[0,74,1.8],[2,76,1],[3,78,2],[5,76,1]],
      [[0,76,1.8],[2,73,1],[3,69,1.7],[5,66,1]],
      [[0,66,1.85],[2,69,1],[3,71,2],[5,74,1]],
      [[0,73,3.85],[4,71,1],[5,69,1]],
      [[0,71,2],[2,74,1],[3,79,2.7]],
      [[0,78,1.9],[2,76,1],[3,74,2],[5,69,1]],
      [[0,71,2.75],[3,76,2],[5,74,1]],
      [[0,73,3.6],[4,69,1],[5,71,1]]
    ]],
    ['MFJTEFGA', [
      [[0,62,3.65],[4,61,1],[5,62,1]],
      [[0,64,2.7],[3,69,2.6]],
      [[0,67,2.7],[3,66,2],[5,64,1]],
      [[0,62,4.2]],
      [[0,64,2.7],[3,71,2.7]],
      [[0,69,3.5],[4,66,1],[5,64,1]],
      [[0,67,1.8],[2,69,1],[3,71,2],[5,74,1]],
      [[0,73,2.7],[3,74,1],[4,76,1],[5,81,1]]
    ]],
    ['GAFBGSDT', [
      [[0,79,2.75],[3,78,2],[5,74,1]],
      [[0,76,3.75],[4,73,1],[5,69,1]],
      [[0,73,2],[2,74,1],[3,76,2],[5,78,1]],
      [[0,74,4.65],[5,71,1]],
      [[0,67,1.9],[2,69,1],[3,71,2.4]],
      [[0,74,2],[2,76,1],[3,73,1.7],[5,69,1]],
      [[0,74,4.75]],
      [[3,66,.9],[4,69,.9],[5,73,.9]]
    ]]
  ];

  // Modal synthesis. Ratios and decay times vary between felt, nylon,
  // pizzicato bass and the glass bells. Cache a sparse bank at concert pitch.
  const modes = {
    felt: [[1,1,1],[1.0018,.38,.76],[2.001,.39,.69],[3.004,.19,.48],
           [4.01,.11,.23],[5.02,.12,.16],[6.04,.06,.12],[7.06,.04,.08]],
    string: [[1,.93,.53],[2.001,.52,.32],[3.002,.24,.24],[4.006,.08,.13],
             [5.009,.18,.095],[6,.081,.05],[7,.052,.042]],
    bass: [[1,1.24,.54],[2,.55,.34],[3,.27,.17],[4,.09,.12],[6,.065,.08]],
    bell: [[1,1,.59],[2.004,.22,.34],[3.98,.132,.23],[5.43,.035,.051]]
  };
  function noteBuffer(c, type, root) {
    const sr = 24000, f = hz(root);
    const b = c.createBuffer(1, sr * (type === 'felt' ? 4 : 2.5), sr);
    const out = b.getChannelData(0), rng = random(794);
    for (const [ratio, amplitude, decay] of modes[type]) {
      const w = TAU * f * ratio / sr;
      if (w > 2.58) continue;
      const d = Math.exp(-1 / (decay * sr));
      const p = d * 2 * Math.cos(w), q = -d * d;
      let old = 0, curr = amplitude * Math.sin(w) * .47;
      const last = Math.min(out.length, Math.ceil(decay * sr * 9));
      for (let i = 0; i < last; ++i) {
        out[i] += curr;
        const v = curr * p + old * q;
        old = curr;
        curr = v;
      }
    }
    const rise = type === 'felt' ? 159 : type === 'bass' ? 260 : 46;
    const impulse = type === 'string' ? .033 : .009;
    for (let i = 0; i < 880; ++i) {
      out[i] = (out[i] + (rng() - .5) * impulse * (1 - i / 880) ** 3) * Math.min(1, i / rise);
    }
    return b;
  }

  function gain(c, to, value = 1) {
    const g = c.createGain();
    g.gain.value = value;
    if (to) g.connect(to);
    return g;
  }

  class SoundStage {
    constructor(c, muted) {
      this.c = c;
      this.master = gain(c, c.destination, muted ? 0 : .91);
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -15;
      comp.knee.value = 13;
      comp.ratio.value = 3;
      comp.attack.value = .005;
      comp.release.value = .21;
      comp.connect(this.master);
      this.bus = gain(c, comp, 1);
      this.sfx = gain(c, comp, .89);
      this.buffers = {};
      this.rnd = random(32816);
      this.noise = c.createBuffer(1, 96000, 24000);
      const signal = this.noise.getChannelData(0);
      for (let i = 0; i < signal.length; ++i) signal[i] = this.rnd() * 2 - 1;
      // Short diffuse stereo reflections, plus a quiet dotted-beat echo.
      const room = c.createConvolver();
      const decay = c.createBuffer(2, Math.ceil(c.sampleRate * 1.92), c.sampleRate);
      const rng = random(991);
      for (let k = 0; k < 2; ++k) {
        const ir = decay.getChannelData(k);
        let r = 0;
        for (let i = Math.round(.026 * c.sampleRate); i < ir.length; ++i) {
          r = .65 * r + .35 * (rng() * 2 - 1);
          ir[i] = r * (1 - i / ir.length) ** 4;
        }
      }
      room.buffer = decay;
      this.bus.connect(room);
      room.connect(gain(c, comp, .31));
      const echo = c.createDelay();
      echo.delayTime.value = eighth * 1.5;
      const low = c.createBiquadFilter();
      low.frequency.value = 2600;
      this.bus.connect(low).connect(echo).connect(this.pan(.39, gain(c, comp, .097)));
      echo.connect(gain(c, low, .19));
      const wave = a => c.createPeriodicWave(new Float32Array(a.length), Float32Array.from(a));
      this.reed = wave([0, 1, .23, .145, .033, .024]);
      this.silk = wave([0, 1, .31, .16, .098, .055, .036, .034, .017]);
      this.prop = wave([0, .9, .92, .26, .13, .052, .043]);
      this.lastBrush = -1;
      this.lastEngine = -1;
      this.brushStep = 0;
      this.flight = null;
    }
    pan(value, to) {
      const p = this.c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, value));
      p.connect(to);
      return p;
    }
    note(dest, type, midi, t, max, length, side = 0) {
      const c = this.c;
      const root = 3 + 6 * Math.round((midi - 3) / 6), id = type + root;
      const s = c.createBufferSource();
      s.buffer = this.buffers[id] || (this.buffers[id] = noteBuffer(c, type, root));
      s.playbackRate.value = Math.pow(2, (midi - root) / 12);
      const level = gain(c, this.pan(side, dest), max);
      const off = Math.max(.045, length), end = off + Math.min(.29, off * .6);
      level.gain.setValueAtTime(max, t + off);
      level.gain.exponentialRampToValueAtTime(.00001, t + end);
      s.connect(level);
      s.start(t);
      s.stop(t + end + .001);
    }
    // Articulated flute notes, or two detuned swells under a chord.
    air(dest, midi, t, duration, amp, side, pad) {
      const c = this.c;
      const env = gain(c, this.pan(side, dest), 0);
      const osc = c.createOscillator();
      osc.setPeriodicWave(pad ? this.silk : this.reed);
      osc.frequency.value = hz(midi);
      const rise = pad ? .41 : Math.min(.094, duration * .3);
      const tail = pad ? .48 : .11;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(amp, t + rise);
      env.gain.linearRampToValueAtTime(amp * .78, t + duration);
      env.gain.linearRampToValueAtTime(0, t + duration + tail);
      if (!pad) {
        osc.detune.setValueAtTime(-17, t);
        osc.detune.linearRampToValueAtTime(2, t + .065);
        for (let p = .13; p < duration; p += .102)
          osc.detune.linearRampToValueAtTime(Math.min(8, p * 15) * Math.sin(32 * p), t + p);
      }
      osc.connect(env);
      osc.start(t);
      osc.stop(t + duration + tail + .001);
    }
    wash(dest, t, len, attack, amp, lo, hi, side) {
      const c = this.c;
      const s = c.createBufferSource();
      s.buffer = this.noise;
      const filt = c.createBiquadFilter();
      filt.type = 'bandpass';
      filt.Q.value = .67;
      filt.frequency.setValueAtTime(lo, t);
      filt.frequency.exponentialRampToValueAtTime(hi, t + len);
      const env = gain(c, this.pan(side, dest), 0);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(amp, t + attack);
      env.gain.exponentialRampToValueAtTime(.00001, t + len);
      s.connect(filt).connect(env);
      s.start(t, this.rnd() * Math.max(.5, 4 - len));
      s.stop(t + len + .003);
    }
    swoop(dest, t, len, amp, f0, f1, side) {
      const c = this.c;
      const osc = c.createOscillator();
      const env = gain(c, this.pan(side, dest), 0);
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f1, t + len * .7);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(amp, t + Math.min(.11, len * .092));
      env.gain.exponentialRampToValueAtTime(.00001, t + len);
      osc.connect(env);
      osc.start(t);
      osc.stop(t + len);
    }
    draw(t, x, y) {
      if (this.flight || t - this.lastBrush < .111) return;
      const fresh = t - this.lastBrush > .32;
      this.lastBrush = t;
      const side = (x - .5) * 1.34;
      const scale = [57,62,64,66,69,71,74,76,78,81];
      const seq = [0,2,1,3,0,1,3,2];
      if (fresh) this.brushStep = 0;
      const m = scale[Math.round((1-y) * 6) + seq[this.brushStep++ % 8]];
      this.note(this.bus, 'bell', m, t, fresh ? .118 : .078, .55, side);
      this.wash(this.sfx, t, .26, .041, .024, 1200, 420, side);
      if (fresh) {
        this.note(this.bus, 'felt', m - 12, t + .013, .084, .75, side * .44);
        this.swoop(this.bus, t, .148, .043, hz(m) * .42, hz(m) * 2.15, side);
      }
    }
    chime(t, index) {
      const m = [74,76,78,81,83,81,78,76][Math.abs(index|0) % 8];
      const side = this.rnd() * .59 - .295;
      this.wash(this.sfx, t, .53, .041, .073, 890, 2700, -side);
      this.note(this.bus, 'bell', m, t, .161, .75, side);
      this.note(this.bus, 'bell', m + 7, t + .071, .094, .57, 0);
      this.note(this.bus, 'bell', m + 12, t + .124, .052, .63, -side);
      this.note(this.bus, 'string', m - 12, t, .097, .49, .03);
    }
    measure(n, t) {
      const f = this.flight;
      const i = n % 8, part = Math.floor(n / 8) % sections.length;
      const [chords, melody] = sections[part], v = voices[chords[i]];
      const big = part === 1 || part === 4;
      const quiet = part === 3 || (!part && i < 3);
      const human = () => .008 * this.rnd();
      const odd = (n + Math.floor(n / 40)) % 2;
      // Plucked bass, gently brushed rhythmic guitar and broken chords.
      this.note(f.music, 'bass', v[0], t, .28, .51, -.04);
      if (!quiet || i % 2) {
        const note = [v[1],v[2]].find(x => x - v[0] === 19);
        this.note(f.music, 'bass', note ? note - 12 : v[0] + 12, t + eighth * 3, .14, .33, .02);
      }
      const arp = odd ? [1,3,4,2,3,4] : [2,1,3,4,3,1];
      arp.forEach((pos, j) => {
        const gain = [1,.73,.68,.94,.69,.62][j] * (quiet ? .116 : .099);
        this.note(f.music, 'string', v[pos], t + j * eighth + human(), gain, .36, -.37);
      });
      if (!quiet) {
        for (const slot of (big ? [2,3,5] : [2,5])) {
          for (let k = 0; k < 3; ++k)
            this.note(f.music, 'string', v[slot === 3 ? k+1 : 4-k],
              t + slot * eighth + .013 * k + human(), slot === 3 ? .055 : .044, .115, .48);
        }
      }
      // Alternating string voicings, simmering under the lead.
      for (let k = 1; k <= 4; ++k) {
        const sign = k % 2 ? 1 : -1;
        this.air(f.music, v[k] + .04 * sign, t + human(), bar * .92,
          big ? .029 : quiet ? .016 : .022, sign * .51, true);
        if (big && k < 4)
          this.air(f.music, v[k] - .072 * sign, t + .027, bar * .88, .015, -sign * .64, true);
      }
      for (const [beat,m,len] of melody[i]) {
        const start = t + beat * eighth + human();
        const emphasis = beat === 0 || beat === 3 ? 1 : .84;
        this.note(f.music, 'felt', m, start, (part === 3 ? .19 : .163) * emphasis, len * eighth + .12, .117);
        if (part !== 3 || i >= 4)
          this.air(f.music, m, start + .012, len * eighth * .86, (big ? .068 : .05) * emphasis, -.12, false);
        if (big && len >= 2)
          this.note(f.music, 'felt', m - 12, start + .008, .083, len * eighth, .19);
      }
      if (i === 0 || i === 4) {
        this.wash(f.music, t, 1.07, .033, .029, 3800, 1140, .62);
        this.note(f.music, 'bell', v[3] + 12, t, .059, .97, .47);
      }
      if (!quiet) {
        this.swoop(f.music, t, .34, .163, 103, 45, 0);
        this.swoop(f.music, t + 3 * eighth, .185, .093, 225, 153, .17);
        this.wash(f.music, t + 3 * eighth, .194, .006, .074, 1870, 700, .19);
        for (let k = 0; k < 6; ++k) {
          this.wash(f.music, t + k * eighth + human(), k % 3 ? .14 : .22, .014,
            (k % 3 ? .021 : .034) * (big ? 1 : .78), 5025, 3190, -.47);
        }
      }
    }
    begin(t, live) {
      if (this.flight) return;
      const c = this.c;
      const f = this.flight = { music: gain(c,this.bus), air: gain(c,this.sfx,0), sources: [], wind: [], start: t };
      this.lastEngine = -1;
      this.wash(f.music, t, 1.92, .51, .179, 394, 3580, -.38);
      this.wash(f.music, t + .22, 1.78, .48, .109, 403, 1240, .45);
      this.swoop(f.music, t, .81, .073, 76, 298, 0);
      [45,50,57,62,66,69,74,76,81,86].forEach((m,i) => {
        this.note(f.music, i < 5 ? 'string' : 'bell', m, t + i * .069,
          .118 - i * .0065, 1.03, i * .132 - .60);
      });
      f.air.gain.setValueAtTime(0,t);
      f.air.gain.linearRampToValueAtTime(1,t + 1.65);
      for (const side of [-1,1]) {
        const source = c.createBufferSource(), pass = c.createBiquadFilter();
        source.buffer = this.noise;
        source.loop = true;
        source.playbackRate.value = .9 + side * .072;
        pass.type = 'lowpass';
        pass.frequency.value = 710;
        pass.Q.value = .12;
        const level = gain(c, this.pan(.67 * side, f.air), .053);
        source.connect(pass).connect(level);
        source.start(t, side > 0 ? 1 : 2.37);
        f.wind.push({ pass,level,side });
        f.sources.push(source);
      }
      f.motor = c.createOscillator();
      f.motor.setPeriodicWave(this.prop);
      f.motor.frequency.value = 43;
      f.motorGain = gain(c, f.air,.029);
      f.motor.connect(f.motorGain);
      const wobble = c.createOscillator();
      wobble.frequency.value = 14.4;
      wobble.connect(gain(c, f.motorGain.gain,.005));
      wobble.start(t);
      f.motor.start(t);
      f.sources.push(f.motor, wobble);
      if (live) {
        let n = 0;
        const tick = () => {
          const now = c.currentTime;
          if (this.flight !== f) return;
          while (t + intro + n * bar < now + .74) {
            const at = t + intro + n++ * bar;
            if (at >= now - .05) this.measure(n - 1,at);
          }
        };
        tick();
        f.timer = setInterval(tick,145);
      }
    }
    engine(t, speed, bank, alt) {
      const f = this.flight;
      if (!f || t - this.lastEngine < .058) return;
      this.lastEngine = t;
      const turn = Math.abs(bank);
      const ramp = (param, value) => param.setTargetAtTime(value, t, .18);
      for (const {pass,level,side} of f.wind) {
        ramp(pass.frequency, 440 + speed * 770 + turn * 330 + alt * 230);
        ramp(level.gain, (.05 + speed * .053 + turn * .026) * (1 + bank * side * .15));
      }
      ramp(f.motor.frequency, 40 + speed * 22 + turn * 1.5 + .46 * Math.sin((t-f.start)*2));
      ramp(f.motorGain.gain, .016 + speed * .024 - alt * .004);
    }
    end(t) {
      const f = this.flight;
      if (!f) return;
      this.flight = null;
      clearInterval(f.timer);
      for (const node of [f.music, f.air]) {
        node.gain.cancelScheduledValues(t);
        node.gain.setTargetAtTime(0,t,.119);
      }
      f.sources.forEach(s => s.stop(t+.79));
      this.note(this.bus,'felt',66,t,.105,.49,-.17);
      this.note(this.bus,'felt',62,t+.126,.115,.93,.17);
    }
  }

  let stage = null, muted = false, flying = false;
  window.IsleSound = {
    unlock() {
      try {
        if (!stage) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return;
          stage = new SoundStage(new Context({latencyHint:'interactive'}), muted);
        }
        const c = stage.c;
        if (c.state !== 'running') c.resume().catch(() => {});
        if (flying && !stage.flight) stage.begin(c.currentTime + .018,true);
      } catch (e) { console.warn('Sound unavailable',e); }
    },
    mute(value) {
      muted = !!value;
      if (stage) stage.master.gain.setTargetAtTime(muted ? 0 : .91, stage.c.currentTime, .024);
    },
    draw(x,y) {
      if (stage && !muted) stage.draw(stage.c.currentTime + .009,limit(x),limit(y));
    },
    takeoff() {
      flying = true;
      if (stage) stage.begin(stage.c.currentTime + .019,true);
    },
    engine(speed,bank,alt) {
      if (stage) stage.engine(stage.c.currentTime,limit(speed),Math.max(-1,Math.min(1,Number(bank)||0)),limit(alt));
    },
    chime(index) {
      if (stage && !muted) stage.chime(stage.c.currentTime + .009,index);
    },
    land() {
      flying = false;
      if (stage) stage.end(stage.c.currentTime + .008);
    },
    async offline(durationSeconds, launchTimeSeconds, ringTimes = []) {
      const d = Math.max(.1,durationSeconds), start = Math.max(0,launchTimeSeconds);
      const c = new OfflineAudioContext(2,Math.round(d * 48000),48000);
      const s = new SoundStage(c,false);
      for (let t = .25; t < Math.min(d,start - .14); t += .145)
        if (t % 1.37 < 1.1) s.draw(t,.5 + .37*Math.cos(t*2.5),.5 + .32*Math.sin(t*3.25));
      if (start < d) s.begin(start,false);
      s.master.gain.setValueAtTime(.91,Math.max(.015,d-1.07));
      s.master.gain.linearRampToValueAtTime(0,d-.016);
      // Keep long exports from evaluating a whole score of silent nodes
      // on every audio block. Plan only a few bars per render pass.
      let n = 0, frame = 0;
      const plan = (from,until) => {
        while (start + intro + n * bar < until) {
          s.measure(n, start + intro + n * bar);
          ++n;
        }
        while (start + frame * .15 < until) {
          const t = start + frame++ * .15;
          s.engine(t,.66+.21*Math.sin(t*.9),Math.sin(t*1.4)*.67,.56+.29*Math.cos(t*.8));
        }
        ringTimes.forEach((t,i) => { if (t >= from && t < until) s.chime(t,i); });
      };
      const span = typeof c.suspend === 'function' ? 4 : d;
      plan(0, d > span + .04 ? span : d);
      let pause = d > span + .04 ? c.suspend(span - .025) : null;
      const result = c.startRendering();
      for (let from = span; pause; from += span) {
        await pause;
        const to = from + span;
        plan(from, d > to + .04 ? to : d);
        pause = d > to + .04 ? c.suspend(to - .025) : null;
        await c.resume();
      }
      return result;
    }
  };
})();
