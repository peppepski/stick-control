"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface MetronomeConfig {
  bpm: number;
  /** Beats in a measure (top of the time signature). */
  beatsPerMeasure: number;
  /** Clicks per beat: 1 = quarters, 2 = eighths, 3 = triplets, 4 = sixteenths. */
  subdivision: number;
  /** Accent the first beat of each measure. */
  accentDownbeat: boolean;
}

interface ScheduledNote {
  step: number; // global subdivision index since start
  time: number; // AudioContext time
}

const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_S = 0.1;

/**
 * A drift-free metronome built on the Web Audio clock (the "two clocks"
 * pattern). Audio is scheduled ahead of time; a rAF loop surfaces the
 * currently-sounding subdivision via `currentStep` so the UI can stay in sync.
 */
export function useMetronome(config: MetronomeConfig) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const configRef = useRef(config);
  const nextNoteTimeRef = useRef(0);
  const stepCounterRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rafRef = useRef<number | null>(null);
  const queueRef = useRef<ScheduledNote[]>([]);

  // Keep the latest config available to the scheduler without restarting it.
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const playClick = useCallback((time: number, isAccent: boolean, isBeat: boolean) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    // Accent = high & loud, beat = mid, off-beat subdivision = low & soft.
    const freq = isAccent ? 1500 : isBeat ? 1000 : 800;
    const peak = isAccent ? 0.9 : isBeat ? 0.6 : 0.35;

    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(peak, time + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);

    osc.start(time);
    osc.stop(time + 0.06);
  }, []);

  const scheduler = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    while (nextNoteTimeRef.current < ctx.currentTime + SCHEDULE_AHEAD_S) {
      const { bpm, subdivision, beatsPerMeasure, accentDownbeat } =
        configRef.current;
      const step = stepCounterRef.current;
      const subPerMeasure = subdivision * beatsPerMeasure;
      const posInMeasure = ((step % subPerMeasure) + subPerMeasure) % subPerMeasure;
      const isBeat = posInMeasure % subdivision === 0;
      const isAccent = accentDownbeat && posInMeasure === 0;

      playClick(nextNoteTimeRef.current, isAccent, isBeat);
      queueRef.current.push({ step, time: nextNoteTimeRef.current });

      const secondsPerSub = 60.0 / bpm / subdivision;
      nextNoteTimeRef.current += secondsPerSub;
      stepCounterRef.current += 1;
    }
  }, [playClick]);

  // Visual sync: advance currentStep as scheduled notes actually sound.
  const drawLoop = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (ctx) {
      const now = ctx.currentTime;
      const q = queueRef.current;
      let latest = -1;
      while (q.length && q[0].time <= now) {
        latest = q[0].step;
        q.shift();
      }
      if (latest >= 0) setCurrentStep(latest);
    }
    rafRef.current = requestAnimationFrame(drawLoop);
  }, []);

  const start = useCallback(() => {
    if (isPlaying) return;
    let ctx = audioCtxRef.current;
    if (!ctx) {
      ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext)();
      audioCtxRef.current = ctx;
    }
    void ctx.resume();

    stepCounterRef.current = 0;
    queueRef.current = [];
    nextNoteTimeRef.current = ctx.currentTime + 0.08;
    setCurrentStep(-1);
    setIsPlaying(true);

    timerRef.current = setInterval(scheduler, LOOKAHEAD_MS);
    rafRef.current = requestAnimationFrame(drawLoop);
  }, [isPlaying, scheduler, drawLoop]);

  const stop = useCallback(() => {
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    timerRef.current = null;
    rafRef.current = null;
    queueRef.current = [];
    setCurrentStep(-1);
  }, []);

  const toggle = useCallback(() => {
    if (isPlaying) stop();
    else start();
  }, [isPlaying, start, stop]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { isPlaying, currentStep, start, stop, toggle };
}
