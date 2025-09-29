// =============================================================================
// Author: Vladyslav Zaiets | https://sarmkadan.com
// CTO & Software Architect
// =============================================================================

'use strict';

const { escapeHtml, buildAttrs } = require('./sanitizer');
const { parseInline } = require('./inline');
const { highlight } = require('./highlighter');

// ─── token renderers ────────────────────────────────────────────────────────

function renderHeading(token, options) {
  const id = options.headerIds
    ? ` id="${escapeHtml(slugify(token.text))}"`
    : '';
  const inner = parseInline(token.text, options);
  return `<h${token.depth}${id}>${inner}</h${token.depth}>\n`;
}

function renderParagraph(token, options) {
  return `<p>${parseInline(token.text.trim(), options)}</p>\n`;
}

function renderHr(_, options) {
  return options.xhtmlOut ? '<hr />\n' : '<hr>\n';
}

function renderCodeblock(token, options) {
  const langClass = token.lang
    ? ` class="${escapeHtml(options.langPrefix + token.lang)}"`
    : '';
  let code;
  if (options.highlight && token.lang) {
    const highlighted = highlight(token.code, token.lang);
    // highlight() returns already-escaped HTML
    code = highlighted;
  } else {
    code = escapeHtml(token.code);
  }
  return `<pre><code${langClass}>${code}</code></pre>\n`;
}

function renderBlockquote(token, options) {
  return `<blockquote>\n${render(token.tokens, options)}</blockquote>\n`;
}

function renderList(token, options) {
  const tag = token.ordered ? 'ol' : 'ul';
  const startAttr = token.ordered && token.start !== 1
    ? ` start="${token.start}"`
    : '';
  const items = token.items.map(item => renderListItem(item, token.loose, options)).join('');
  return `<${tag}${startAttr}>\n${items}</${tag}>\n`;
}

function renderListItem(item, loose, options) {
  let content;

  // Task list checkbox
  let checkbox = '';
  if (item.checked !== null && item.checked !== undefined) {
    const attrs = buildAttrs({
      type: 'checkbox',
      disabled: true,
      checked: item.checked || false,
    });
    checkbox = `<input${attrs}> `;
  }

  if (item.tokens && item.tokens.length > 0) {
    content = render(item.tokens, options);
  } else if (loose) {
    content = `<p>${parseInline(item.text, options)}</p>\n`;
  } else {
    content = parseInline(item.text, options);
  }

  return `<li>${checkbox}${content}</li>\n`;
}

function renderTable(token, options) {
  const head = token.header.map((cell, idx) => {
    const alignAttr = token.align[idx] ? ` style="text-align:${token.align[idx]}"` : '';
    return `<th${alignAttr}>${parseInline(cell, options)}</th>`;
  }).join('');

  const bodyRows = token.rows.map(row => {
    const cells = row.map((cell, idx) => {
      const alignAttr = token.align[idx] ? ` style="text-align:${token.align[idx]}"` : '';
      return `<td${alignAttr}>${parseInline(cell, options)}</td>`;
    }).join('');
    return `<tr>${cells}</tr>\n`;
  }).join('');

  return `<table>\n<thead>\n<tr>${head}</tr>\n</thead>\n<tbody>\n${bodyRows}</tbody>\n</table>\n`;
}

// ─── main render ─────────────────────────────────────────────────────────────

function render(tokens, options) {
  let out = '';
  for (const token of tokens) {
    switch (token.type) {
      case 'heading':    out += renderHeading(token, options);    break;
      case 'paragraph':  out += renderParagraph(token, options);  break;
      case 'hr':         out += renderHr(token, options);         break;
      case 'codeblock':  out += renderCodeblock(token, options);  break;
      case 'blockquote': out += renderBlockquote(token, options); break;
      case 'list':       out += renderList(token, options);       break;
      case 'table':      out += renderTable(token, options);      break;
      default:
        // Unknown token — render text content if present
        if (token.text) out += `<p>${escapeHtml(token.text)}</p>\n`;
    }
  }
  return out;
}

// ─── utilities ───────────────────────────────────────────────────────────────

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

module.exports = { render, slugify };
