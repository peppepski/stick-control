export type Hand = "R" | "L";

export type GenerationMode = "random" | "balanced" | "noRepeats" | "classic";

export interface GenerateOptions {
  length: number;
  mode: GenerationMode;
  /** Max consecutive identical strokes allowed (used by "noRepeats" mode). */
  maxConsecutive?: number;
  /** Force the first stroke (lead hand). Leave undefined for random. */
  leadHand?: Hand;
}

const other = (h: Hand): Hand => (h === "R" ? "L" : "R");

/**
 * The classic single-beat combinations from the opening pages of
 * George Lawrence Stone's "Stick Control". Each is one beat group that the
 * generator stitches together to fill the requested length.
 */
export const CLASSIC_GROUPS: Hand[][] = [
  ["R", "L", "R", "L"],
  ["L", "R", "L", "R"],
  ["R", "R", "L", "L"],
  ["L", "L", "R", "R"],
  ["R", "L", "L", "R"],
  ["L", "R", "R", "L"],
  ["R", "R", "R", "L"],
  ["L", "L", "L", "R"],
  ["R", "L", "L", "L"],
  ["L", "R", "R", "R"],
  ["R", "R", "L", "R"],
  ["L", "L", "R", "L"],
  ["R", "L", "R", "R"],
  ["L", "R", "L", "L"],
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateExercise(opts: GenerateOptions): Hand[] {
  const { length, mode, maxConsecutive = 2, leadHand } = opts;
  if (length <= 0) return [];

  switch (mode) {
    case "balanced":
      return generateBalanced(length, leadHand);
    case "noRepeats":
      return generateNoRepeats(length, maxConsecutive, leadHand);
    case "classic":
      return generateClassic(length, leadHand);
    case "random":
    default:
      return generateRandom(length, leadHand);
  }
}

function generateRandom(length: number, leadHand?: Hand): Hand[] {
  const out: Hand[] = [];
  for (let i = 0; i < length; i++) {
    if (i === 0 && leadHand) out.push(leadHand);
    else out.push(pick<Hand>(["R", "L"]));
  }
  return out;
}

/** Equal number of R and L, shuffled (odd lengths get one extra of the lead hand). */
function generateBalanced(length: number, leadHand?: Hand): Hand[] {
  const half = Math.floor(length / 2);
  const pool: Hand[] = [];
  for (let i = 0; i < half; i++) {
    pool.push("R");
    pool.push("L");
  }
  if (pool.length < length) pool.push(leadHand ?? pick<Hand>(["R", "L"]));

  // Fisher–Yates shuffle.
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  if (leadHand && pool[0] !== leadHand) {
    const swapIdx = pool.indexOf(leadHand);
    if (swapIdx > 0) [pool[0], pool[swapIdx]] = [pool[swapIdx], pool[0]];
  }
  return pool;
}

/** Random, but never more than `maxConsecutive` of the same hand in a row. */
function generateNoRepeats(
  length: number,
  maxConsecutive: number,
  leadHand?: Hand
): Hand[] {
  const out: Hand[] = [];
  let run = 0;
  for (let i = 0; i < length; i++) {
    let next: Hand;
    if (i === 0) {
      next = leadHand ?? pick<Hand>(["R", "L"]);
    } else {
      const prev = out[i - 1];
      next = run >= maxConsecutive ? other(prev) : pick<Hand>(["R", "L"]);
    }
    run = i > 0 && next === out[i - 1] ? run + 1 : 1;
    out.push(next);
  }
  return out;
}

/** Stitch together classic Stick Control beat groups to reach the length. */
function generateClassic(length: number, leadHand?: Hand): Hand[] {
  const out: Hand[] = [];
  while (out.length < length) {
    const group = pick(CLASSIC_GROUPS);
    out.push(...group);
  }
  let result = out.slice(0, length);
  if (leadHand && result[0] !== leadHand) {
    // Flip the whole pattern's hands so it starts on the requested lead hand.
    result = result.map(other);
  }
  return result;
}

export const MODE_LABELS: Record<GenerationMode, string> = {
  random: "Random",
  balanced: "Balanced (equal hands)",
  noRepeats: "No long runs",
  classic: "Stick Control classics",
};

export const MODE_DESCRIPTIONS: Record<GenerationMode, string> = {
  random: "Fully random right/left strokes.",
  balanced: "Equal number of right and left strokes, shuffled.",
  noRepeats: "Random, but capped runs of the same hand.",
  classic: "Built from the single-beat combinations in the book.",
};
