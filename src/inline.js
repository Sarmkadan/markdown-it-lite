// =============================================================================
// Author: Vladyslav Zaiets | https://sarmkadan.com
// CTO & Software Architect
// =============================================================================

'use strict';

const { escapeHtml, sanitizeUrl, buildAttrs } = require('./sanitizer');
const { parseHrefTitle } = require('./utils');

// Inline rules ordered by priority — each entry is [regex, handler(match, options) -> string]
const INLINE_RULES = [
  // Escaped character: \*  \_ etc.
  [
    /^\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/,
    m => escapeHtml(m[1]),
  ],
  // Inline code span — backtick(s)
  [
    /^(`+)([\s\S]*?[^`]?)\1(?!`)/,
    m => {
      const inner = m[2].replace(/^\s+|\s+$/g, ' ').replace(/^\s$/, '');
      return `<code>${escapeHtml(inner)}</code>`;
    },
  ],
  // Image  ![alt](url "title")  — allows one level of balanced () in the URL
  [
    /^!\[([^\[\]]*)\]\(((?:[^()]*|\([^()]*\))*)\)/,
    (m, opts) => {
      const { href, title } = parseHrefTitle(m[2]);
      const safeHref = sanitizeUrl(href);
      const a = { src: safeHref, alt: m[1] };
      if (title) a.title = title;
      return `<img${buildAttrs(a)}${opts.xhtmlOut ? ' /' : ''}>`;
    },
  ],
  // Link  [text](url "title")  — allows one level of balanced () in the URL
  [
    /^\[([^\[\]]*(?:\[[^\[\]]*\][^\[\]]*)*)\]\(((?:[^()]*|\([^()]*\))*)\)/,
    (m, opts) => {
      const { href, title } = parseHrefTitle(m[2]);
      const safeHref = sanitizeUrl(href);
      const a = { href: safeHref };
      if (title) a.title = title;
      if (opts.linkTarget) a.target = opts.linkTarget;
      if (opts.linkRel && (opts.linkTarget || safeHref.startsWith('http'))) {
        a.rel = opts.linkRel;
      }
      const inner = parseInline(m[1], opts);
      return `<a${buildAttrs(a)}>${inner}</a>`;
    },
  ],
  // Autolink  <https://example.com>  <user@example.com>
  [
    /^<([a-zA-Z][a-zA-Z\d+\-.]*:[^\s>]+)>/,
    (m, opts) => {
      const href = sanitizeUrl(m[1]);
      return `<a href="${escapeHtml(href)}"${opts.linkRel ? ` rel="${escapeHtml(opts.linkRel)}"` : ''}>${escapeHtml(m[1])}</a>`;
    },
  ],
  // Email autolink  <user@example.com>
  [
    /^<([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)>/,
    m => `<a href="mailto:${escapeHtml(m[1])}">${escapeHtml(m[1])}</a>`,
  ],
  // Strikethrough  ~~text~~
  [
    /^~~([\s\S]*?)~~(?!~)/,
    (m, opts) => `<del>${parseInline(m[1], opts)}</del>`,
  ],
  // Bold + italic  ***text***  or  ___text___
  [
    /^\*{3}([\s\S]*?)\*{3}(?!\*)|^_{3}([\s\S]*?)_{3}(?!_)/,
    (m, opts) => {
      const inner = parseInline(m[1] !== undefined ? m[1] : m[2], opts);
      return `<strong><em>${inner}</em></strong>`;
    },
  ],
  // Bold  **text**  or  __text__
  [
    /^\*{2}([\s\S]*?)\*{2}(?!\*)|^_{2}([\s\S]*?)_{2}(?!_)/,
    (m, opts) => {
      const inner = parseInline(m[1] !== undefined ? m[1] : m[2], opts);
      return `<strong>${inner}</strong>`;
    },
  ],
  // Italic  *text*  or  _text_
  [
    /^\*([\s\S]*?)\*(?!\*)|^_([\s\S]*?)_(?!_)/,
    (m, opts) => {
      const inner = parseInline(m[1] !== undefined ? m[1] : m[2], opts);
      return `<em>${inner}</em>`;
    },
  ],
  // Hard line break:  two spaces + newline  or  backslash + newline
  [
    /^  \n|\\\n/,
    (_, opts) => opts.xhtmlOut ? '<br />\n' : '<br>\n',
  ],
  // Soft line break
  [
    /^\n/,
    (_, opts) => opts.breaks ? (opts.xhtmlOut ? '<br />\n' : '<br>\n') : '\n',
  ],
  // Plain text — greedily consume until a special char
  [
    /^[\s\S]+?(?=[\\<!\[`*_~]|  \n|\\\n|\n|$)/,
    m => escapeHtml(m[0]),
  ],
];

function parseInline(text, options) {
  if (!text) return '';
  let src = text;
  let out = '';

  outer:
  while (src) {
    for (const [re, handler] of INLINE_RULES) {
      const m = re.exec(src);
      if (m) {
        out += handler(m, options);
        src = src.slice(m[0].length);
        continue outer;
      }
    }
    // Fallback: emit one char escaped
    out += escapeHtml(src[0]);
    src = src.slice(1);
  }

  return out;
}

module.exports = { parseInline };
