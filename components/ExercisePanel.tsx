"use client";

import type { GenerateOptions, GenerationMode, Hand } from "@/lib/exercises";
import { MODE_DESCRIPTIONS, MODE_LABELS } from "@/lib/exercises";

const MODES: GenerationMode[] = ["random", "balanced", "noRepeats", "classic"];
const LENGTHS = [4, 8, 12, 16, 24, 32];
const GROUP_SIZE = 4;

interface Props {
  exercise: Hand[];
  options: GenerateOptions;
  setOptions: (updater: (o: GenerateOptions) => GenerateOptions) => void;
  onGenerate: () => void;
  /** Index of the note currently sounding, or -1 when stopped. */
  activeIndex: number;
}

export default function ExercisePanel({
  exercise,
  options,
  setOptions,
  onGenerate,
  activeIndex,
}: Props) {
  const groups: Hand[][] = [];
  for (let i = 0; i < exercise.length; i += GROUP_SIZE) {
    groups.push(exercise.slice(i, i + GROUP_SIZE));
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-xl backdrop-blur">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-100">Exercise</h2>
        <span className="rounded-full bg-zinc-800 px-3 py-1 font-mono text-sm text-orange-400">
          {exercise.length} notes
        </span>
      </div>

      {/* Sticking display */}
      <div className="mb-6 min-h-[7rem] rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
        <div className="flex flex-wrap items-center gap-y-4">
          {groups.map((group, gi) => (
            <div key={gi} className="flex items-end gap-1.5 pr-4">
              {group.map((hand, hi) => {
                const index = gi * GROUP_SIZE + hi;
                const active = index === activeIndex;
                return (
                  <div
                    key={hi}
                    className={[
                      "flex h-12 w-10 items-center justify-center rounded-lg border text-xl font-bold transition-all duration-75",
                      active
                        ? "scale-110 border-orange-400 bg-orange-500 text-zinc-950 shadow-[0_0_14px_2px_rgba(251,146,60,0.55)]"
                        : hand === "R"
                          ? "border-zinc-700 bg-zinc-800 text-sky-300"
                          : "border-zinc-700 bg-zinc-800 text-emerald-300",
                    ].join(" ")}
                  >
                    {hand}
                  </div>
                );
              })}
            </div>
          ))}
          {exercise.length === 0 && (
            <p className="text-zinc-500">Press Generate to create an exercise.</p>
          )}
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-4 text-xs text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-sky-300" /> R = Right hand
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-emerald-300" /> L = Left hand
        </span>
      </div>

      {/* Controls */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <label className="block">
          <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
            Length
          </span>
          <select
            value={options.length}
            onChange={(e) =>
              setOptions((o) => ({ ...o, length: Number(e.target.value) }))
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 focus:border-orange-400 focus:outline-none"
          >
            {LENGTHS.map((n) => (
              <option key={n} value={n}>
                {n} notes
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
            Lead hand
          </span>
          <select
            value={options.leadHand ?? "any"}
            onChange={(e) =>
              setOptions((o) => ({
                ...o,
                leadHand:
                  e.target.value === "any" ? undefined : (e.target.value as Hand),
              }))
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 focus:border-orange-400 focus:outline-none"
          >
            <option value="any">Any</option>
            <option value="R">Right</option>
            <option value="L">Left</option>
          </select>
        </label>
      </div>

      <div className="mb-4">
        <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-zinc-400">
          Mode
        </span>
        <div className="grid grid-cols-2 gap-2">
          {MODES.map((m) => {
            const selected = options.mode === m;
            return (
              <button
                key={m}
                onClick={() => setOptions((o) => ({ ...o, mode: m }))}
                className={[
                  "rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                  selected
                    ? "border-orange-400 bg-orange-500/15 text-orange-200"
                    : "border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700",
                ].join(" ")}
              >
                {MODE_LABELS[m]}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          {MODE_DESCRIPTIONS[options.mode]}
        </p>
      </div>

      <button
        onClick={onGenerate}
        className="w-full rounded-xl bg-orange-500 px-4 py-3 text-base font-semibold text-zinc-950 transition-colors hover:bg-orange-400"
      >
        ⟳ Generate exercise
      </button>
    </div>
  );
}
