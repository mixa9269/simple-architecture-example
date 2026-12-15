import { describe, expect, it } from 'vitest';
import { pluralizeActions } from '../pluralizeActions';

describe('pluralizeActions', () => {
  it('counts the actions', () => {
    expect(pluralizeActions(0)).toBe('no actions');
    expect(pluralizeActions(1)).toBe('1 action');
    expect(pluralizeActions(2)).toBe('2 actions');
  });
});
