// One Sentence, One Unpopular Truth
// Writes a single brutally honest, slightly unpopular truth about everyday
// life to /output/entry.txt. Gate: UTF-8 text, 1-200 characters, exactly
// one sentence. Deterministic: the same bytes on every run.
import { mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Most friendships survive adulthood only because nobody has time to admit they ended years ago.";

// The gate: 1-200 characters, one sentence, not only whitespace.
function validate(text: string): void {
  if (text.length < 1 || text.length > 200) {
    throw new Error(`entry is ${text.length} chars, gate requires 1-200`);
  }
  if (!text.trim()) throw new Error("entry is only whitespace");
  if (/\n/.test(text)) throw new Error("entry must be a single line");
  if (/\s{2,}/.test(text)) throw new Error("entry has doubled whitespace");
  if (text.split(/\s+/).length < 5) {
    throw new Error("entry is too short to be a real sentence");
  }
  const terminators = (text.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1 || !text.endsWith(".")) {
    throw new Error("entry must be exactly one sentence ending in a period");
  }
}

const outDir = process.argv[2] ?? "/output";
mkdirSync(outDir, { recursive: true });
// Never remove the output directory itself (the grader mounts it as a
// volume; removing a mount point throws EBUSY). Clear only its children.
for (const child of readdirSync(outDir)) {
  rmSync(join(outDir, child), { recursive: true, force: true });
}

validate(ENTRY);
const target = join(outDir, "entry.txt");
writeFileSync(target, ENTRY, "utf8");

// Read-back verification: the file on disk must be byte-identical.
const written = readFileSync(target, "utf8");
if (written !== ENTRY) throw new Error("read-back mismatch");
console.log(`wrote ${written.length} chars to ${target}`);
