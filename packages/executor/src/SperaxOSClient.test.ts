// @vitest-environment node
import type { IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';

import { afterEach, describe, expect, it } from 'vitest';
import { WebSocketServer } from 'ws';

import { SperaxOSClient } from './SperaxOSClient.js';
import type { AgentEvent } from './types.js';

let server: WebSocketServer | undefined;

afterEach(async () => {
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
  server = undefined;
});

describe('SperaxOSClient.subscribeEvents', () => {
  it('sends the API key in the Authorization header and never in the stream URL', async () => {
    const wss = new WebSocketServer({ port: 0, host: '127.0.0.1' });
    server = wss;
    await new Promise<void>((resolve) => wss.once('listening', () => resolve()));
    const { port } = wss.address() as AddressInfo;

    const upgrade = new Promise<IncomingMessage>((resolve) => {
      wss.once('connection', (socket, request) => {
        socket.send(JSON.stringify({ eventId: 'e1', type: 'agent:spawn', timestamp: 1 }));
        resolve(request);
      });
    });

    const client = new SperaxOSClient(`http://127.0.0.1:${port}`, 'sk-test-secret');
    const received = new Promise<AgentEvent>((resolve) => {
      const stop = client.subscribeEvents('agent 1', (event) => {
        stop();
        resolve(event);
      });
    });

    const request = await upgrade;
    expect(request.url).toBe('/agents/v1/stream?agentId=agent%201');
    expect(request.url).not.toContain('sk-test-secret');
    expect(request.headers.authorization).toBe('Bearer sk-test-secret');
    expect((await received).eventId).toBe('e1');
  });
});
