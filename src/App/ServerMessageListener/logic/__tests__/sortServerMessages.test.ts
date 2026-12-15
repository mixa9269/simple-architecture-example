import { afterEach, describe, expect, it } from 'vitest';
import type { ServerMessage } from '~types/api';
import { getFeatureFlag, setFeatureFlags } from '~/lib/featureFlags';
import { sortServerMessages } from '../tasks/sortServerMessages';

afterEach(() => setFeatureFlags({}));

describe('sortServerMessages', () => {
  it('sets the feature flags from a feature-flags message', () => {
    sortServerMessages({ type: 'feature-flags', flags: { showCardRows: true, ticketBooking: false } });
    expect(getFeatureFlag('showCardRows')).toBe(true);
  });

  it('skips a type this client does not know', () => {
    const fromNewerServer = { type: 'something-new' } as unknown as ServerMessage;
    expect(() => sortServerMessages(fromNewerServer)).not.toThrow();
    expect(getFeatureFlag('showCardRows')).toBe(false);
  });
});
