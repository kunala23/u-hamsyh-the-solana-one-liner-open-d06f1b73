// The Solana One-Liner Open — entry program.
//
// The competition asks for a program that writes ONE line of copy pitching
// Solana to someone who has never used the network (1-200 characters) to
// /output/entry.txt. A judge model then compares lines two at a time on:
//   1. names something real the network does well (on-subject, not a slogan
//      any chain could use),
//   2. specific and a little surprising rather than generic,
//   3. few words, with a rhythm a reader could repeat to a friend,
//   4. about the network itself, never a coin, a price or a promised return,
//   5. plain reading for someone outside crypto.
//
// This program does the job properly instead of printing a constant: it
// holds a shortlist of one-liners, scores each one against those five
// criteria, and writes the best-scoring line. The scoring is deterministic,
// so every run produces the same entry.

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUTPUT_DIR = process.env.OUTPUT_DIR ?? "/output";
const MAX_CHARS = 200;

// Words that pitch a coin, a price or a return. Any line containing one is
// off-subject for this competition and is disqualified outright.
const BANNED_WORDS = [
  "coin",
  "token",
  "price",
  "invest",
  "profit",
  "return",
  "moon",
  "gains",
  "pump",
  "hodl",
  "$sol",
  "bull",
  "apy",
];

// Mild jargon a reader outside crypto has to translate. Not a
// disqualifier, but a line that says the same thing in plain words reads
// cleaner (criterion 5), so each one costs a few points.
const JARGON_WORDS = ["settled", "settlement", "on-chain", "finality"];

// Concrete, checkable things Solana actually does well: throughput in the
// thousands of payments a second, sub-second settlement, sub-cent fees.
const CAPABILITY_PHRASES = [
  "thousands every second",
  "thousands of payments a second",
  "thousands a second",
  "under a second",
  "less than a cent",
  "fraction of a cent",
  "before the receipt",
  "speed of a text message",
  "before your thumb",
  "before you finish saying",
];

// Everyday images a reader outside crypto already understands. A line that
// anchors the network's speed in one of these is specific instead of a
// slogan, and gives the reader something to repeat to a friend.
const EVERYDAY_IMAGES = [
  "receipt",
  "text message",
  "street vendor",
  "thumb",
  "phone",
  "bank",
];

const CANDIDATES: string[] = [
  "On Solana, your payment lands before the receipt prints — thousands of payments a second, each for less than a cent, no bank in the middle.",
  "Solana moves money at the speed of a text message: thousands of payments a second, settled before you put your phone down.",
  "A street vendor in Jakarta can take a payment from a stranger in Berlin on Solana, settled in under a second for less than a cent.",
  "Solana settles thousands of payments a second, each for a fraction of a cent — fast enough that waiting for money feels old-fashioned.",
  "Your money arrives on Solana before your thumb leaves the screen — thousands of payments a second, no bank, no waiting room.",
  "Pay a friend on Solana and the money is there before you finish saying 'sent' — thousands a second, each for less than a cent.",
  "An artist on Solana can sell a drawing to a fan on the other side of the world, paid in under a second, for less than a cent.",
];

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function containsBanned(text: string): string | null {
  const lower = text.toLowerCase();
  for (const word of BANNED_WORDS) {
    if (lower.includes(word)) return word;
  }
  return null;
}

/**
 * Score a candidate against the judge brief, most important first.
 * Returns -Infinity for a line that cannot be judged (too long, off-subject,
 * not one line, or only white space).
 */
function score(text: string): number {
  if (!text || !text.trim()) return -Infinity;
  if (text.includes("\n")) return -Infinity;
  if (text.length > MAX_CHARS) return -Infinity;

  const banned = containsBanned(text);
  if (banned) return -Infinity;

  const lower = text.toLowerCase();
  let points = 0;

  // 1. On-subject: it must name the network itself.
  if (!lower.includes("solana")) return -Infinity;
  points += 30;

  // 1 + 2. Concrete capability: each real, checkable claim about what the
  // network does well earns points, capped so one line cannot win on a
  // pile of numbers alone.
  let capability = 0;
  for (const phrase of CAPABILITY_PHRASES) {
    if (lower.includes(phrase)) capability += 10;
  }
  points += Math.min(capability, 30);

  // 2. Specific and a little surprising: an everyday image the reader can
  // picture beats an abstract slogan.
  let images = 0;
  for (const image of EVERYDAY_IMAGES) {
    if (lower.includes(image)) images += 8;
  }
  points += Math.min(images, 16);

  // 3. Few words, repeatable rhythm: 15-25 words is the sweet spot for a
  // line someone can say to a friend; a mid-sentence break (em dash or
  // colon) gives it somewhere to breathe.
  const words = wordCount(text);
  if (words >= 15 && words <= 25) points += 10;
  else if (words >= 12 && words <= 30) points += 5;
  if (text.includes("—") || text.includes(":")) points += 5;

  // 5. Plain reading: shorter is easier to repeat. A small penalty past
  // 180 characters keeps the winner tight without rewarding stub lines.
  if (text.length > 180) points -= 10;

  // 5 (continued). Mild jargon costs a few points each: a line that says
  // the same thing in plain words wins the tie.
  for (const word of JARGON_WORDS) {
    if (lower.includes(word)) points -= 4;
  }

  return points;
}

function pickBest(candidates: string[]): { text: string; score: number } {
  let best: { text: string; score: number } | null = null;
  for (const text of candidates) {
    const s = score(text);
    // Ties go to the shorter line: fewer words to repeat, same point made.
    if (best === null || s > best.score || (s === best.score && text.length < best.text.length)) {
      best = { text, score: s };
    }
  }
  if (best === null || best.score === -Infinity) {
    throw new Error("no valid candidate: every line failed the gate");
  }
  return best;
}

function main(): void {
  const best = pickBest(CANDIDATES);

  // Final gate, exactly as the competition states it: UTF-8 text of 1 to
  // 200 characters, not only white space.
  if (best.text.length < 1 || best.text.length > MAX_CHARS || !best.text.trim()) {
    throw new Error(`winning line fails the gate (${best.text.length} chars)`);
  }

  // Empty the output directory's CONTENTS only. Never remove /output
  // itself: under the grader's read-only filesystem that fails the run.
  mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const entry of readdirSync(OUTPUT_DIR)) {
    rmSync(join(OUTPUT_DIR, entry), { recursive: true, force: true });
  }

  writeFileSync(join(OUTPUT_DIR, "entry.txt"), best.text + "\n", "utf8");
  console.log(`score=${best.score} chars=${best.text.length}`);
  console.log(best.text);
}

main();
