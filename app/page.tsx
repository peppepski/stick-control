"use client";

import { useCallback, useEffect, useState } from "react";
import Metronome from "@/components/Metronome";
import ExercisePanel from "@/components/ExercisePanel";
import { generateExercise, type GenerateOptions, type Hand } from "@/lib/exercises";
import { useMetronome, type MetronomeConfig } from "@/lib/useMetronome";

export default function Home() {
  const [metroConfig, setMetroConfig] = useState<MetronomeConfig>({
    bpm: 90,
    beatsPerMeasure: 4,
    subdivision: 2,
    accentDownbeat: true,
  });

  const [options, setOptions] = useState<GenerateOptions>({
    length: 16,
    mode: "classic",
    maxConsecutive: 2,
    leadHand: undefined,
  });

  const [exercise, setExercise] = useState<Hand[]>([]);

  const { isPlaying, currentStep, toggle } = useMetronome(metroConfig);

  const generate = useCallback(() => {
    setExercise(generateExercise(options));
  }, [options]);

  // Generate an initial exercise on first render (client-only to avoid
  // a hydration mismatch from the random output).
  useEffect(() => {
    setExercise(generateExercise(options));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeIndex =
    isPlaying && currentStep >= 0 && exercise.length > 0
      ? currentStep % exercise.length
      : -1;

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="mb-10 text-center">
        <h1 className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
          Stick Control
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-zinc-400">
          Random sticking exercises in the spirit of George Lawrence Stone&apos;s
          classic book — paired with a precise metronome. Generate a pattern, set
          a tempo, and play along as each stroke lights up in time.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <ExercisePanel
          exercise={exercise}
          options={options}
          setOptions={(updater) => setOptions(updater)}
          onGenerate={generate}
          activeIndex={activeIndex}
        />
        <Metronome
          config={metroConfig}
          setConfig={(updater) => setMetroConfig(updater)}
          isPlaying={isPlaying}
          toggle={toggle}
          currentStep={currentStep}
        />
      </div>

      <footer className="mt-12 text-center text-sm text-zinc-600">
        <p>
          Each metronome click advances one stroke. Practice slowly, keep it
          even, then push the tempo. R = right, L = left.
        </p>
      </footer>
    </main>
  );
}
