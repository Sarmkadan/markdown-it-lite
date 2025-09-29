// =============================================================================
// Author: Vladyslav Zaiets | https://sarmkadan.com
// CTO & Software Architect
// =============================================================================

'use strict';

const { tokenize } = require('./src/tokenizer');
const { parseInline } = require('./src/inline');
const { render } = require('./src/renderer');
const { escapeHtml, sanitizeUrl } = require('./src/sanitizer');
const { highlight } = require('./src/highlighter');

// ─── defaults ────────────────────────────────────────────────────────────────

const DEFAULT_OPTIONS = {
  /** Enable GitHub Flavored Markdown extensions (tables, strikethrough, task lists) */
  gfm: true,
  /** Render GFM tables */
  tables: true,
  /** Convert single newlines inside paragraphs to <br> */
  breaks: false,
  /** Apply XSS sanitization to all output (always on for URLs) */
  sanitize: true,
  /** Apply syntax highlighting to fenced code blocks */
  highlight: true,
  /** CSS class prefix for highlighted tokens */
  langPrefix: 'language-',
  /** Add id attributes to headings (uses slugified text) */
  headerIds: false,
  /** Force target attribute on all links (e.g. "_blank") */
  linkTarget: null,
  /** rel attribute for external links */
  linkRel: 'noopener noreferrer',
  /** Use self-closing XHTML tags (<br /> instead of <br>) */
  xhtmlOut: false,
};

// ─── MarkdownItLite class ─────────────────────────────────────────────────────

class MarkdownItLite {
  /**
   * @param {Partial<typeof DEFAULT_OPTIONS>} options
   */
  constructor(options = {}) {
    this.options = Object.assign({}, DEFAULT_OPTIONS, options);
    this._plugins = [];
  }

  /**
   * Set a single option.
   * @param {string} key
   * @param {*} value
   * @returns {this}
   */
  setOption(key, value) {
    this.options[key] = value;
    return this;
  }

  /**
   * Register a plugin function.
   * Plugin receives (instance, ...args) and may mutate options or extend rules.
   * @param {Function} plugin
   * @param {...*} args
   * @returns {this}
   */
  use(plugin, ...args) {
    if (typeof plugin !== 'function') throw new TypeError('plugin must be a function');
    plugin(this, ...args);
    this._plugins.push([plugin, args]);
    return this;
  }

  /**
   * Render a full Markdown document to an HTML string.
   * @param {string} markdown
   * @returns {string}
   */
  render(markdown) {
    if (typeof markdown !== 'string') throw new TypeError('markdown must be a string');
    const tokens = tokenize(markdown, this.options);
    return render(tokens, this.options);
  }

  /**
   * Render a single line of inline Markdown (no block wrapping).
   * @param {string} markdown
   * @returns {string}
   */
  renderInline(markdown) {
    if (typeof markdown !== 'string') throw new TypeError('markdown must be a string');
    return parseInline(markdown, this.options);
  }

  /**
   * Tokenize markdown into an AST-like token array without rendering.
   * Useful for custom renderers or analysis.
   * @param {string} markdown
   * @returns {Array}
   */
  parse(markdown) {
    if (typeof markdown !== 'string') throw new TypeError('markdown must be a string');
    return tokenize(markdown, this.options);
  }
}

// ─── convenience API ─────────────────────────────────────────────────────────

/**
 * One-shot render: convert Markdown to HTML.
 *
 * @example
 * const { md } = require('@sarmkadan/markdown-it-lite');
 * const html = md('# Hello **world**');
 *
 * @param {string} text   Markdown source
 * @param {object} [options]
 * @returns {string}      HTML string
 */
function md(text, options = {}) {
  return new MarkdownItLite(options).render(text);
}

/**
 * One-shot inline render (no block wrapping).
 *
 * @param {string} text
 * @param {object} [options]
 * @returns {string}
 */
function mdInline(text, options = {}) {
  return new MarkdownItLite(options).renderInline(text);
}

// ─── exports ──────────────────────────────────────────────────────────────────

module.exports = MarkdownItLite;
module.exports.default = MarkdownItLite;
module.exports.MarkdownItLite = MarkdownItLite;
module.exports.md = md;
module.exports.mdInline = mdInline;
module.exports.escapeHtml = escapeHtml;
module.exports.sanitizeUrl = sanitizeUrl;
module.exports.highlight = highlight;
