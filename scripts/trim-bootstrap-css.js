#!/usr/bin/env node
/**
 * Build a trimmed copy of Bootstrap CSS that keeps only the rules the app can use.
 *
 * Safe rules:
 * - Rules with no class selector (element resets, :root variables, @keyframes, etc.) are always kept.
 * - A rule with class selectors is kept when at least one selector in its selector list only
 *   uses class names that appear in the app source or in globals.css.
 * - Anything else can never match an element in the app and is removed.
 *
 * Run: node scripts/trim-bootstrap-css.js
 */
const fs = require('fs');
const path = require('path');
const postcss = require('postcss');

const rootDir = path.resolve(__dirname, '..');
const bootstrapPath = path.join(
  rootDir,
  'node_modules/bootstrap/dist/css/bootstrap.min.css'
);
const outputPath = path.join(rootDir, 'src/styles/bootstrap-trimmed.css');

function walkFiles(dir, extensions, result = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, extensions, result);
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      result.push(full);
    }
  }
  return result;
}

/** Collect all tokens that look like CSS class names from source and global CSS. */
function collectSourceCandidates() {
  const files = [
    ...walkFiles(path.join(rootDir, 'src'), ['.ts', '.tsx', '.css']),
  ];
  const candidates = new Set();
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const token of text.split(/[^A-Za-z0-9_-]+/)) {
      if (token) candidates.add(token);
    }
  }
  return candidates;
}

/** Return class names in a single CSS selector, skipping quoted strings and attribute values. */
function extractSelectorClasses(selector) {
  const classes = [];
  let i = 0;
  let bracketDepth = 0;
  let quote = null;
  while (i < selector.length) {
    const ch = selector[i];
    if (quote) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i++;
      continue;
    }
    if (ch === '[') bracketDepth++;
    if (ch === ']' && bracketDepth > 0) bracketDepth--;
    if (ch === '.' && bracketDepth === 0) {
      let j = i + 1;
      let name = '';
      while (j < selector.length && /[A-Za-z0-9_-]/.test(selector[j])) {
        name += selector[j];
        j++;
      }
      if (name) {
        classes.push(name);
        i = j;
        continue;
      }
    }
    i++;
  }
  return classes;
}

function splitSelectorList(selector) {
  const parts = [];
  let current = '';
  let bracketDepth = 0;
  let parenDepth = 0;
  let quote = null;
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (quote) {
      current += ch;
      if (ch === '\\' && i + 1 < selector.length) {
        current += selector[++i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '[') {
      bracketDepth++;
      current += ch;
    } else if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      current += ch;
    } else if (ch === '(') {
      parenDepth++;
      current += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      current += ch;
    } else if (ch === ',' && bracketDepth === 0 && parenDepth === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function isRuleKept(selector, usedClasses, bootClasses) {
  const selectors = splitSelectorList(selector);
  for (const single of selectors) {
    const classes = extractSelectorClasses(single);
    if (classes.length === 0) return true;
    // Every class must be either found in the app source, or not exist in Bootstrap at all
    // (unknown classes never match a Bootstrap rule; keep only if every real Bootstrap class is used).
    const bootstrapClasses = classes.filter((c) => bootClasses.has(c));
    if (bootstrapClasses.length === 0) return true;
    if (bootstrapClasses.every((c) => usedClasses.has(c))) return true;
  }
  return false;
}

/** Collect all class names defined anywhere in the Bootstrap CSS. */
function collectBootstrapClasses(cssRoot) {
  const classes = new Set();
  cssRoot.walkRules((rule) => {
    if (rule.parent && rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) {
      return;
    }
    for (const single of splitSelectorList(rule.selector)) {
      for (const cls of extractSelectorClasses(single)) classes.add(cls);
    }
  });
  return classes;
}

function filterContainer(container, usedClasses, bootClasses, removed) {
  for (const node of [...container.nodes || []]) {
    if (node.type === 'rule') {
      if (!isRuleKept(node.selector, usedClasses, bootClasses)) {
        node.remove();
        removed.ruleCount++;
      }
    } else if (node.type === 'atrule') {
      if (node.nodes && node.nodes.length > 0 && !/keyframes$/i.test(node.name)) {
        filterContainer(node, usedClasses, bootClasses, removed);
        if (!node.nodes || node.nodes.length === 0) {
          node.remove();
          removed.emptyAtRuleCount++;
        }
      } else {
        // Keep standalone at-rules such as @keyframes, @import, @charset.
        removed.keptAtRuleCount++;
      }
    }
  }
}

function main() {
  const css = fs.readFileSync(bootstrapPath, 'utf8');
  const root = postcss.parse(css);
  const candidates = collectSourceCandidates();
  const bootClasses = collectBootstrapClasses(root);
  const usedClasses = new Set([...bootClasses].filter((c) => candidates.has(c)));

  const removed = { ruleCount: 0, emptyAtRuleCount: 0, keptAtRuleCount: 0 };
  filterContainer(root, usedClasses, bootClasses, removed);

  const output = root.toString();
  fs.writeFileSync(outputPath, output);
  console.log(
    `Bootstrap CSS trimmed: ${css.length} -> ${output.length} bytes; ` +
      `${usedClasses.size} of ${bootClasses.size} class names kept; ` +
      `${removed.ruleCount} rules removed.`
  );
  console.log(`Wrote ${path.relative(rootDir, outputPath)}`);
}

main();
