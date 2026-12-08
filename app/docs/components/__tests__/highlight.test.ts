import { describe, it, expect } from 'vitest';
import { highlightSyntax } from '../highlight';

// The highlighter's output is injected with dangerouslySetInnerHTML. React
// hydration compares the server string with what the browser parsed, so the
// markup must survive a parse/serialize round trip unchanged, and it must
// never alter the visible code.
function parse(html: string): HTMLElement {
  const el = document.createElement('code');
  el.innerHTML = html;
  return el;
}

const samples: Array<[string, string]> = [
  ['typescript', "const label = 'nodes'; // count\nconst n: number = 42;"],
  ['tsx', '<div style={{ color: "#6b7280" }}>{/* Stats */}</div>'],
  ['tsx', "import { ForceGraph } from '@web3viz/react-graph';\nexport default function App() {\n  return <ForceGraph nodes={[]} />;\n}"],
  ['typescript', 'const a = `template ${x}`; /* block\ncomment */ const b = "str";'],
  ['typescript', 'if (a < b && c > d) { return null; }'],
  ['bash', 'npm install @web3viz/core # install\ncd app'],
];

describe('highlightSyntax', () => {
  for (const [language, code] of samples) {
    it(`keeps the code text intact for ${language}: ${JSON.stringify(code.slice(0, 30))}`, () => {
      expect(parse(highlightSyntax(code, language)).textContent).toBe(code);
    });

    it(`emits markup that is stable across a browser parse for ${language}: ${JSON.stringify(code.slice(0, 30))}`, () => {
      const html = highlightSyntax(code, language);
      expect(parse(html).innerHTML).toBe(html);
    });
  }

  it('colours keywords, strings, comments and numbers', () => {
    const html = highlightSyntax("const x = 'a'; // c\nlet y = 3;", 'typescript');
    expect(html).toContain('<span style="color:#c084fc">const</span>');
    expect(html).toContain('<span style="color:#a5d6a7">\'a\'</span>');
    expect(html).toContain('<span style="color:#6b7280">// c</span>');
    expect(html).toContain('<span style="color:#fbbf24">3</span>');
  });

  it('colours shell commands and comments', () => {
    const html = highlightSyntax('npm install pkg # add it\necho #notacomment', 'bash');
    expect(html).toContain('<span style="color:#c084fc">npm</span> install pkg <span style="color:#6b7280"># add it</span>');
    expect(html).toContain('echo <span style="color:#6b7280">#notacomment</span>');
  });

  it('marks type annotations after a colon', () => {
    expect(highlightSyntax('const n: number = 1;', 'typescript')).toContain(': <span style="color:#67e8f9">number</span>');
  });
});
