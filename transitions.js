export class TransitionController {
  constructor(overlayEl, contractsTransitions) {
    this.el = overlayEl;
    this.cfg = contractsTransitions;
    this.muted = localStorage.getItem(this.cfg.audio.master_mute_storage_key) === "1";
    this.ctx = null;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    localStorage.setItem(this.cfg.audio.master_mute_storage_key, this.muted ? "1" : "0");
  }

  playCue(kind) {
    if (this.muted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = this.ctx || new AudioCtx();
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const map = {
      drawer_slide: [190, 0.14],
      drawer_lock: [140, 0.09],
      caliper_click: [720, 0.05],
      glass_seal: [310, 0.12],
      bay_latch: [240, 0.08],
      cryo_hiss: [520, 0.22],
      stamp_verify: [440, 0.07],
      garden_chime: [660, 0.26]
    };
    const [freq, dur] = map[kind] || [260, 0.08];

    osc.type = kind === "garden_chime" ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(70, freq * 0.65), now + dur);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  run(toScene, basePath = "./assets/transitions/") {
    const spec = this.cfg.scenes[String(toScene)];
    if (!spec || !this.el) return Promise.resolve();

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const frames = spec.frames.map((f) => `url("${basePath}${f}")`);
    const duration = reduced ? 160 : this.cfg.policy.default_duration_ms;

    this.el.style.setProperty("--frame-0", frames[0]);
    this.el.style.setProperty("--frame-1", frames[1] || frames[0]);
    this.el.style.setProperty("--frame-2", frames[2] || frames[1] || frames[0]);
    this.el.style.setProperty("--frame-last", frames[frames.length - 1]);
    this.el.style.setProperty("--t-duration", `${duration}ms`);

    this.playCue(spec.shutter_sfx);

    this.el.classList.remove("is-active");
    void this.el.offsetWidth;
    this.el.classList.add("is-active");

    return new Promise((resolve) => {
      window.setTimeout(() => {
        this.el.classList.remove("is-active");
        resolve();
      }, duration);
    });
  }
}
