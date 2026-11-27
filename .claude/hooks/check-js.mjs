// PostToolUse hook: after Claude edits index.html, syntax-check every inline
// <script> block. There is no build or linter, so a missing brace otherwise
// only shows up as a blank page. Exit 2 sends the error back to Claude.
import { readFileSync } from "node:fs";
import { Script } from "node:vm";

const input = JSON.parse(readFileSync(0, "utf8"));
const file = input.tool_input?.file_path ?? "";
if (!/(^|[\\/])index\.html$/.test(file)) process.exit(0);

const html = readFileSync(file, "utf8");
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const errors = [];
for (const m of html.matchAll(re)) {
  const attrs = m[1];
  if (/\bsrc\s*=/.test(attrs)) continue;
  const type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1];
  if (type && !/^(text\/javascript|module)$/i.test(type)) continue;
  const lineOffset = html.slice(0, m.index + m[0].indexOf(">") + 1).split("\n").length - 1;
  try {
    new Script(m[2], { filename: file, lineOffset }); // parses, never runs
  } catch (e) {
    const where = e.stack?.split("\n")[0] ?? file;
    errors.push(`${where}\n${e.name}: ${e.message}`);
  }
}
if (errors.length) {
  console.error("Inline script syntax error in index.html:\n" + errors.join("\n\n"));
  process.exit(2);
}
