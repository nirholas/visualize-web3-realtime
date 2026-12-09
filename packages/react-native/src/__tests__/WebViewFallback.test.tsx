import { act, cleanup, render } from '@testing-library/react';
import type { Ref } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WebViewHandle } from '../optional-modules';
import { edge, performanceConfig, themeColors, token } from './fixtures';

interface CapturedProps {
  ref?: Ref<WebViewHandle>;
  injectedJavaScript?: string;
  onLoad?: () => void;
}

const webView = vi.hoisted(() => ({
  props: null as null | CapturedProps,
  injected: [] as string[],
}));

vi.mock('react-native', async () => {
  const React = await import('react');
  return {
    View: ({ children }: { children?: React.ReactNode }) => React.createElement('div', null, children),
  };
});

vi.mock('../optional-modules', async () => {
  const React = await import('react');
  return {
    loadWebView: () =>
      function WebView(props: CapturedProps) {
        webView.props = props;
        React.useImperativeHandle(props.ref, () => ({
          injectJavaScript: (script: string) => webView.injected.push(script),
        }));
        return null;
      },
    loadGLView: () => null,
    loadHaptics: () => null,
    loadBattery: () => null,
    loadStorage: () => null,
  };
});

import { WebViewFallback } from '../WebViewFallback';

interface PagePayload {
  type: string;
  nodes: { id: string; label: string; isHub: boolean }[];
  edges: { source: string; target: string }[];
}

/** The most recent graph update the page received, decoded from the injected script. */
function lastUpdate(): PagePayload {
  const scripts = [webView.props?.injectedJavaScript ?? '', ...webView.injected];
  const updates = scripts
    .map((s) => /window\.postMessage\(("(?:[^"\\]|\\.)*"), '\*'\)/.exec(s))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => JSON.parse(JSON.parse(m[1])) as PagePayload)
    .filter((p) => p.type === 'update');
  return updates.at(-1)!;
}

beforeEach(() => {
  webView.props = null;
  webView.injected = [];
});

afterEach(cleanup);

describe('WebViewFallback', () => {
  it('sends each trader to the page, linked to the token it traded', () => {
    render(
      <WebViewFallback
        topTokens={[token('A'), token('B')]}
        traderEdges={[edge('trader-1', 'token-A'), edge('trader-2', 'token-B')]}
        themeColors={themeColors}
        performanceConfig={performanceConfig}
      />,
    );
    const payload = lastUpdate();
    expect(payload.edges).toEqual([
      { source: 'trader-1', target: 'token-A' },
      { source: 'trader-2', target: 'token-B' },
    ]);
    // Hubs come first so a tapped index maps straight onto topTokens.
    expect(payload.nodes.map((n) => [n.id, n.isHub])).toEqual([
      ['token-A', true],
      ['token-B', true],
      ['trader-1', false],
      ['trader-2', false],
    ]);
  });

  it('pushes data that arrives after the page loaded', () => {
    const props = { themeColors, performanceConfig };
    const { rerender } = render(<WebViewFallback topTokens={[token('A')]} traderEdges={[]} {...props} />);
    act(() => webView.props?.onLoad?.());

    rerender(
      <WebViewFallback
        topTokens={[token('A'), token('D')]}
        traderEdges={[edge('trader-9', 'token-D')]}
        {...props}
      />,
    );

    expect(webView.injected.length).toBeGreaterThan(0);
    const payload = lastUpdate();
    expect(payload.nodes.map((n) => n.id)).toEqual(['token-A', 'token-D', 'trader-9']);
    expect(payload.edges).toEqual([{ source: 'trader-9', target: 'token-D' }]);
  });
});
