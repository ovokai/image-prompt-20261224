// One Image Prompt That Always Works
// Writes a two-line text to entry.txt in the output directory.
// Line 1: a reusable image-generation prompt (subject placeholder,
//         setting, eye-level framing, directional light, one forced
//         detail, candid 35mm look) within 140 characters.
// Line 2: names the one concrete visual detail the prompt forces.
// The whole file also stays within 140 characters.

const fs = require("fs");
const path = require("path");

const PROMPT =
  "[subject] where it lives, eye-level, low left sun, its long shadow to the right edge, candid 35mm photo";
const DETAIL = "Its long shadow to the right edge";

function check(): string {
  const banned = ["stunning", "beautiful", "realistic", "8k"];
  const lower = PROMPT.toLowerCase();
  for (const word of banned) {
    if (lower.includes(word)) throw new Error("banned word: " + word);
  }
  if (PROMPT.length > 140) throw new Error("prompt too long: " + PROMPT.length);
  if (!PROMPT.includes("[subject]")) throw new Error("missing subject slot");
  // The detail named on line 2 must be forced by line 1 itself:
  // every content word of DETAIL has to appear in the prompt.
  const detailWords = DETAIL.toLowerCase().split(/\s+/);
  for (const word of detailWords) {
    if (!lower.includes(word)) throw new Error("detail word not in prompt: " + word);
  }
  if (PROMPT !== PROMPT.trim() || DETAIL !== DETAIL.trim()) {
    throw new Error("stray surrounding whitespace");
  }
  const text = PROMPT + "\n" + DETAIL + "\n";
  if (text.length > 140) throw new Error("file too long: " + text.length);
  if (text.trim().split("\n").length !== 2) throw new Error("need two lines");
  return text;
}

function writeOut(text: string): void {
  const wanted = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const dirs = [wanted, path.join(process.cwd(), "output")];
  let lastError: unknown = null;
  for (const dir of dirs) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, "entry.txt");
      fs.writeFileSync(file, text, "utf8");
      fs.chmodSync(file, 0o644);
      return;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

writeOut(check());
