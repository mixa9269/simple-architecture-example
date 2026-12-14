import { describe, expect, it } from 'vitest';
import { isTrackedPage } from '../isTrackedPage';

describe('isTrackedPage', () => {
  it('tracks the pages of the app', () => {
    expect(isTrackedPage('/')).toBe(true);
    expect(isTrackedPage('/login')).toBe(true);
    expect(isTrackedPage('/administrator')).toBe(true);
  });

  it('skips the admin pages', () => {
    expect(isTrackedPage('/admin')).toBe(false);
    expect(isTrackedPage('/admin/analytics/ann%40mail.com')).toBe(false);
  });
});
