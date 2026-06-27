"use client";

import { useCallback, useRef } from "react";
import type { MetronomeConfig } from "@/lib/useMetronome";

const SUBDIVISIONS: { value: number; label: string }[] = [
  { value: 1, label: "♩ Quarter" },
  { value: 2, label: "♪ Eighth" },
  { value: 3, label: "Triplet" },
  { value: 4, label: "♬ Sixteenth" },
];

const MIN_BPM = 30;
const MAX_BPM = 300;

interface Props {
  config: MetronomeConfig;
  setConfig: (updater: (c: MetronomeConfig) => MetronomeConfig) => void;
  isPlaying: boolean;
  toggle: () => void;
  currentStep: number;
}

export default function Metronome({
  config,
  setConfig,
  isPlaying,
  toggle,
  currentStep,
}: Props) {
  const tapTimesRef = useRef<number[]>([]);

  const setBpm = useCallback(
    (bpm: number) =>
      setConfig((c) => ({
        ...c,
        bpm: Math.min(MAX_BPM, Math.max(MIN_BPM, bpm)),
      })),
    [setConfig]
  );

  const handleTap = useCallback(() => {
    const now = performance.now();
    const taps = tapTimesRef.current;
    // Reset if it's been a while since the last tap.
    if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
    taps.push(now);
    if (taps.length > 5) taps.shift();
    if (taps.length >= 2) {
      const intervals = [];
      for (let i = 1; i < taps.length; i++) intervals.push(taps[i] - taps[i - 1]);
      const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      setBpm(Math.round(60000 / avg));
    }
  }, [setBpm]);

  const subPerMeasure = config.subdivision * config.beatsPerMeasure;
  const posInMeasure =
    currentStep >= 0
      ? ((currentStep % subPerMeasure) + subPerMeasure) % subPerMeasure
      : -1;
  const currentBeat =
    posInMeasure >= 0 ? Math.floor(posInMeasure / config.subdivision) : -1;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-xl backdrop-blur">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-100">Metronome</h2>
        <span className="rounded-full bg-zinc-800 px-3 py-1 font-mono text-sm text-orange-400">
          {config.bpm} BPM
        </span>
      </div>

      {/* Beat indicator dots */}
      <div className="mb-6 flex items-center justify-center gap-3">
        {Array.from({ length: config.beatsPerMeasure }).map((_, i) => {
          const active = isPlaying && i === currentBeat;
          const isDownbeat = i === 0;
          return (
            <div
              key={i}
              className={[
                "h-5 w-5 rounded-full transition-all duration-75",
                active
                  ? isDownbeat
                    ? "scale-125 bg-orange-400 shadow-[0_0_16px_4px_rgba(251,146,60,0.6)]"
                    : "scale-110 bg-orange-300 shadow-[0_0_12px_2px_rgba(253,186,116,0.5)]"
                  : isDownbeat
                    ? "bg-zinc-600"
                    : "bg-zinc-700",
              ].join(" ")}
            />
          );
        })}
      </div>

      {/* BPM slider + steppers */}
      <div className="mb-5">
        <input
          type="range"
          min={MIN_BPM}
          max={MAX_BPM}
          value={config.bpm}
          onChange={(e) => setBpm(Number(e.target.value))}
          className="w-full"
          aria-label="Tempo in beats per minute"
        />
        <div className="mt-3 flex items-center justify-center gap-2">
          <StepButton onClick={() => setBpm(config.bpm - 5)} label="-5" />
          <StepButton onClick={() => setBpm(config.bpm - 1)} label="-1" />
          <input
            type="number"
            value={config.bpm}
            min={MIN_BPM}
            max={MAX_BPM}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="w-20 rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1 text-center font-mono text-zinc-100 focus:border-orange-400 focus:outline-none"
          />
          <StepButton onClick={() => setBpm(config.bpm + 1)} label="+1" />
          <StepButton onClick={() => setBpm(config.bpm + 5)} label="+5" />
        </div>
      </div>

      {/* Time signature + subdivision */}
      <div className="mb-5 grid grid-cols-2 gap-4">
        <label className="block">
          <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
            Beats / measure
          </span>
          <select
            value={config.beatsPerMeasure}
            onChange={(e) =>
              setConfig((c) => ({
                ...c,
                beatsPerMeasure: Number(e.target.value),
              }))
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 focus:border-orange-400 focus:outline-none"
          >
            {[2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
            Subdivision
          </span>
          <select
            value={config.subdivision}
            onChange={(e) =>
              setConfig((c) => ({ ...c, subdivision: Number(e.target.value) }))
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 focus:border-orange-400 focus:outline-none"
          >
            {SUBDIVISIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Accent toggle */}
      <label className="mb-5 flex cursor-pointer items-center gap-3 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={config.accentDownbeat}
          onChange={(e) =>
            setConfig((c) => ({ ...c, accentDownbeat: e.target.checked }))
          }
          className="h-4 w-4 accent-orange-400"
        />
        Accent the downbeat
      </label>

      {/* Transport */}
      <div className="flex gap-3">
        <button
          onClick={toggle}
          className={[
            "flex-1 rounded-xl px-4 py-3 text-base font-semibold transition-colors",
            isPlaying
              ? "bg-zinc-700 text-zinc-100 hover:bg-zinc-600"
              : "bg-orange-500 text-zinc-950 hover:bg-orange-400",
          ].join(" ")}
        >
          {isPlaying ? "■ Stop" : "▶ Start"}
        </button>
        <button
          onClick={handleTap}
          className="rounded-xl border border-zinc-700 bg-zinc-800 px-5 py-3 text-base font-medium text-zinc-200 hover:bg-zinc-700"
        >
          Tap
        </button>
      </div>
    </div>
  );
}

function StepButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 font-mono text-sm text-zinc-300 hover:bg-zinc-700"
    >
      {label}
    </button>
  );
}
