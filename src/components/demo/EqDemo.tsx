"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/skyt";
import { EQ, type Play } from "@/content/play";
import { cx, vars } from "@/lib/cx";
import { makeLoop } from "@/lib/loop";
import { useSeen } from "./useSeen";

const BARS = 36, W = 1200, H = 200;
type Sound = { ctx: AudioContext; bands: BiquadFilterNode[]; out: GainNode; look: AnalyserNode };
const place = (i: number, gain: number) => [((i + 0.5) / EQ.bands.length) * W, H / 2 - (gain / EQ.max) * (H / 2)] as const;

/** A smooth line through the twelve bands. */
function curve(gains: readonly number[]) {
  const p = gains.map((g, i) => place(i, g));
  let d = `M0 ${p[0][1].toFixed(1)}L${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length; i++) { const mid = (p[i - 1][0] + p[i][0]) / 2; d += `C${mid.toFixed(1)} ${p[i - 1][1].toFixed(1)} ${mid.toFixed(1)} ${p[i][1].toFixed(1)} ${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)}`; }
  return `${d}L${W} ${p[p.length - 1][1].toFixed(1)}`;
}

function open(gains: readonly number[]): Sound {
  const ctx = new AudioContext(), samples = makeLoop(ctx.sampleRate), buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
  buffer.copyToChannel(samples, 0);
  const source = new AudioBufferSourceNode(ctx, { buffer, loop: true });
  const bands = EQ.bands.map((frequency, i) => new BiquadFilterNode(ctx, { type: "peaking", frequency, Q: EQ.q, gain: gains[i] }));
  const out = new GainNode(ctx, { gain: 0 }), look = new AnalyserNode(ctx, { fftSize: 2048, smoothingTimeConstant: 0.82 });
  bands.reduce<AudioNode>((from, to) => from.connect(to), source).connect(out).connect(new DynamicsCompressorNode(ctx, { threshold: -10 })).connect(look).connect(ctx.destination);
  source.start();
  return { ctx, bands, out, look };
}

/** Oxytone: the real bands and presets of its equalizer, on a loop this page makes by itself. */
export function EqDemo({ t }: { t: Play["oxytone"] }) {
  const [el, seen] = useSeen<HTMLDivElement>();
  const [gains, setGains] = useState<readonly number[]>(EQ.presets[1]);
  const [on, setOn] = useState(false);
  const sound = useRef<Sound | null>(null), bars = useRef<HTMLDivElement>(null);
  const picked = EQ.presets.findIndex((p) => p.every((g, i) => g === gains[i]));

  const quiet = () => {
    const s = sound.current;
    if (!s) return;
    sound.current = null;
    s.out.gain.setTargetAtTime(0, s.ctx.currentTime, 0.05);
    window.setTimeout(() => void s.ctx.close(), 260);
  };
  const toggle = () => {
    if (!on && !("AudioContext" in window)) return;
    if (on) quiet();
    else {
      sound.current = open(gains);
      sound.current.out.gain.setTargetAtTime(0.5, sound.current.ctx.currentTime, 0.12);
      void sound.current.ctx.resume();
    }
    setOn(!on);
  };
  const set = (next: readonly number[]) => {
    setGains(next);
    const s = sound.current;
    s?.bands.forEach((b, i) => b.gain.setTargetAtTime(next[i], s.ctx.currentTime, 0.04));
  };

  useEffect(() => quiet, []);
  if (on && !seen) setOn(false);
  useEffect(() => { if (!on) quiet(); }, [on]);

  useEffect(() => {
    const s = sound.current, all = [...bars.current!.children] as HTMLElement[];
    if (!on || !s) return;
    const data = new Uint8Array(s.look.frequencyBinCount);
    let raf = 0;
    const draw = () => {
      s.look.getByteFrequencyData(data);
      all.forEach((bar, i) => {
        const f = 30 * (16000 / 30) ** (i / (BARS - 1)), at = Math.min(data.length - 1, Math.round((f / (s.ctx.sampleRate / 2)) * data.length));
        bar.style.transform = `scaleY(${Math.max(0.04, (data[at] / 255) ** 1.5).toFixed(3)})`;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); for (const bar of all) bar.style.transform = ""; };
  }, [on]);

  return (
    <div ref={el} className={cx("eq", on && "is-on")}>
      <div className="eq__desk">
        <div ref={bars} className="eq__bars" aria-hidden="true">
          {Array.from({ length: BARS }, (_, i) => (
            <i key={i} style={vars({ "--i": i })} />
          ))}
        </div>
        <svg className="eq__curve" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path className="eq__zero" d={`M0 ${H / 2}H${W}`} />
          <path className="eq__fill" d={`${curve(gains)}V${H}H0Z`} />
          <path className="eq__line" d={curve(gains)} />
        </svg>
        <div className="eq__bands">
          {EQ.bands.map((f, i) => (
            <label key={f}>
              <input
                type="range" min={-EQ.max} max={EQ.max} step={0.5} value={gains[i]} aria-label={`${t.band} ${f} Hz`} aria-valuetext={`${gains[i]} dB`}
                onChange={(e) => set(gains.map((g, j) => (j === i ? Number(e.target.value) : g)))}
              />
              <span aria-hidden="true">{f >= 1000 ? `${f / 1000}k` : f}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="demo__keys demo__keys--wide">
        <Button onClick={toggle} aria-pressed={on}>
          {on ? t.stop : t.play}
        </Button>
        <div className="eq__presets" role="group" aria-label={t.preset}>
          {t.presets.map((name, i) => (
            <button key={name} type="button" className="shelf shelf--bare" aria-pressed={picked === i} onClick={() => set(EQ.presets[i])}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="demo__say">{t.loop}</p>
    </div>
  );
}
