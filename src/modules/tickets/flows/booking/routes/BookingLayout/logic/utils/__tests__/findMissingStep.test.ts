import { describe, expect, it } from 'vitest';
import { findMissingStep } from '../findMissingStep';
import { toBookingStep } from '../toBookingStep';
import { toShowId } from '../toShowId';

const NONE = { cinemaId: null, sessionId: null, seat: null };

describe('findMissingStep', () => {
  it('lets the first step open with nothing chosen', () => {
    expect(findMissingStep('cinema', NONE)).toBeNull();
  });

  it('sends a later step back to the first missing choice', () => {
    expect(findMissingStep('seat', NONE)).toBe('cinema');
    expect(findMissingStep('summary', { ...NONE, cinemaId: 'aurora' })).toBe('session');
    expect(findMissingStep('summary', { cinemaId: 'aurora', sessionId: 's1', seat: null })).toBe('seat');
  });

  it('lets the summary open when everything is chosen', () => {
    expect(findMissingStep('summary', { cinemaId: 'aurora', sessionId: 's1', seat: 'C6' })).toBeNull();
  });
});

describe('the address of the flow', () => {
  it('knows only the steps of the flow', () => {
    expect(toBookingStep('seat')).toBe('seat');
    expect(toBookingStep('payment')).toBeNull();
    expect(toBookingStep(undefined)).toBeNull();
  });

  it('accepts a positive whole show id only', () => {
    expect(toShowId('42')).toBe(42);
    expect(toShowId('0')).toBeNull();
    expect(toShowId('4x')).toBeNull();
    expect(toShowId(undefined)).toBeNull();
  });
});
