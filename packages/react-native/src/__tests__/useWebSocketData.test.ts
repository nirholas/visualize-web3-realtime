import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWebSocketData } from '../hooks/useWebSocketData';
import { edge } from './fixtures';

/** In-memory stand-in for the platform WebSocket, driven by the test. */
class TestSocket {
  static instances: TestSocket[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(readonly url: string) {
    TestSocket.instances.push(this);
  }

  close() {
    this.onclose?.();
  }

  receive(message: unknown) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }
}

beforeEach(() => {
  TestSocket.instances = [];
  vi.stubGlobal('WebSocket', TestSocket);
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('useWebSocketData', () => {
  it('keeps one edge per trader and token, updating it in place', () => {
    const { result } = renderHook(() => useWebSocketData({ source: 'wss://feed.test' }));
    const socket = TestSocket.instances[0];

    act(() => {
      socket.onopen?.();
      socket.receive({ traderEdges: [edge('trader-1', 'token-A', 5), edge('trader-2', 'token-A', 7)] });
    });
    expect(result.current.traderEdges).toHaveLength(2);

    act(() => socket.receive({ traderEdges: [edge('trader-1', 'token-A', 50), edge('trader-1', 'token-B', 1)] }));
    expect(result.current.traderEdges.map((e) => [e.trader, e.tokenAddress, e.volume])).toEqual([
      ['trader-1', 'token-A', 50],
      ['trader-2', 'token-A', 7],
      ['trader-1', 'token-B', 1],
    ]);
  });

  it('stops reconnecting once the component unmounts', () => {
    const { unmount } = renderHook(() => useWebSocketData({ source: 'wss://feed.test' }));
    expect(TestSocket.instances).toHaveLength(1);

    unmount();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(TestSocket.instances).toHaveLength(1);
  });

  it('reconnects with backoff after the server drops the connection', () => {
    renderHook(() => useWebSocketData({ source: 'wss://feed.test' }));
    act(() => TestSocket.instances[0].close());

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(TestSocket.instances).toHaveLength(2);
  });
});
