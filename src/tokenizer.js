// =============================================================================
// Author: Vladyslav Zaiets | https://sarmkadan.com
// CTO & Software Architect
// =============================================================================

'use strict';

const { normalizeNewlines, isBlank, leadingSpaces, stripIndent, trimRight, splitTableRow } = require('./utils');

// ─── helpers ────────────────────────────────────────────────────────────────

function isListMarker(line) {
  return /^[ \t]{0,3}([*\-+])\s/.test(line) || /^[ \t]{0,3}\d+[.)]\s/.test(line);
}

function isBlockStart(line, options) {
  if (/^[ \t]{0,3}#{1,6}(?:\s|$)/.test(line)) return true;   // ATX heading
  if (/^[ \t]{0,3}(?:[-*_][ \t]*){3,}$/.test(line)) return true; // HR
  if (/^[ \t]{0,3}>/.test(line)) return true;                 // blockquote
  if (isListMarker(line)) return true;                         // list
  if (/^[ \t]{0,3}(?:`{3,}|~{3,})/.test(line)) return true;  // fenced code
  if (/^ {4,}/.test(line)) return true;                       // indented code
  return false;
}

// ─── fenced code block ──────────────────────────────────────────────────────

function parseFencedCode(lines, start, n) {
  const line = lines[start];
  const m = line.match(/^([ \t]{0,3})(```+|~~~+)\s*(.*)$/);
  if (!m) return null;

  const fence = m[2];
  const fenceChar = fence[0];
  const fenceLen = fence.length;
  const lang = m[3].trim().split(/\s+/)[0] || '';
  const baseIndent = leadingSpaces(m[1] || '');
  const codeLines = [];
  let i = start + 1;

  while (i < n) {
    const l = lines[i];
    const closing = l.match(/^[ \t]{0,3}(`{3,}|~{3,})\s*$/);
    if (closing && closing[1][0] === fenceChar && closing[1].length >= fenceLen) {
      i++;
      break;
    }
    codeLines.push(baseIndent > 0 ? stripIndent(l, baseIndent) : l);
    i++;
  }

  return {
    token: { type: 'codeblock', lang, code: codeLines.join('\n') },
    end: i,
  };
}

// ─── indented code block ────────────────────────────────────────────────────

function parseIndentedCode(lines, start, n) {
  if (leadingSpaces(lines[start]) < 4) return null;
  const codeLines = [];
  let i = start;

  while (i < n) {
    const l = lines[i];
    if (isBlank(l)) {
      codeLines.push('');
      i++;
      continue;
    }
    if (leadingSpaces(l) < 4) break;
    codeLines.push(l.slice(4));
    i++;
  }

  // Trim trailing blank lines
  while (codeLines.length && isBlank(codeLines[codeLines.length - 1])) codeLines.pop();

  if (codeLines.length === 0) return null;
  return { token: { type: 'codeblock', lang: '', code: codeLines.join('\n') }, end: i };
}

// ─── ATX heading ────────────────────────────────────────────────────────────

function parseAtxHeading(line) {
  const m = line.match(/^[ \t]{0,3}(#{1,6})(?:\s+(.*?))?\s*(?:#+\s*)?$/);
  if (!m) return null;
  return { type: 'heading', depth: m[1].length, text: (m[2] || '').trim() };
}

// ─── thematic break (HR) ────────────────────────────────────────────────────

function parseHr(line) {
  if (/^[ \t]{0,3}(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(line)) {
    return { type: 'hr' };
  }
  return null;
}

// ─── blockquote ─────────────────────────────────────────────────────────────

function parseBlockquote(lines, start, n, options) {
  if (!/^[ \t]{0,3}>/.test(lines[start])) return null;
  const qLines = [];
  let i = start;

  while (i < n) {
    const l = lines[i];
    if (isBlank(l)) {
      // Blockquote ends at blank line
      break;
    }
    if (/^[ \t]{0,3}>/.test(l)) {
      qLines.push(l.replace(/^[ \t]{0,3}>[ \t]?/, ''));
      i++;
    } else {
      // Lazy continuation
      qLines.push(l);
      i++;
    }
  }

  const innerTokens = tokenize(qLines.join('\n'), options);
  return { token: { type: 'blockquote', tokens: innerTokens }, end: i };
}

// ─── list ────────────────────────────────────────────────────────────────────

function parseList(lines, start, n, options) {
  const firstLine = lines[start];
  const bulletM = firstLine.match(/^([ \t]{0,3})([*\-+])(\s+)(.*)/);
  const orderedM = firstLine.match(/^([ \t]{0,3})(\d+)([.)]\s+)(.*)/);
  if (!bulletM && !orderedM) return null;

  const ordered = !!orderedM;
  const baseIndent = ordered ? orderedM[1].length : bulletM[1].length;
  const markerWidth = ordered
    ? orderedM[2].length + orderedM[3].length
    : bulletM[2].length + bulletM[3].length;
  const contentIndent = baseIndent + markerWidth;
  const startNum = ordered ? parseInt(orderedM[2], 10) : 1;

  const items = [];
  let isLoose = false;
  let hadBlankBefore = false;
  let i = start;

  while (i < n) {
    const line = lines[i];

    if (isBlank(line)) {
      hadBlankBefore = true;
      i++;
      continue;
    }

    // Check if this line starts a new list item at same indent level
    let itemText;
    if (ordered) {
      const m = line.match(new RegExp(`^[ \\t]{${baseIndent},${baseIndent}}\\d+[.)]\\s+(.*)`));
      if (m && leadingSpaces(line) === baseIndent) {
        itemText = m[1];
      }
    } else {
      const m = line.match(new RegExp(`^[ \\t]{${baseIndent},${baseIndent}}[*\\-+]\\s+(.*)`));
      if (m && leadingSpaces(line) === baseIndent) {
        itemText = m[1];
      }
    }

    if (itemText !== undefined) {
      if (items.length > 0 && hadBlankBefore) isLoose = true;
      items.push({ lines: [itemText], blank: hadBlankBefore });
      hadBlankBefore = false;
      i++;
    } else if (items.length > 0 && leadingSpaces(line) >= contentIndent) {
      // Continuation line
      items[items.length - 1].lines.push(stripIndent(line, contentIndent));
      hadBlankBefore = false;
      i++;
    } else if (items.length > 0 && !isBlank(line) && leadingSpaces(line) > baseIndent) {
      // Indented continuation
      items[items.length - 1].lines.push(stripIndent(line, contentIndent));
      i++;
    } else {
      break;
    }
  }

  if (items.length === 0) return null;

  const listItems = items.map(item => {
    let text = item.lines.join('\n');
    let checked = null;

    const taskM = text.match(/^\[([x ])\]\s+([\s\S]*)/i);
    if (taskM) {
      checked = taskM[1].toLowerCase() === 'x';
      text = taskM[2];
    }

    // If item contains block-level content, tokenize recursively
    let tokens = null;
    if (/\n/.test(text) || isLoose) {
      tokens = tokenize(text, options);
    }

    return { text, tokens, checked };
  });

  return {
    token: { type: 'list', ordered, start: startNum, loose: isLoose, items: listItems },
    end: i,
  };
}

// ─── GFM table ───────────────────────────────────────────────────────────────

function parseTable(lines, start, n) {
  const headerLine = lines[start];
  if (!headerLine.includes('|')) return null;

  const sepLine = start + 1 < n ? lines[start + 1] : null;
  if (!sepLine) return null;
  if (!/^[\s|:\-]+$/.test(sepLine) || !sepLine.includes('|')) return null;
  // Separator must have at least one --- cell
  if (!/\-{1,}/.test(sepLine)) return null;

  const alignCells = splitTableRow(sepLine);
  const align = alignCells.map(c => {
    const t = c.trim();
    if (/^:-+:$/.test(t)) return 'center';
    if (/^:-+$/.test(t)) return 'left';
    if (/^-+:$/.test(t)) return 'right';
    return null;
  });

  const header = splitTableRow(headerLine);
  if (header.length !== align.length) return null;

  const rows = [];
  let i = start + 2;

  while (i < n && !isBlank(lines[i])) {
    const l = lines[i];
    if (!l.includes('|') && !l.trim()) break;
    rows.push(splitTableRow(l));
    i++;
  }

  return {
    token: { type: 'table', header, align, rows },
    end: i,
  };
}

// ─── paragraph / setext heading ─────────────────────────────────────────────

function parseParagraph(lines, start, n, options) {
  const textLines = [];
  let i = start;

  while (i < n) {
    const line = lines[i];

    if (isBlank(line)) break;

    // Setext heading check — must happen BEFORE we decide to stop
    if (textLines.length > 0 && i + 1 <= n) {
      // Check current line as potential setext underline for what we've collected
    }

    textLines.push(trimRight(line));

    // After appending, check if next line is setext underline
    const nextLine = i + 1 < n ? lines[i + 1] : null;
    if (nextLine !== null) {
      if (/^=+[ \t]*$/.test(nextLine)) {
        return {
          token: { type: 'heading', depth: 1, text: textLines.join('\n').trim() },
          end: i + 2,
        };
      }
      if (/^-{2,}[ \t]*$/.test(nextLine)) {
        return {
          token: { type: 'heading', depth: 2, text: textLines.join('\n').trim() },
          end: i + 2,
        };
      }
    }

    i++;

    // Stop if next line starts a block element (but don't stop for lazy continuation)
    if (i < n && !isBlank(lines[i]) && isBlockStart(lines[i], options)) break;
  }

  return {
    token: { type: 'paragraph', text: textLines.join('\n') },
    end: i,
  };
}

// ─── main tokenizer ──────────────────────────────────────────────────────────

function tokenize(input, options) {
  const src = normalizeNewlines(input);
  const lines = src.split('\n');
  const n = lines.length;
  const tokens = [];
  let i = 0;

  while (i < n) {
    if (isBlank(lines[i])) { i++; continue; }

    let result;

    // 1. Fenced code block
    if ((result = parseFencedCode(lines, i, n))) {
      tokens.push(result.token); i = result.end; continue;
    }

    // 2. ATX heading
    const atx = parseAtxHeading(lines[i]);
    if (atx) { tokens.push(atx); i++; continue; }

    // 3. HR  — must come BEFORE setext/paragraph to avoid consuming ---
    const hr = parseHr(lines[i]);
    if (hr) { tokens.push(hr); i++; continue; }

    // 4. Blockquote
    if ((result = parseBlockquote(lines, i, n, options))) {
      tokens.push(result.token); i = result.end; continue;
    }

    // 5. List
    if ((result = parseList(lines, i, n, options))) {
      tokens.push(result.token); i = result.end; continue;
    }

    // 6. Indented code block
    if ((result = parseIndentedCode(lines, i, n))) {
      tokens.push(result.token); i = result.end; continue;
    }

    // 7. GFM table (only when tables option is enabled)
    if (options.tables && (result = parseTable(lines, i, n))) {
      tokens.push(result.token); i = result.end; continue;
    }

    // 8. Paragraph / setext heading (catch-all)
    result = parseParagraph(lines, i, n, options);
    tokens.push(result.token);
    i = result.end;
  }

  return tokens;
}

module.exports = { tokenize };
