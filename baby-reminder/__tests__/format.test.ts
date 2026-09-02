import { formatDuration, formatTimeRemaining } from '../lib/utils/format';

describe('format utils', () => {
  it('formats remaining time for future dates', () => {
    const future = new Date(Date.now() + 90 * 60 * 1000).toISOString();
    expect(formatTimeRemaining(future)).toMatch(/1h 30m/);
  });

  it('returns Due now for past dates', () => {
    const past = new Date(Date.now() - 60 * 1000).toISOString();
    expect(formatTimeRemaining(past)).toBe('Due now');
  });

  it('formats duration in minutes', () => {
    expect(formatDuration(25)).toBe('25 min');
    expect(formatDuration(90)).toBe('1h 30m');
  });
});
