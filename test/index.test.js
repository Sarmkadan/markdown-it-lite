// =============================================================================
// Author: Vladyslav Zaiets | https://sarmkadan.com
// CTO & Software Architect
// =============================================================================

'use strict';

const MarkdownItLite = require('..');
const { md, mdInline, escapeHtml, sanitizeUrl, highlight } = require('..');

let passed = 0;
let failed = 0;

function assert(label, actual, expected) {
  if (actual === expected) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.error(`  ✗ ${label}`);
    console.error(`    expected: ${JSON.stringify(expected)}`);
    console.error(`    actual:   ${JSON.stringify(actual)}`);
    failed++;
  }
}

function assertContains(label, actual, needle) {
  if (typeof actual === 'string' && actual.includes(needle)) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.error(`  ✗ ${label}`);
    console.error(`    expected to contain: ${JSON.stringify(needle)}`);
    console.error(`    actual: ${JSON.stringify(actual)}`);
    failed++;
  }
}

function section(name) {
  console.log(`\n── ${name} ──`);
}

// ─── headings ────────────────────────────────────────────────────────────────
section('Headings');
assert('h1 ATX', md('# Hello'), '<h1>Hello</h1>\n');
assert('h2 ATX', md('## World'), '<h2>World</h2>\n');
assert('h6 ATX', md('###### Six'), '<h6>Six</h6>\n');
assert('h1 setext', md('Hello\n====='), '<h1>Hello</h1>\n');
assert('h2 setext', md('World\n-----'), '<h2>World</h2>\n');
assertContains('heading with inline', md('# **Bold** title'), '<strong>Bold</strong>');

// ─── inline ───────────────────────────────────────────────────────────────────
section('Inline');
assert('bold **', mdInline('**bold**'), '<strong>bold</strong>');
assert('bold __', mdInline('__bold__'), '<strong>bold</strong>');
assert('italic *', mdInline('*italic*'), '<em>italic</em>');
assert('italic _', mdInline('_italic_'), '<em>italic</em>');
assert('bold+italic', mdInline('***both***'), '<strong><em>both</em></strong>');
assert('strikethrough', mdInline('~~del~~'), '<del>del</del>');
assert('code span', mdInline('`code`'), '<code>code</code>');
assertContains('link', mdInline('[text](https://example.com)'), '<a href="https://example.com"');
assertContains('image', mdInline('![alt](img.png)'), '<img src="img.png" alt="alt"');
assert('escaped char', mdInline('\\*'), '*');

// ─── XSS safety ───────────────────────────────────────────────────────────────
section('XSS Safety');
assert('sanitizeUrl blocks javascript', sanitizeUrl('javascript:alert(1)'), '#');
assert('sanitizeUrl blocks vbscript', sanitizeUrl('vbscript:alert(1)'), '#');
assert('sanitizeUrl blocks data uri', sanitizeUrl('data:text/html,<script>alert(1)</script>'), '#');
assert('sanitizeUrl allows https', sanitizeUrl('https://example.com'), 'https://example.com');
assert('sanitizeUrl allows relative', sanitizeUrl('/path/to/page'), '/path/to/page');
assertContains('link xss blocked', mdInline('[x](javascript:alert(1))'), 'href="#"');
assertContains('escapeHtml ampersand', escapeHtml('A & B'), '&amp;');
assertContains('escapeHtml script tag', escapeHtml('<script>'), '&lt;script&gt;');

// ─── paragraphs ───────────────────────────────────────────────────────────────
section('Paragraphs');
assert('simple paragraph', md('Hello world'), '<p>Hello world</p>\n');
assertContains('two paragraphs', md('P1\n\nP2'), '<p>P1</p>');
assertContains('two paragraphs second', md('P1\n\nP2'), '<p>P2</p>');

// ─── code blocks ──────────────────────────────────────────────────────────────
section('Code Blocks');
assertContains('fenced code', md('```js\nconst x = 1;\n```'), '<pre><code');
assertContains('fenced code lang class', md('```js\nconst x = 1;\n```'), 'class="language-js"');
assertContains('fenced code highlighting', md('```js\nconst x = 1;\n```'), 'hl-kw');
assertContains('indented code', md('    hello code'), '<pre><code>');
assert('code xss safe', md('```\n<script>alert(1)</script>\n```'),
  '<pre><code>&lt;script&gt;alert(1)&lt;/script&gt;</code></pre>\n');

// ─── lists ────────────────────────────────────────────────────────────────────
section('Lists');
assertContains('unordered list', md('- foo\n- bar'), '<ul>');
assertContains('unordered item', md('- foo\n- bar'), '<li>foo</li>');
assertContains('ordered list', md('1. first\n2. second'), '<ol>');
assertContains('ordered item', md('1. first\n2. second'), '<li>first</li>');
assertContains('task list checked', md('- [x] done'), 'checked');
assertContains('task list unchecked', md('- [ ] todo'), 'type="checkbox"');

// ─── blockquote ───────────────────────────────────────────────────────────────
section('Blockquote');
assertContains('blockquote', md('> hello'), '<blockquote>');
assertContains('blockquote content', md('> hello'), '<p>hello</p>');

// ─── horizontal rule ─────────────────────────────────────────────────────────
section('HR');
assert('hr dashes', md('---'), '<hr>\n');
assert('hr stars', md('***'), '<hr>\n');
assert('hr underscores', md('___'), '<hr>\n');

// ─── GFM tables ───────────────────────────────────────────────────────────────
section('GFM Tables');
const tableSource = `| Name | Age |
| ---- | --- |
| Alice | 30 |
| Bob | 25 |`;
assertContains('table element', md(tableSource), '<table>');
assertContains('table header', md(tableSource), '<th>Name</th>');
assertContains('table cell', md(tableSource), '<td>Alice</td>');

const alignTable = `| Left | Center | Right |
| :--- | :----: | ----: |
| a    |   b    |     c |`;
assertContains('left align', md(alignTable), 'text-align:left');
assertContains('center align', md(alignTable), 'text-align:center');
assertContains('right align', md(alignTable), 'text-align:right');

// ─── syntax highlighting ──────────────────────────────────────────────────────
section('Syntax Highlighting');
assertContains('js keyword', highlight('const x = 1;', 'js'), 'hl-kw');
assertContains('js string', highlight('"hello"', 'js'), 'hl-str');
assertContains('js number', highlight('42', 'js'), 'hl-num');
assertContains('js comment', highlight('// note', 'js'), 'hl-cmt');
assertContains('python keyword', highlight('def foo():', 'python'), 'hl-kw');
assertContains('unknown lang escapes', highlight('<b>raw</b>', 'brainfuck'), '&lt;b&gt;');

// ─── class API ────────────────────────────────────────────────────────────────
section('Class API');
const parser = new MarkdownItLite({ headerIds: true });
assertContains('headerIds', parser.render('# Hello'), 'id="hello"');

const xhtmlParser = new MarkdownItLite({ xhtmlOut: true });
assert('xhtml hr', xhtmlParser.render('---'), '<hr />\n');

const tokens = new MarkdownItLite().parse('# Hi\n\nPara');
assert('parse returns array', Array.isArray(tokens), true);
assert('parse heading type', tokens[0].type, 'heading');
assert('parse heading depth', tokens[0].depth, 1);
assert('parse paragraph type', tokens[1].type, 'paragraph');

// ─── plugin API ───────────────────────────────────────────────────────────────
section('Plugin API');
const pluginParser = new MarkdownItLite();
pluginParser.use((instance, opts) => {
  instance.setOption('langPrefix', opts.prefix);
}, { prefix: 'code-' });
assertContains('plugin sets option', pluginParser.render('```js\nvar x;\n```'), 'class="code-js"');

// ─── summary ─────────────────────────────────────────────────────────────────
console.log(`\n${'─'.repeat(40)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
