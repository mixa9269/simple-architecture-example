import type { Response } from 'express';

/** A comment line every 25 s, so proxies (Render) don't close an idle stream. */
const HEARTBEAT_MS = 25_000;

/**
 * Turns the response into a Server-Sent Events stream (`text/event-stream`).
 * Returns `send(event, data)`; `onClose` runs once when the client disconnects.
 */
export const openEventStream = (res: Response, onClose: () => void) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    // Nginx-like proxies must pass every event at once instead of buffering them.
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();

  const heartbeat = setInterval(() => res.write(': ping\n\n'), HEARTBEAT_MS);
  res.on('close', () => {
    clearInterval(heartbeat);
    onClose();
  });

  return (event: string, data: unknown) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };
};
