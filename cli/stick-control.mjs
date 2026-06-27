#!/usr/bin/env node
// Stick Control — terminal edition.
// Generates random sticking exercises (R/L patterns) in the spirit of George
// Lawrence Stone's "Stick Control" and plays them with a live metronome that
// ticks right in your shell. No browser, no localhost.
//
// Usage:
//   node cli/stick-control.mjs [options]
//
// Options:
//   --bpm <n>        Tempo in beats per minute        (default 90)
//   --length <n>     Strokes in the exercise          (default 16)
//   --mode <m>       random | balanced | noRepeats | classic   (default classic)
//   --lead <R|L>     Force the lead (first) hand      (default any)
//   --bars <n>       How many times to loop, then stop (default 4; 0 = forever)
//   --sub <n>        Clicks per beat 1..4             (default 1)
//   --no-bell        Don't emit the terminal beep on each click
//   --print          Just print the exercise and exit (no metronome)
//   -h, --help       Show this help

// ----------------------------------------------------------------------------
// Exercise generation (mirrors lib/exercises.ts)
// ----------------------------------------------------------------------------

const other = (h) => (h === "R" ? "L" : "R");
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// The classic single-beat combinations from the opening pages of the book.
const CLASSIC_GROUPS = [
  ["R", "L", "R", "L"], ["L", "R", "L", "R"],
  ["R", "R", "L", "L"], ["L", "L", "R", "R"],
  ["R", "L", "L", "R"], ["L", "R", "R", "L"],
  ["R", "R", "R", "L"], ["L", "L", "L", "R"],
  ["R", "L", "L", "L"], ["L", "R", "R", "R"],
  ["R", "R", "L", "R"], ["L", "L", "R", "L"],
  ["R", "L", "R", "R"], ["L", "R", "L", "L"],
];

function generateRandom(length, lead) {
  const out = [];
  for (let i = 0; i < length; i++) {
    out.push(i === 0 && lead ? lead : pick(["R", "L"]));
  }
  return out;
}

function generateBalanced(length, lead) {
  const half = Math.floor(length / 2);
  const pool = [];
  for (let i = 0; i < half; i++) pool.push("R", "L");
  if (pool.length < length) pool.push(lead ?? pick(["R", "L"]));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  if (lead && pool[0] !== lead) {
    const swap = pool.indexOf(lead);
    if (swap > 0) [pool[0], pool[swap]] = [pool[swap], pool[0]];
  }
  return pool;
}

function generateNoRepeats(length, maxRun, lead) {
  const out = [];
  let run = 0;
  for (let i = 0; i < length; i++) {
    let next;
    if (i === 0) next = lead ?? pick(["R", "L"]);
    else {
      const prev = out[i - 1];
      next = run >= maxRun ? other(prev) : pick(["R", "L"]);
    }
    run = i > 0 && next === out[i - 1] ? run + 1 : 1;
    out.push(next);
  }
  return out;
}

function generateClassic(length, lead) {
  const out = [];
  while (out.length < length) out.push(...pick(CLASSIC_GROUPS));
  let result = out.slice(0, length);
  if (lead && result[0] !== lead) result = result.map(other);
  return result;
}

function generateExercise({ length, mode, maxConsecutive = 2, lead }) {
  if (length <= 0) return [];
  switch (mode) {
    case "balanced": return generateBalanced(length, lead);
    case "noRepeats": return generateNoRepeats(length, maxConsecutive, lead);
    case "random": return generateRandom(length, lead);
    case "classic":
    default: return generateClassic(length, lead);
  }
}

// ----------------------------------------------------------------------------
// Terminal helpers
// ----------------------------------------------------------------------------

const C = {
  reset: "\x1b[0m", dim: "\x1b[2m", bold: "\x1b[1m",
  orange: "\x1b[38;5;208m", sky: "\x1b[38;5;117m", green: "\x1b[38;5;84m",
  black: "\x1b[30m", onOrange: "\x1b[48;5;208m", gray: "\x1b[90m",
};

const colorForHand = (h) => (h === "R" ? C.sky : C.green);

// Render the exercise as a row of cells, highlighting the active stroke.
function renderRow(exercise, active) {
  const cells = exercise.map((hand, i) => {
    if (i === active) {
      return `${C.onOrange}${C.black}${C.bold} ${hand} ${C.reset}`;
    }
    return `${colorForHand(hand)}${C.bold} ${hand} ${C.reset}`;
  });
  // Group in fours with a small gap for readability.
  const grouped = [];
  for (let i = 0; i < cells.length; i += 4) {
    grouped.push(cells.slice(i, i + 4).join(""));
  }
  return grouped.join("  ");
}

function printStatic(exercise) {
  const grouped = [];
  for (let i = 0; i < exercise.length; i += 4) {
    grouped.push(exercise.slice(i, i + 4).join(" "));
  }
  console.log(grouped.join("  |  "));
}

// ----------------------------------------------------------------------------
// Arg parsing
// ----------------------------------------------------------------------------

function parseArgs(argv) {
  const o = {
    bpm: 90, length: 16, mode: "classic", lead: undefined,
    bars: 4, sub: 1, bell: true, print: false, help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    switch (a) {
      case "--bpm": o.bpm = Number(next()); break;
      case "--length": o.length = Number(next()); break;
      case "--mode": o.mode = next(); break;
      case "--lead": o.lead = next()?.toUpperCase(); break;
      case "--bars": o.bars = Number(next()); break;
      case "--sub": o.sub = Number(next()); break;
      case "--no-bell": o.bell = false; break;
      case "--print": o.print = true; break;
      case "-h": case "--help": o.help = true; break;
      default:
        console.error(`Unknown option: ${a}`);
        o.help = true;
    }
  }
  return o;
}

const HELP = `
${C.orange}${C.bold}Stick Control${C.reset} — terminal drum sticking trainer + metronome

${C.bold}Usage${C.reset}
  node cli/stick-control.mjs [options]

${C.bold}Options${C.reset}
  --bpm <n>      Tempo in beats per minute            (default 90)
  --length <n>   Strokes in the exercise              (default 16)
  --mode <m>     random | balanced | noRepeats | classic  (default classic)
  --lead <R|L>   Force the lead (first) hand           (default any)
  --bars <n>     Loop the exercise n times, then stop  (default 4; 0 = forever)
  --sub <n>      Clicks per beat, 1..4                 (default 1)
  --no-bell      Don't emit a terminal beep per click
  --print        Print the exercise and exit (no metronome)
  -h, --help     Show this help
`;

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------

function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help) {
    console.log(HELP);
    return;
  }

  const bpm = Math.min(300, Math.max(30, o.bpm || 90));
  const sub = Math.min(4, Math.max(1, o.sub || 1));
  const exercise = generateExercise({
    length: Math.max(1, o.length || 16),
    mode: o.mode,
    lead: o.lead === "R" || o.lead === "L" ? o.lead : undefined,
  });

  const modeLabel = {
    random: "Random", balanced: "Balanced", noRepeats: "No long runs",
    classic: "Stick Control classics",
  }[o.mode] ?? o.mode;

  console.log("");
  console.log(`${C.orange}${C.bold}  Stick Control${C.reset} ${C.dim}— terminal edition${C.reset}`);
  console.log(`${C.gray}  ${modeLabel} · ${exercise.length} strokes · ${bpm} BPM${sub > 1 ? ` · ${sub}/beat` : ""}${C.reset}`);
  console.log("");

  if (o.print) {
    process.stdout.write("  ");
    printStatic(exercise);
    console.log("");
    console.log(`  ${C.sky}R = right${C.reset}   ${C.green}L = left${C.reset}`);
    console.log("");
    return;
  }

  // Show the full pattern once, statically, above the live row.
  process.stdout.write("  ");
  printStatic(exercise);
  console.log("");
  console.log(`  ${C.sky}R = right hand${C.reset}    ${C.green}L = left hand${C.reset}    ${C.dim}Ctrl-C to stop${C.reset}`);
  console.log("");

  const intervalMs = 60000 / bpm / sub;
  const totalClicks = o.bars > 0 ? o.bars * exercise.length : Infinity;

  let step = 0;
  const startedAt = Date.now();

  const tick = () => {
    const idx = step % exercise.length;

    // Audible beep (terminal bell) on every click.
    if (o.bell) process.stdout.write("\x07");

    const row = renderRow(exercise, idx);
    const counter = `${C.dim}[${String(idx + 1).padStart(2)}/${exercise.length}]${C.reset}`;
    const line = `  ${counter}  ${row}`;
    // Clear previous line and reprint in place.
    process.stdout.write("\r\x1b[2K" + line);

    step++;
    if (step >= totalClicks) {
      clearInterval(timer);
      process.stdout.write("\n\n");
      const secs = ((Date.now() - startedAt) / 1000).toFixed(1);
      console.log(`  ${C.green}Done.${C.reset} ${C.dim}Played ${o.bars} time(s) in ${secs}s.${C.reset}\n`);
    }
  };

  // Fire the first click immediately, then on the interval.
  tick();
  const timer = setInterval(tick, intervalMs);

  process.on("SIGINT", () => {
    clearInterval(timer);
    process.stdout.write("\n\n  Stopped.\n\n");
    process.exit(0);
  });
}

main();
