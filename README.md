# @sarmkadan/markdown-it-lite

> Fast Markdown to HTML renderer — GFM tables, syntax highlighting, XSS-safe, zero dependencies.

[![npm version](https://img.shields.io/npm/v/@sarmkadan/markdown-it-lite.svg)](https://www.npmjs.com/package/@sarmkadan/markdown-it-lite)
[![license](https://img.shields.io/npm/l/@sarmkadan/markdown-it-lite.svg)](./LICENSE)

## Features

- **Zero dependencies** — pure JavaScript, nothing to install but the package itself
- **GFM support** — tables, strikethrough (`~~text~~`), task lists (`- [x]`)
- **Syntax highlighting** — 15+ languages with `<span class="hl-*">` tokens, bring your own CSS
- **XSS-safe** — all HTML is escaped; dangerous URL schemes (`javascript:`, `vbscript:`, `data:`) are blocked
- **TypeScript** — full `.d.ts` type definitions included
- **Pluggable** — extend via the `.use()` API
- **Node ≥ 14** — no transpilation required

## Install

```bash
npm install @sarmkadan/markdown-it-lite
```

## Quick start

```js
const { md } = require('@sarmkadan/markdown-it-lite');

console.log(md('# Hello **world**'));
// → <h1>Hello <strong>world</strong></h1>
```

## Usage

### One-shot render

```js
const { md, mdInline } = require('@sarmkadan/markdown-it-lite');

// Full document
const html = md(`
# Title

Paragraph with **bold**, *italic*, and ~~strikethrough~~.

\`\`\`js
const greet = name => \`Hello, \${name}!\`;
\`\`\`
`);

// Inline only (no block wrappers)
const snippet = mdInline('Click **here** for [docs](https://example.com).');
```

### Class API

```js
const MarkdownItLite = require('@sarmkadan/markdown-it-lite');

const parser = new MarkdownItLite({
  breaks: true,       // single newlines become <br>
  headerIds: true,    // add id="..." to headings
  linkTarget: '_blank',
});

const html = parser.render(source);
```

### Parse to tokens

```js
const tokens = parser.parse('# Hello\n\nParagraph.');
// [
//   { type: 'heading', depth: 1, text: 'Hello' },
//   { type: 'paragraph', text: 'Paragraph.' }
// ]
```

### Plugin system

```js
const parser = new MarkdownItLite();

parser.use((instance, opts) => {
  instance.setOption('langPrefix', opts.prefix);
}, { prefix: 'code-' });
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `gfm` | `boolean` | `true` | Enable GitHub Flavored Markdown |
| `tables` | `boolean` | `true` | Render GFM tables |
| `breaks` | `boolean` | `false` | Single newline → `<br>` |
| `highlight` | `boolean` | `true` | Syntax-highlight fenced code |
| `langPrefix` | `string` | `"language-"` | CSS class prefix for code blocks |
| `headerIds` | `boolean` | `false` | Add `id` to headings |
| `linkTarget` | `string\|null` | `null` | `target` attr on links |
| `linkRel` | `string` | `"noopener noreferrer"` | `rel` attr on external links |
| `xhtmlOut` | `boolean` | `false` | Use self-closing XHTML tags |

## Markdown support

### Block elements

| Syntax | Output |
| --- | --- |
| `# Heading` … `###### Heading` | `<h1>` … `<h6>` |
| `Heading\n=====` | `<h1>` (setext) |
| `Heading\n-----` | `<h2>` (setext) |
| ` ```lang … ``` ` | `<pre><code class="language-lang">` |
| `    indented` | `<pre><code>` |
| `> quote` | `<blockquote>` |
| `- item` / `* item` / `+ item` | `<ul><li>` |
| `1. item` | `<ol><li>` |
| `- [x] done` / `- [ ] todo` | Task list checkbox |
| `\| col \| col \|` (GFM) | `<table>` |
| `---` / `***` / `___` | `<hr>` |

### Inline elements

| Syntax | Output |
| --- | --- |
| `**bold**` / `__bold__` | `<strong>` |
| `*italic*` / `_italic_` | `<em>` |
| `***bold italic***` | `<strong><em>` |
| `~~strike~~` | `<del>` |
| `` `code` `` | `<code>` |
| `[text](url)` | `<a href="url">` |
| `![alt](src)` | `<img src="src" alt="alt">` |
| `<https://url>` | autolink |
| `\*` | escaped character |

### Syntax highlighting

Supported languages: `javascript` (js, ts, jsx, tsx), `python`, `html`/`xml`, `css`, `bash`/`sh`, `json`, `sql`, `rust`, `go`, `java`, `c`/`cpp`, `ruby`, `php`.

Highlighted tokens use `<span class="hl-TYPE">` where TYPE is one of:

| Class | Meaning |
| --- | --- |
| `hl-kw` | Keyword |
| `hl-str` | String literal |
| `hl-num` | Number literal |
| `hl-cmt` | Comment |
| `hl-fn` | Function name |
| `hl-cls` | Class / type name |
| `hl-builtin` | Built-in identifier |
| `hl-bool` | Boolean / null |
| `hl-attr` | Attribute / decorator |
| `hl-op` | Operator / punctuation |

Example CSS (dark theme):

```css
.hl-kw     { color: #c792ea; }
.hl-str    { color: #c3e88d; }
.hl-num    { color: #f78c6c; }
.hl-cmt    { color: #546e7a; font-style: italic; }
.hl-fn     { color: #82aaff; }
.hl-cls    { color: #ffcb6b; }
.hl-builtin{ color: #89ddff; }
.hl-bool   { color: #ff5370; }
.hl-attr   { color: #f07178; }
```

### Standalone utilities

```js
const {
  escapeHtml,   // escape &, <, >, ", '
  sanitizeUrl,  // block javascript:/vbscript:/data: URLs
  highlight,    // highlight(code, lang) → HTML string
} = require('@sarmkadan/markdown-it-lite');
```

## Security

- All text content is HTML-escaped before output.
- Link and image URLs are checked against a blocklist of dangerous schemes.
- No `eval`, no `Function()`, no dynamic code execution.

## License

[MIT](./LICENSE) © [Vladyslav Zaiets](https://sarmkadan.com)
