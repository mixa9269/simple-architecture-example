import { vi } from 'vitest';
import type { ServerMessage } from '~types/api';

type Listener = (message: { data: string }) => void;

/** A stand-in for the browser's EventSource: the test emits the server's events by hand. */
export class FakeEventSource {
  static last: FakeEventSource | null = null;
  readonly listeners: Record<string, Listener[]> = {};
  readonly url: string;
  closed = false;

  constructor(url: string) {
    this.url = url;
    FakeEventSource.last = this;
  }

  addEventListener(event: string, listener: Listener) {
    (this.listeners[event] ??= []).push(listener);
  }

  close() {
    this.closed = true;
  }

  /** The server sends `event` with this data (raw text, as on the wire). */
  emit(event: string, data: string) {
    for (const listener of this.listeners[event] ?? []) listener({ data });
  }
}

/** Replaces the global EventSource; undo with vi.unstubAllGlobals(). */
export function stubEventSource() {
  FakeEventSource.last = null;
  vi.stubGlobal('EventSource', FakeEventSource);
}

/** The server sends this message on the last opened stream (an unnamed SSE event = `message`). */
export function emitServerMessage(message: ServerMessage) {
  FakeEventSource.last?.emit('message', JSON.stringify(message));
}
