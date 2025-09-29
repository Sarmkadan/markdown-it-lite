// =============================================================================
// Author: Vladyslav Zaiets | https://sarmkadan.com
// CTO & Software Architect
// =============================================================================

'use strict';

const normalizeNewlines = s => s.replace(/\r\n|\r/g, '\n');
const isBlank = line => /^\s*$/.test(line);
const leadingSpaces = line => (line.match(/^( *)/) || ['', ''])[1].length;
const trimRight = s => s.replace(/[ \t]+$/, '');

function stripIndent(line, n) {
  let i = 0;
  while (i < n && i < line.length && line[i] === ' ') i++;
  return line.slice(i);
}

function splitTableRow(line) {
  return line.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
}

function parseHrefTitle(raw) {
  const s = raw.trim();
  const m = s.match(/^(<[^>]*>|[^\s"'(]*)(?:\s+"([^"]*)"|\s+'([^']*)'|\s+\(([^)]*)\))?\s*$/);
  if (!m) return { href: s, title: undefined };
  const href = m[1].replace(/^<|>$/g, '');
  const title = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
  return { href, title };
}

module.exports = { normalizeNewlines, isBlank, leadingSpaces, stripIndent, trimRight, splitTableRow, parseHrefTitle };
