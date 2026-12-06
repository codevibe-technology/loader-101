#!/usr/bin/env node
// Fails when AI tool attribution or AI tool config shows up in the repository, in commit
// messages or in a pull request description. Codevibe ships clean, human-owned code: the
// person who commits is responsible for every line, and no tool is credited anywhere.
//
// Usage:
//   node scripts/check-attribution.mjs                   files in the working tree
//   node scripts/check-attribution.mjs --commits A..B    commit messages in a range
//   node scripts/check-attribution.mjs --message FILE    one commit message (commit-msg hook)
//   PR_BODY="..." node scripts/check-attribution.mjs --pr-body
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const TOOLS =
  'claude|anthropic|copilot|chatgpt|openai|gpt-?\\d|cursor|codeium|windsurf|gemini|aider|devin|tabnine|cody|amazon q|codewhisperer';

// Lines that credit a tool. Case-insensitive.
const TEXT_PATTERNS = [
  new RegExp(`co-authored-by:.*(${TOOLS})`, 'i'),
  /claude-session:/i,
  /claude\.ai\/code/i,
  new RegExp(`generated (with|by|using) .*(${TOOLS}|\\bai\\b)`, 'i'),
  new RegExp(`(written|created|authored) (with|by|using) .*(${TOOLS})`, 'i'),
  /\u{1F916}/u, // robot emoji used by tool-generated footers
];

// Tool configuration and memory files that must never be committed.
const FORBIDDEN_PATHS = [
  /(^|\/)\.claude(\/|$)/,
  /(^|\/)CLAUDE(\.local)?\.md$/i,
  /(^|\/)AGENTS\.md$/i,
  /(^|\/)\.cursor(\/|$)/,
  /(^|\/)\.cursorrules$/,
  /(^|\/)\.windsurf(rules)?(\/|$)/,
  /(^|\/)\.aider/,
  /(^|\/)\.continue(\/|$)/,
  /(^|\/)\.github\/copilot-instructions\.md$/,
  /(^|\/)GEMINI\.md$/i,
];

// This file and the docs that state the rule necessarily contain the patterns.
const SELF = new Set(['scripts/check-attribution.mjs', '.githooks/commit-msg']);

const problems = [];
const scanText = (label, text) => {
  text.split('\n').forEach((line, i) => {
    if (TEXT_PATTERNS.some((re) => re.test(line)))
      problems.push(`${label}:${i + 1}: ${line.trim()}`);
  });
};
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

const [mode, arg] = process.argv.slice(2);

if (mode === '--commits') {
  for (const sha of git('rev-list', arg).split('\n').filter(Boolean)) {
    scanText(`commit ${sha.slice(0, 8)}`, git('log', '-1', '--format=%B', sha));
  }
} else if (mode === '--message') {
  scanText('commit message', readFileSync(arg, 'utf8'));
} else if (mode === '--pr-body') {
  scanText('PR description', process.env.PR_BODY ?? '');
} else {
  const files = git('ls-files', '-co', '--exclude-standard').split('\n').filter(Boolean);
  for (const f of files) {
    if (FORBIDDEN_PATHS.some((re) => re.test(f)))
      problems.push(`${f}: AI tool configuration must not be committed`);
    if (SELF.has(f) || f === 'CONTRIBUTING.md' || f.endsWith('.lock') || f.endsWith('lock.yaml'))
      continue;
    let text;
    try {
      text = readFileSync(f, 'utf8');
    } catch {
      continue;
    }
    if (text.includes('\u0000')) continue; // binary
    scanText(f, text);
  }
}

if (problems.length) {
  console.error(
    'AI attribution or AI tool files found. Remove them (see CONTRIBUTING.md, "No AI attribution"):',
  );
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log('No AI attribution found.');
