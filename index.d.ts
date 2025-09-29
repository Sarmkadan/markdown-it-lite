// =============================================================================
// Author: Vladyslav Zaiets | https://sarmkadan.com
// CTO & Software Architect
// =============================================================================

export interface Options {
  /** Enable GitHub Flavored Markdown extensions. Default: true */
  gfm?: boolean;
  /** Render GFM tables. Default: true */
  tables?: boolean;
  /** Convert single newlines to <br>. Default: false */
  breaks?: boolean;
  /** Sanitize output. Default: true */
  sanitize?: boolean;
  /** Syntax-highlight fenced code blocks. Default: true */
  highlight?: boolean;
  /** CSS class prefix for highlighted token spans. Default: "language-" */
  langPrefix?: string;
  /** Add id attributes to headings. Default: false */
  headerIds?: boolean;
  /** Force target attribute on links. Default: null */
  linkTarget?: string | null;
  /** rel attribute for external links. Default: "noopener noreferrer" */
  linkRel?: string;
  /** Use XHTML self-closing tags. Default: false */
  xhtmlOut?: boolean;
}

export type PluginFn = (instance: MarkdownItLite, ...args: any[]) => void;

export interface Token {
  type: 'heading' | 'paragraph' | 'hr' | 'codeblock' | 'blockquote' | 'list' | 'table';
  [key: string]: any;
}

export declare class MarkdownItLite {
  options: Required<Options>;

  constructor(options?: Options);

  /** Set a single option. Chainable. */
  setOption<K extends keyof Options>(key: K, value: Options[K]): this;

  /** Register a plugin. Chainable. */
  use(plugin: PluginFn, ...args: any[]): this;

  /** Render full Markdown document to HTML. */
  render(markdown: string): string;

  /** Render inline Markdown to HTML (no block wrappers). */
  renderInline(markdown: string): string;

  /** Parse Markdown to token array without rendering. */
  parse(markdown: string): Token[];
}

/** One-shot render: Markdown → HTML. */
export declare function md(text: string, options?: Options): string;

/** One-shot inline render: inline Markdown → HTML. */
export declare function mdInline(text: string, options?: Options): string;

/** Escape HTML special characters. */
export declare function escapeHtml(str: string): string;

/** Sanitize a URL — blocks javascript:, vbscript:, data: schemes. */
export declare function sanitizeUrl(url: string): string;

/**
 * Apply syntax highlighting to code.
 * Returns an HTML string with `<span class="hl-*">` tokens.
 * Returns escaped plain text if the language is unknown.
 */
export declare function highlight(code: string, lang: string): string;

export default MarkdownItLite;
