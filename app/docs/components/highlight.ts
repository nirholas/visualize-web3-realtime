/**
 * Lightweight syntax highlighter for the docs code blocks.
 *
 * It scans the source once, left to right, and escapes each token before
 * wrapping it. Earlier versions chained regex replacements over the growing
 * HTML string, so later passes matched inside the markup that earlier passes
 * had inserted (for example a string rule wrapping the `"color:#..."`
 * attribute of a comment span). That produced malformed HTML which the
 * browser repaired differently from the server string, breaking React
 * hydration and garbling the colours.
 */

const COLORS = {
  comment: '#6b7280',
  string: '#a5d6a7',
  keyword: '#c084fc',
  tag: '#7dd3fc',
  number: '#fbbf24',
  type: '#67e8f9',
} as const;

type TokenKind = keyof typeof COLORS;

const KEYWORDS = new Set([
  'import', 'export', 'from', 'const', 'let', 'var', 'function', 'return', 'if', 'else',
  'for', 'while', 'class', 'extends', 'new', 'this', 'typeof', 'interface', 'type', 'async',
  'await', 'default', 'switch', 'case', 'break', 'try', 'catch', 'throw', 'null', 'undefined',
  'true', 'false',
]);

const PRIMITIVE_TYPES = new Set(['string', 'number', 'boolean', 'void', 'any', 'unknown', 'never', 'object', 'bigint', 'symbol']);

const SHELL_COMMANDS = new Set(['npm', 'npx', 'yarn', 'pnpm', 'cd', 'mkdir', 'git']);

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function wrap(kind: TokenKind, text: string): string {
  return `<span style="color:${COLORS[kind]}">${escapeHtml(text)}</span>`;
}

// One alternation per token class; the first group that matches names the class.
// Unterminated comments and strings run to the end of the input, which keeps
// per-line highlighting (line-number mode) well formed.
const CODE_TOKEN = new RegExp(
  [
    '(\\/\\/[^\\n]*)', // 1 line comment
    '(\\/\\*[\\s\\S]*?(?:\\*\\/|$))', // 2 block comment
    "('(?:[^'\\\\\\n]|\\\\.)*'?|\"(?:[^\"\\\\\\n]|\\\\.)*\"?|`(?:[^`\\\\]|\\\\.)*`?)", // 3 string
    '(<\\/?)([A-Za-z_$][\\w.$]*)', // 4,5 JSX/HTML tag open + name
    '(\\b\\d+(?:\\.\\d+)?\\b)', // 6 number
    '([A-Za-z_$][\\w$]*)', // 7 identifier or keyword
    '(:\\s*)', // 8 colon, for type annotations
  ].join('|'),
  'g',
);

function highlightCode(code: string): string {
  let out = '';
  let last = 0;
  let afterColon = false;
  CODE_TOKEN.lastIndex = 0;
  for (let m = CODE_TOKEN.exec(code); m; m = CODE_TOKEN.exec(code)) {
    out += escapeHtml(code.slice(last, m.index));
    last = m.index + m[0].length;
    const wasAfterColon = afterColon;
    afterColon = false;

    if (m[1] !== undefined || m[2] !== undefined) {
      out += wrap('comment', m[0]);
    } else if (m[3] !== undefined) {
      out += wrap('string', m[0]);
    } else if (m[4] !== undefined) {
      out += escapeHtml(m[4]) + wrap('tag', m[5]);
    } else if (m[6] !== undefined) {
      out += wrap('number', m[0]);
    } else if (m[7] !== undefined) {
      const word = m[7];
      if (KEYWORDS.has(word)) out += wrap('keyword', word);
      else if (wasAfterColon && (PRIMITIVE_TYPES.has(word) || /^[A-Z]/.test(word))) out += wrap('type', word);
      else out += escapeHtml(word);
    } else {
      out += escapeHtml(m[0]);
      afterColon = true;
    }
  }
  return out + escapeHtml(code.slice(last));
}

function highlightShell(code: string): string {
  return code
    .split('\n')
    .map((line) => {
      const hash = line.search(/(^|\s)#/);
      const body = hash === -1 ? line : line.slice(0, hash + (line[hash] === '#' ? 0 : 1));
      const comment = line.slice(body.length);
      const cmd = /^(\s*)(\S+)/.exec(body);
      let html: string;
      if (cmd && SHELL_COMMANDS.has(cmd[2])) {
        html = escapeHtml(cmd[1]) + wrap('keyword', cmd[2]) + escapeHtml(body.slice(cmd[0].length));
      } else {
        html = escapeHtml(body);
      }
      return comment ? html + wrap('comment', comment) : html;
    })
    .join('\n');
}

export function highlightSyntax(code: string, language: string): string {
  if (language === 'bash' || language === 'sh') return highlightShell(code);
  return highlightCode(code);
}
