// ============================================================================
// GLRenderer — Native GPU rendering via expo-gl
//
// Uses expo-gl to render the force-directed graph natively on the GPU.
// Falls back to WebViewFallback if expo-gl is not available.
//
// This renderer draws a 2D projection of the 3D force graph using native
// GL calls, optimized for mobile performance (instanced circles, line segments).
// ============================================================================

import { useCallback, useEffect, useImperativeHandle, useRef, type RefObject } from 'react';
import { PixelRatio, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import { ForceGraphSimulation, type ForceGraphConfig, type TopToken, type TraderEdge } from '@web3viz/core';
import type { ThemeColors, PerformanceConfig } from './types';
import { loadGLView, type ExpoGLContext } from './optional-modules';

// Resolved once: the module either is installed or is not.
const GLView = loadGLView();

/** Whether expo-gl is installed, so the GL renderer can draw at all. */
export const glAvailable = GLView !== null;

/** Imperative handle Swarming uses to route taps into the renderer. */
export interface GLRendererHandle {
  /** Select the token hub under a tap, in the renderer's own layout coordinates (dp). */
  tapAt: (x: number, y: number) => void;
}

interface GLRendererProps {
  topTokens: TopToken[];
  traderEdges: TraderEdge[];
  themeColors: ThemeColors;
  performanceConfig: PerformanceConfig;
  /** Overrides for the force simulation, read when it is created. */
  simulationConfig?: Partial<ForceGraphConfig>;
  style?: ViewStyle;
  /** Called with the index into topTokens of the hub the user tapped. */
  onNodeTap?: (index: number) => void;
  /** Receives the handle Swarming uses to forward taps. */
  handleRef?: RefObject<GLRendererHandle | null>;
  onReady?: () => void;
}

/** Parse hex color to [r, g, b, a] floats */
function hexToRgba(hex: string): [number, number, number, number] {
  const h = hex.replace('#', '');
  if (h.length === 6) {
    return [
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255,
      1.0,
    ];
  }
  return [0.4, 0.4, 1.0, 1.0];
}

// Maps a world position to clip space: pos = (a_position - u_offset) * u_scale
// is in drawing-buffer pixels from the top-left corner.
const VERTEX_SHADER = `
  attribute vec2 a_position;
  attribute vec4 a_color;
  attribute float a_size;
  uniform vec2 u_resolution;
  uniform vec2 u_offset;
  uniform float u_scale;
  varying vec4 v_color;
  void main() {
    vec2 pos = (a_position - u_offset) * u_scale;
    vec2 clipSpace = (pos / u_resolution) * 2.0 - 1.0;
    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
    gl_PointSize = a_size;
    v_color = a_color;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec4 v_color;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float alpha = 1.0 - smoothstep(0.4, 0.5, dist);
    gl_FragColor = vec4(v_color.rgb, v_color.a * alpha);
  }
`;

function compileShader(gl: ExpoGLContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Fraction of the view the graph is fitted into, leaving a margin at the edges. */
const FIT_PADDING = 0.85;
/** How quickly the view zooms back in as the graph contracts (zooming out is immediate). */
const ZOOM_IN_EASE = 0.15;
const HUB_POINT_DP = 9;
const AGENT_POINT_DP = 4;
/** Tap tolerance around a hub, in dp. */
const TAP_SLOP_DP = 16;

interface ViewTransform {
  offsetX: number;
  offsetY: number;
  scale: number;
}

/**
 * The transform that fits the given world-space bounds into a width x height
 * drawing buffer, centred, with FIT_PADDING margin.
 */
function fitTransform(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  width: number,
  height: number,
): ViewTransform {
  const spanX = Math.max(maxX - minX, 1e-3);
  const spanY = Math.max(maxY - minY, 1e-3);
  const scale = Math.min(width / spanX, height / spanY) * FIT_PADDING;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return { offsetX: cx - width / (2 * scale), offsetY: cy - height / (2 * scale), scale };
}

export function GLRenderer({
  topTokens,
  traderEdges,
  themeColors,
  performanceConfig,
  simulationConfig,
  style,
  onNodeTap,
  onReady,
  handleRef,
}: GLRendererProps) {
  const simRef = useRef<ForceGraphSimulation | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const frameRef = useRef<number>(0);
  const viewRef = useRef<ViewTransform | null>(null);
  const bufferSizeRef = useRef({ width: 0, height: 0 });
  const layoutWidthRef = useRef(0);
  const tokensRef = useRef(topTokens);
  const onNodeTapRef = useRef(onNodeTap);
  // Read once, when the simulation is created.
  const initialConfig = useRef(simulationConfig);

  useEffect(() => {
    tokensRef.current = topTokens;
    onNodeTapRef.current = onNodeTap;
  }, [topTokens, onNodeTap]);

  // Keep simulation updated
  useEffect(() => {
    if (!simRef.current) {
      simRef.current = new ForceGraphSimulation(initialConfig.current);
    }
    simRef.current.update(topTokens, traderEdges);
  }, [topTokens, traderEdges]);

  // The simulation runs its own d3 timer once fed, so stop it with the view.
  useEffect(() => {
    return () => {
      cancelAnimationFrame(frameRef.current);
      simRef.current?.dispose();
      simRef.current = null;
    };
  }, []);

  useImperativeHandle(
    handleRef,
    () => ({
      tapAt(x: number, y: number) {
        const sim = simRef.current;
        const view = viewRef.current;
        if (!sim || !view) return;
        const { width } = bufferSizeRef.current;
        const pxPerDp = layoutWidthRef.current > 0 ? width / layoutWidthRef.current : PixelRatio.get();
        // Tap (dp) -> drawing-buffer pixels -> world, inverting the vertex shader.
        const worldX = (x * pxPerDp) / view.scale + view.offsetX;
        const worldY = (y * pxPerDp) / view.scale + view.offsetY;
        const slop = (TAP_SLOP_DP * pxPerDp) / view.scale;
        let best: string | null = null;
        let bestDist = slop * slop;
        for (const node of sim.nodes) {
          if (node.type !== 'hub') continue;
          const dx = (node.x ?? 0) - worldX;
          const dy = (node.y ?? 0) - worldY;
          const d = dx * dx + dy * dy;
          if (d <= bestDist) {
            bestDist = d;
            best = node.id;
          }
        }
        if (best === null) return;
        const index = tokensRef.current.findIndex((t) => t.tokenAddress === best);
        if (index >= 0) onNodeTapRef.current?.(index);
      },
    }),
    [],
  );

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    layoutWidthRef.current = event.nativeEvent.layout.width;
  }, []);

  const onContextCreate = useCallback(
    (gl: ExpoGLContext) => {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (!vs || !fs) return;

      const program = gl.createProgram();
      if (!program) return;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      programRef.current = program;

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const aPosition = gl.getAttribLocation(program, 'a_position');
      const aColor = gl.getAttribLocation(program, 'a_color');
      const aSize = gl.getAttribLocation(program, 'a_size');
      const uResolution = gl.getUniformLocation(program, 'u_resolution');
      const uOffset = gl.getUniformLocation(program, 'u_offset');
      const uScale = gl.getUniformLocation(program, 'u_scale');

      const bgColor = hexToRgba(themeColors.background);
      const nodeColor = hexToRgba(themeColors.nodeColor);
      const hubColor = hexToRgba(themeColors.hubGlow);
      const edgeColor = hexToRgba(themeColors.edgeColor);
      const pixelRatio = PixelRatio.get();
      const hubSize = HUB_POINT_DP * pixelRatio;
      const agentSize = AGENT_POINT_DP * pixelRatio;

      function upload(location: number, data: Float32Array, components: number) {
        if (location < 0) return null;
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, components, gl.FLOAT, false, 0, 0);
        return buffer;
      }

      onReady?.();

      const targetInterval = 1000 / performanceConfig.targetFps;
      let lastFrame = 0;

      function render(time: number) {
        frameRef.current = requestAnimationFrame(render);

        if (time - lastFrame < targetInterval) return;
        lastFrame = time;

        const sim = simRef.current;
        if (!sim) return;

        sim.tick();

        const width = gl.drawingBufferWidth;
        const height = gl.drawingBufferHeight;
        bufferSizeRef.current = { width, height };

        gl.viewport(0, 0, width, height);
        gl.clearColor(bgColor[0], bgColor[1], bgColor[2], bgColor[3]);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);

        const nodes = sim.nodes;
        const count = Math.min(nodes.length, performanceConfig.maxNodes);
        if (count === 0) {
          gl.endFrameEXP?.();
          return;
        }

        // Fit the graph to the view. Zoom out at once so nothing leaves the
        // screen; zoom back in gradually so the view does not jitter.
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        for (let i = 0; i < count; i++) {
          const x = nodes[i].x ?? 0;
          const y = nodes[i].y ?? 0;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        const target = fitTransform(minX, maxX, minY, maxY, width, height);
        const prev = viewRef.current;
        const view =
          prev && target.scale > prev.scale
            ? (() => {
                const scale = prev.scale + (target.scale - prev.scale) * ZOOM_IN_EASE;
                const cx = (minX + maxX) / 2;
                const cy = (minY + maxY) / 2;
                return { offsetX: cx - width / (2 * scale), offsetY: cy - height / (2 * scale), scale };
              })()
            : target;
        viewRef.current = view;

        gl.uniform2f(uResolution, width, height);
        gl.uniform2f(uOffset, view.offsetX, view.offsetY);
        gl.uniform1f(uScale, view.scale);

        // Edges as GL_LINES
        const edges = sim.edges;
        if (edges.length > 0) {
          const edgeCount = Math.min(edges.length, count * 2);
          const positions = new Float32Array(edgeCount * 4);
          let drawn = 0;
          for (let i = 0; i < edgeCount; i++) {
            const src = edges[i].source as { x?: number; y?: number } | string;
            const tgt = edges[i].target as { x?: number; y?: number } | string;
            if (typeof src !== 'object' || typeof tgt !== 'object') continue;
            positions[drawn * 4] = src.x ?? 0;
            positions[drawn * 4 + 1] = src.y ?? 0;
            positions[drawn * 4 + 2] = tgt.x ?? 0;
            positions[drawn * 4 + 3] = tgt.y ?? 0;
            drawn++;
          }
          if (drawn > 0) {
            const colors = new Float32Array(drawn * 8);
            for (let v = 0; v < drawn * 2; v++) colors.set(edgeColor, v * 4);
            const sizes = new Float32Array(drawn * 2).fill(1);
            const buffers = [
              upload(aPosition, positions.subarray(0, drawn * 4), 2),
              upload(aColor, colors, 4),
              upload(aSize, sizes, 1),
            ];
            gl.drawArrays(gl.LINES, 0, drawn * 2);
            for (const b of buffers) if (b) gl.deleteBuffer(b);
          }
        }

        // Nodes as GL_POINTS
        const positions = new Float32Array(count * 2);
        const colors = new Float32Array(count * 4);
        const sizes = new Float32Array(count);
        for (let i = 0; i < count; i++) {
          const node = nodes[i];
          const isHub = node.type === 'hub';
          positions[i * 2] = node.x ?? 0;
          positions[i * 2 + 1] = node.y ?? 0;
          colors.set(isHub ? hubColor : nodeColor, i * 4);
          sizes[i] = isHub ? hubSize : agentSize;
        }
        const buffers = [upload(aPosition, positions, 2), upload(aColor, colors, 4), upload(aSize, sizes, 1)];
        gl.drawArrays(gl.POINTS, 0, count);
        for (const b of buffers) if (b) gl.deleteBuffer(b);

        // Flush for expo-gl
        gl.endFrameEXP?.();
      }

      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(render);
    },
    [themeColors, performanceConfig, onReady],
  );

  if (!GLView) {
    // expo-gl is not installed; Swarming renders WebViewFallback instead.
    return <View style={[{ flex: 1 }, style]} />;
  }

  return (
    <View style={[{ flex: 1 }, style]} onLayout={onLayout}>
      <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />
    </View>
  );
}
