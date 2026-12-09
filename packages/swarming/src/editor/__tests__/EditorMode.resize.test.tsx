import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import EditorMode from '../EditorMode';
import type { EditorGraph } from '../types';

const graph: EditorGraph = {
  nodes: [{ id: 'n1', label: 'Hub', x: 100, y: 100, width: 120, height: 60, color: '#3b82f6' }],
  edges: [],
};

function nodeRect(container: HTMLElement): SVGRectElement {
  const label = [...container.querySelectorAll('text')].find((t) => t.textContent === 'Hub');
  const rect = label?.parentElement?.querySelector('rect');
  if (!rect) throw new Error('node rect not rendered');
  return rect as SVGRectElement;
}

describe('EditorMode node resize', () => {
  it('grows a selected node when its south-east handle is dragged', () => {
    const { container } = render(<EditorMode data={graph} showToolbar={false} width={800} height={600} />);
    const svg = container.querySelector('svg')!;

    fireEvent.pointerDown(nodeRect(container), { clientX: 150, clientY: 120, button: 0, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 150, clientY: 120, pointerId: 1 });

    const handle = container.querySelector('rect[style*="se-resize"]');
    expect(handle).not.toBeNull();

    fireEvent.pointerDown(handle!, { clientX: 220, clientY: 160, button: 0, pointerId: 2 });
    fireEvent.pointerMove(svg, { clientX: 260, clientY: 190, pointerId: 2 });
    fireEvent.pointerUp(svg, { clientX: 260, clientY: 190, pointerId: 2 });

    expect(Number(nodeRect(container).getAttribute('width'))).toBe(160);
    expect(Number(nodeRect(container).getAttribute('height'))).toBe(90);
  });

  it('never shrinks a node below the minimum size', () => {
    const { container } = render(<EditorMode data={graph} showToolbar={false} width={800} height={600} />);
    const svg = container.querySelector('svg')!;

    fireEvent.pointerDown(nodeRect(container), { clientX: 150, clientY: 120, button: 0, pointerId: 1 });
    fireEvent.pointerUp(svg, { clientX: 150, clientY: 120, pointerId: 1 });
    const handle = container.querySelector('rect[style*="se-resize"]')!;

    fireEvent.pointerDown(handle, { clientX: 220, clientY: 160, button: 0, pointerId: 2 });
    fireEvent.pointerMove(svg, { clientX: 0, clientY: 0, pointerId: 2 });
    fireEvent.pointerUp(svg, { clientX: 0, clientY: 0, pointerId: 2 });

    expect(Number(nodeRect(container).getAttribute('width'))).toBe(40);
    expect(Number(nodeRect(container).getAttribute('height'))).toBe(40);
  });
});
