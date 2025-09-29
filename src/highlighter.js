// =============================================================================
// Author: Vladyslav Zaiets | https://sarmkadan.com
// CTO & Software Architect
// =============================================================================

'use strict';

const { escapeHtml } = require('./sanitizer');

function rules(defs) {
  return defs.map(([type, re]) => ({ type, re }));
}

const LANGS = {
  javascript: rules([
    ['cmt', /^\/\/[^\n]*/],
    ['cmt', /^\/\*[\s\S]*?\*\//],
    ['str', /^`(?:[^`\\]|\\.|\$\{[^}]*\})*`/],
    ['str', /^"(?:[^"\\]|\\.)*"/],
    ['str', /^'(?:[^'\\]|\\.)*'/],
    ['num', /^0[xX][0-9a-fA-F_]+n?|0[bB][01_]+n?|0[oO][0-7_]+n?|\d[\d_]*\.?[\d_]*(?:[eE][+-]?[\d_]+)?n?/],
    ['kw',  /^\b(?:async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|finally|for|from|function|get|if|import|in|instanceof|let|new|of|return|set|static|super|switch|this|throw|try|typeof|var|void|while|with|yield|abstract|declare|enum|implements|interface|module|namespace|override|private|protected|public|readonly|type)\b/],
    ['bool', /^\b(?:true|false|null|undefined|NaN|Infinity)\b/],
    ['builtin', /^\b(?:Array|Boolean|console|Date|Error|Function|JSON|Map|Math|Number|Object|Promise|Proxy|Reflect|RegExp|Set|String|Symbol|WeakMap|WeakSet|parseInt|parseFloat|isNaN|isFinite|encodeURIComponent|decodeURIComponent)\b/],
    ['fn',  /^\b([a-zA-Z_$][a-zA-Z0-9_$]*)(?=\s*\()/],
    ['cls', /^\b[A-Z][a-zA-Z0-9_$]*\b/],
  ]),
  python: rules([
    ['cmt', /^#[^\n]*/],
    ['str', /^"""[\s\S]*?"""|^'''[\s\S]*?'''/],
    ['str', /^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'/],
    ['num', /^0[xX][0-9a-fA-F]+|0[bB][01]+|0[oO][0-7]+|\d+\.?\d*(?:[eE][+-]?\d+)?[jJ]?/],
    ['kw',  /^\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b/],
    ['bool', /^\b(?:True|False|None)\b/],
    ['builtin', /^\b(?:abs|all|any|bin|bool|breakpoint|bytearray|bytes|callable|chr|classmethod|compile|complex|delattr|dict|dir|divmod|enumerate|eval|exec|filter|float|format|frozenset|getattr|globals|hasattr|hash|help|hex|id|input|int|isinstance|issubclass|iter|len|list|locals|map|max|memoryview|min|next|object|oct|open|ord|pow|print|property|range|repr|reversed|round|set|setattr|slice|sorted|staticmethod|str|sum|super|tuple|type|vars|zip)\b/],
    ['cls', /^\b[A-Z][a-zA-Z0-9_]*\b/],
    ['fn',  /^\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*\()/],
    ['attr', /^@[a-zA-Z_][a-zA-Z0-9_.]*/],
  ]),
  html: rules([
    ['cmt', /^<!--[\s\S]*?-->/],
    ['str', /^"[^"]*"|^'[^']*'/],
    ['kw',  /^<\/?[a-zA-Z][a-zA-Z0-9-]*/],
    ['attr', /^[a-zA-Z_:][a-zA-Z0-9_:.-]*(?=\s*=)/],
    ['op',  /^[<>\/=]/],
    ['cls', /^&(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);/],
  ]),
  css: rules([
    ['cmt', /^\/\*[\s\S]*?\*\//],
    ['str', /^"[^"]*"|^'[^']*'/],
    ['num', /^-?\d+\.?\d*(?:px|em|rem|%|vh|vw|vmin|vmax|ex|ch|cm|mm|in|pt|pc|fr|s|ms|deg|rad|turn|dpr)?/],
    ['kw',  /^@[a-zA-Z-]+/],
    ['cls', /^#[a-fA-F0-9]{3,8}\b/],
    ['fn',  /^[a-zA-Z-]+(?=\s*\()/],
    ['attr', /^(?:--[a-zA-Z-]+|[a-zA-Z-]+)(?=\s*:)/],
    ['op',  /^[{}:;,>~+|()[\]]/],
  ]),
  bash: rules([
    ['cmt', /^#[^\n]*/],
    ['str', /^"(?:[^"\\$`]|\\.|\$\{[^}]*\}|\$[a-zA-Z_][a-zA-Z0-9_]*|`[^`]*`)*"|^'[^']*'/],
    ['kw',  /^\b(?:case|do|done|elif|else|esac|fi|for|function|if|in|return|select|then|time|until|while)\b/],
    ['builtin', /^\b(?:alias|bg|bind|break|builtin|caller|cd|command|compgen|complete|continue|declare|dirs|disown|echo|enable|eval|exec|exit|export|false|fc|fg|getopts|hash|help|history|jobs|kill|let|local|logout|mapfile|popd|printf|pushd|pwd|read|readarray|readonly|set|shift|shopt|source|suspend|test|times|trap|true|type|typeset|ulimit|umask|unalias|unset|wait)\b/],
    ['attr', /^\$\{?[a-zA-Z_][a-zA-Z0-9_]*\}?/],
    ['num', /^\d+/],
  ]),
  json: rules([
    ['str', /^"(?:[^"\\]|\\.)*"/],
    ['num', /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/],
    ['bool', /^\b(?:true|false|null)\b/],
    ['op',  /^[{}[\]:,]/],
  ]),
  sql: rules([
    ['cmt', /^--[^\n]*/],
    ['cmt', /^\/\*[\s\S]*?\*\//],
    ['str', /^'(?:[^'\\]|\\.)*'|^"(?:[^"\\]|\\.)*"/],
    ['num', /^\d+\.?\d*/],
    ['kw',  /^\b(?:ADD|ALL|ALTER|AND|ANY|AS|ASC|BACKUP|BETWEEN|BY|CASE|CHECK|COLUMN|CONSTRAINT|CREATE|DATABASE|DEFAULT|DELETE|DESC|DISTINCT|DROP|EXEC|EXISTS|FOREIGN|FROM|FULL|GROUP|HAVING|IN|INDEX|INNER|INSERT|INTO|IS|JOIN|KEY|LEFT|LIKE|LIMIT|NOT|NULL|ON|OR|ORDER|OUTER|PRIMARY|PROCEDURE|RIGHT|ROWNUM|SELECT|SET|TABLE|TOP|TRUNCATE|UNION|UNIQUE|UPDATE|VALUES|VIEW|WHERE|WITH)\b/i],
    ['fn',  /^\b[a-zA-Z_][a-zA-Z0-9_]*(?=\s*\()/],
  ]),
  rust: rules([
    ['cmt', /^\/\/[^\n]*/],
    ['cmt', /^\/\*[\s\S]*?\*\//],
    ['str', /^r#+?"[\s\S]*?"#+?|^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'/],
    ['num', /^0[xX][0-9a-fA-F_]+(?:u\d+|i\d+|usize|isize)?|0[bB][01_]+(?:u\d+|i\d+|usize|isize)?|\d[\d_]*\.?[\d_]*(?:[eE][+-]?[\d_]+)?(?:f32|f64|u\d+|i\d+|usize|isize)?/],
    ['kw',  /^\b(?:as|async|await|break|const|continue|crate|dyn|else|enum|extern|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|type|unsafe|use|where|while)\b/],
    ['bool', /^\b(?:true|false)\b/],
    ['attr', /^#!\[[\s\S]*?\]|^#\[[\s\S]*?\]/],
    ['cls', /^\b[A-Z][a-zA-Z0-9_]*\b/],
    ['fn',  /^\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*!?\s*[(<])/],
  ]),
  go: rules([
    ['cmt', /^\/\/[^\n]*/],
    ['cmt', /^\/\*[\s\S]*?\*\//],
    ['str', /^`[^`]*`|^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'/],
    ['num', /^0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*\.?[\d_]*(?:[eE][+-]?[\d_]+)?(?:i)?/],
    ['kw',  /^\b(?:break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go|goto|if|import|interface|map|package|range|return|select|struct|switch|type|var)\b/],
    ['builtin', /^\b(?:append|cap|close|complex|copy|delete|imag|len|make|new|panic|print|println|real|recover|bool|byte|complex64|complex128|error|float32|float64|int|int8|int16|int32|int64|rune|string|uint|uint8|uint16|uint32|uint64|uintptr|true|false|nil|iota)\b/],
    ['cls', /^\b[A-Z][a-zA-Z0-9_]*\b/],
    ['fn',  /^\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*\()/],
  ]),
  java: rules([
    ['cmt', /^\/\/[^\n]*/],
    ['cmt', /^\/\*[\s\S]*?\*\//],
    ['str', /^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'/],
    ['num', /^0[xX][0-9a-fA-F]+[lL]?|0[bB][01]+[lL]?|\d+\.?\d*(?:[eE][+-]?\d+)?[fFdDlL]?/],
    ['kw',  /^\b(?:abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|var|void|volatile|while)\b/],
    ['bool', /^\b(?:true|false|null)\b/],
    ['builtin', /^\b(?:String|Integer|Long|Double|Float|Boolean|Object|Class|Math|System|StringBuilder|Arrays|Collections|List|Map|Set)\b/],
    ['cls', /^\b[A-Z][a-zA-Z0-9_]*\b/],
    ['fn',  /^\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*\()/],
  ]),
  c: rules([
    ['cmt', /^\/\/[^\n]*/],
    ['cmt', /^\/\*[\s\S]*?\*\//],
    ['str', /^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'/],
    ['num', /^0[xX][0-9a-fA-F]+[uUlL]*|0[bB][01]+[uUlL]*|\d+\.?\d*(?:[eE][+-]?\d+)?[fFlL]?/],
    ['attr', /^#\s*(?:include|define|ifdef|ifndef|endif|pragma|if|else|elif|undef|line|error)\b/],
    ['kw',  /^\b(?:auto|break|case|char|const|continue|default|do|double|else|enum|extern|float|for|goto|if|inline|int|long|register|restrict|return|short|signed|sizeof|static|struct|switch|typedef|union|unsigned|void|volatile|while)\b/],
    ['bool', /^\b(?:NULL|true|false)\b/],
    ['fn',  /^\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*\()/],
    ['cls', /^\b[A-Z][a-zA-Z0-9_]*\b/],
  ]),
  ruby: rules([
    ['cmt', /^#[^\n]*/],
    ['str', /^"(?:[^"\\#]|\\.)*"|^'(?:[^'\\]|\\.)*'/],
    ['num', /^0[xX][0-9a-fA-F]+|0[bB][01]+|\d+\.?\d*(?:[eE][+-]?\d+)?/],
    ['kw',  /^\b(?:alias|and|begin|break|case|class|def|defined|do|else|elsif|end|ensure|for|if|in|module|next|not|or|redo|rescue|retry|return|self|super|then|undef|unless|until|when|while|yield)\b/],
    ['bool', /^\b(?:true|false|nil)\b/],
    ['cls', /^\b[A-Z][a-zA-Z0-9_]*\b/],
    ['attr', /^:[a-zA-Z_][a-zA-Z0-9_?!]*/],
    ['fn',  /^\b([a-zA-Z_][a-zA-Z0-9_?!]*)(?=\s*\()/],
  ]),
  php: rules([
    ['cmt', /^\/\/[^\n]*|^#[^\n]*/],
    ['cmt', /^\/\*[\s\S]*?\*\//],
    ['str', /^"(?:[^"\\$]|\\.|\$\{[^}]*\}|\$[a-zA-Z_][a-zA-Z0-9_]*)*"|^'(?:[^'\\]|\\.)*'/],
    ['num', /^0[xX][0-9a-fA-F]+|\d+\.?\d*(?:[eE][+-]?\d+)?/],
    ['kw',  /^\b(?:abstract|array|as|break|callable|case|catch|class|clone|const|continue|declare|default|do|echo|else|elseif|empty|enum|extends|final|finally|fn|for|foreach|function|global|goto|if|implements|include|include_once|instanceof|insteadof|interface|isset|list|match|namespace|new|or|print|private|protected|public|readonly|require|require_once|return|static|switch|throw|trait|try|unset|use|var|while|xor|yield)\b/i],
    ['bool', /^\b(?:true|false|null|TRUE|FALSE|NULL)\b/],
    ['attr', /^\$[a-zA-Z_][a-zA-Z0-9_]*/],
    ['cls', /^\b[A-Z][a-zA-Z0-9_]*\b/],
    ['fn',  /^\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\s*\()/],
  ]),
};

// Aliases
const ALIASES = {
  js: 'javascript', ts: 'typescript', jsx: 'javascript', tsx: 'javascript',
  mjs: 'javascript', cjs: 'javascript', es6: 'javascript',
  typescript: 'javascript',
  sh: 'bash', shell: 'bash', zsh: 'bash',
  xml: 'html', htm: 'html', svg: 'html',
  'c++': 'c', cpp: 'c', cc: 'c', cxx: 'c',
  py: 'python', py3: 'python',
  rb: 'ruby',
  yml: 'json', yaml: 'json',
};

function normalizeLang(lang) {
  if (!lang || typeof lang !== 'string') return null;
  const l = lang.toLowerCase().trim();
  return ALIASES[l] || l;
}

function highlight(code, lang) {
  const normalizedLang = normalizeLang(lang);
  const langRules = normalizedLang ? LANGS[normalizedLang] : null;
  if (!langRules) return escapeHtml(code);
  return tokenizeCode(code, langRules);
}

function tokenizeCode(code, langRules) {
  let result = '';
  let pos = 0;
  let plain = '';
  const len = code.length;

  while (pos < len) {
    let matched = false;
    const slice = code.slice(pos);

    for (const { type, re } of langRules) {
      const m = re.exec(slice);
      if (m && m.index === 0) {
        if (plain) {
          result += escapeHtml(plain);
          plain = '';
        }
        result += `<span class="hl-${type}">${escapeHtml(m[0])}</span>`;
        pos += m[0].length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      plain += code[pos++];
    }
  }

  if (plain) result += escapeHtml(plain);
  return result;
}

module.exports = { highlight, normalizeLang, tokenizeCode };
