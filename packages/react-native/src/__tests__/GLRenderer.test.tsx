import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ExpoGLContext } from '../optional-modules';
import { edge, performanceConfig, themeColors, token } from './fixtures';

const glView = vi.hoisted(() => ({
  onContextCreate: null as null | ((gl: ExpoGLContext) => void),
}));

vi.mock('react-native', async () => {
  const React = await import('react');
  return {
    View: ({ children }: { children?: React.ReactNode }) => React.createElement('div', null, children),
    PixelRatio: { get: () => 2 },
  };
});

vi.mock('../optional-modules', () => ({
  loadGLView: () =>
    function GLView(props: { onContextCreate: (gl: ExpoGLContext) => void }) {
      glView.onContextCreate = props.onContextCreate;
      return null;
    },
  loadWebView: () => null,
  loadHaptics: () => null,
  loadBattery: () => null,
  loadStorage: () => null,
}));

import { GLRenderer } from '../GLRenderer';

interface Draw {
  mode: number;
  count: number;
  positions: Float32Array;
}

/** A WebGL context that records what the renderer uploads and draws. */
function recordingContext(width: number, height: number) {
  const uniforms: Record<string, number[]> = {};
  const attribs: Record<string, number> = { a_position: 0, a_color: 1, a_size: 2 };
  const data = new Map<object, Float32Array>();
  const pointers: Record<number, object> = {};
  const draws: Draw[] = [];
  let bound: object | null = null;

  const gl = {
    VERTEX_SHADER: 0x8b31,
    FRAGMENT_SHADER: 0x8b30,
    COMPILE_STATUS: 0x8b81,
    LINK_STATUS: 0x8b82,
    BLEND: 0x0be2,
    SRC_ALPHA: 0x0302,
    ONE_MINUS_SRC_ALPHA: 0x0303,
    COLOR_BUFFER_BIT: 0x4000,
    ARRAY_BUFFER: 0x8892,
    DYNAMIC_DRAW: 0x88e8,
    FLOAT: 0x1406,
    POINTS: 0x0000,
    LINES: 0x0001,
    drawingBufferWidth: width,
    drawingBufferHeight: height,
    createShader: () => ({}),
    shaderSource: () => {},
    compileShader: () => {},
    getShaderParameter: () => true,
    deleteShader: () => {},
    createProgram: () => ({}),
    attachShader: () => {},
    linkProgram: () => {},
    getProgramParameter: () => true,
    useProgram: () => {},
    enable: () => {},
    blendFunc: () => {},
    clearColor: () => {},
    clear: () => {},
    viewport: () => {},
    getUniformLocation: (_program: object, name: string) => name,
    uniform1f: (name: string, x: number) => {
      uniforms[name] = [x];
    },
    uniform2f: (name: string, x: number, y: number) => {
      uniforms[name] = [x, y];
    },
    getAttribLocation: (_program: object, name: string) => attribs[name] ?? -1,
    createBuffer: () => ({}),
    bindBuffer: (_target: number, buffer: object) => {
      bound = buffer;
    },
    bufferData: (_target: number, array: Float32Array) => {
      if (bound) data.set(bound, array);
    },
    enableVertexAttribArray: () => {},
    vertexAttribPointer: (index: number) => {
      if (bound) pointers[index] = bound;
    },
    deleteBuffer: () => {},
    drawArrays: (mode: number, _first: number, count: number) => {
      draws.push({ mode, count, positions: data.get(pointers[attribs.a_position])! });
    },
    endFrameEXP: () => {},
  };
  return { gl: gl as unknown as ExpoGLContext, uniforms, draws };
}

/** Clip-space position of vertex i, using the same formula as the vertex shader. */
function toClip(uniforms: Record<string, number[]>, positions: Float32Array, i: number) {
  const [resX, resY] = uniforms.u_resolution;
  const [offX, offY] = uniforms.u_offset;
  const [scale] = uniforms.u_scale;
  const px = (positions[i * 2] - offX) * scale;
  const py = (positions[i * 2 + 1] - offY) * scale;
  return [(px / resX) * 2 - 1, -((py / resY) * 2 - 1)];
}

let frames: FrameRequestCallback[] = [];
function runFrames(count: number) {
  for (let f = 1; f <= count; f++) {
    const due = frames;
    frames = [];
    for (const cb of due) cb(f * 1000);
  }
}

beforeEach(() => {
  frames = [];
  glView.onContextCreate = null;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => {});
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const tokens = [token('A', 300), token('B', 200), token('C', 100)];
const edges = [edge('trader-1', 'token-A'), edge('trader-2', 'token-A'), edge('trader-3', 'token-B')];

describe('GLRenderer', () => {
  it('feeds tokens and trader edges into the simulation on mount', () => {
    expect(() =>
      render(
        <GLRenderer
          topTokens={tokens}
          traderEdges={edges}
          themeColors={themeColors}
          performanceConfig={performanceConfig}
        />,
      ),
    ).not.toThrow();
  });

  it('centres the graph in the viewport and keeps every node on screen', () => {
    render(
      <GLRenderer
        topTokens={tokens}
        traderEdges={edges}
        themeColors={themeColors}
        performanceConfig={performanceConfig}
      />,
    );
    const { gl, uniforms, draws } = recordingContext(800, 600);
    act(() => glView.onContextCreate!(gl));
    runFrames(30);

    const points = draws.filter((d) => d.mode === gl.POINTS).at(-1)!;
    expect(points.count).toBe(tokens.length + edges.length);

    const clip = Array.from({ length: points.count }, (_, i) => toClip(uniforms, points.positions, i));
    for (const [x, y] of clip) {
      expect(Math.abs(x)).toBeLessThanOrEqual(1);
      expect(Math.abs(y)).toBeLessThanOrEqual(1);
    }
    const xs = clip.map((c) => c[0]);
    const ys = clip.map((c) => c[1]);
    expect((Math.min(...xs) + Math.max(...xs)) / 2).toBeCloseTo(0, 1);
    expect((Math.min(...ys) + Math.max(...ys)) / 2).toBeCloseTo(0, 1);
    // The graph fills the view rather than collapsing to a dot.
    expect(Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))).toBeGreaterThan(1);
  });
});
