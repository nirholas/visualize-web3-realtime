import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AgentIdentity, AgentTask, ExecutorState } from '@web3viz/core';
import AgentSidebar, { type AgentSidebarProps } from './AgentSidebar';
import { TaskInspectorPanel } from './TaskInspector';

const agent: AgentIdentity = { agentId: 'agent-1', name: 'Planner', role: 'planner', createdAt: 1 };

const task: AgentTask = {
  taskId: 'task-1',
  agentId: 'agent-1',
  description: 'Summarize the latest blocks',
  status: 'in-progress' as AgentTask['status'],
  createdAt: 1,
  startedAt: Date.now() - 2_000,
};

const executor: ExecutorState = {
  executorId: 'exec-1',
  status: 'running',
  activeAgents: [agent],
  uptime: 60_000,
  totalTasksProcessed: 3,
  totalToolCalls: 7,
  lastHeartbeat: Date.now(),
};

function sidebarProps(executorState: ExecutorState | null): AgentSidebarProps {
  return {
    agents: new Map([[agent.agentId, agent]]),
    executorState,
    activeAgentId: null,
    onSelectAgent: () => {},
    enabledToolCategories: new Set(),
    onToolCategoryToggle: () => {},
  };
}

describe('agent panels across selection changes', () => {
  it('TaskInspectorPanel renders, clears and re-renders as the task selection changes', () => {
    const empty = { toolCalls: [], subAgents: [], recentEvents: [], onClose: () => {} };
    const { rerender, getByText } = render(<TaskInspectorPanel task={null} agent={null} {...empty} />);
    expect(() => rerender(<TaskInspectorPanel task={task} agent={agent} {...empty} />)).not.toThrow();
    expect(getByText('Summarize the latest blocks')).toBeTruthy();
    expect(() => rerender(<TaskInspectorPanel task={null} agent={null} {...empty} />)).not.toThrow();
  });

  it('AgentSidebar swaps the empty executor note for live details when an executor connects', () => {
    const { rerender, queryByText } = render(<AgentSidebar {...sidebarProps(null)} />);
    expect(queryByText('(No executor)')).toBeTruthy();
    expect(() => rerender(<AgentSidebar {...sidebarProps(executor)} />)).not.toThrow();
    expect(queryByText('(No executor)')).toBeNull();
  });
});
