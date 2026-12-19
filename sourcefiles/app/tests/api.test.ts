import { describe, expect, it } from 'vitest';
import { fmtTime, piconUrl, progress } from '../src/api';

describe('api helpers', () => {
  it('progress clamps and handles zero duration', () => {
    expect(progress(100, 100, 150)).toBe(50);
    expect(progress(100, 100, 50)).toBe(0);
    expect(progress(100, 100, 999)).toBe(100);
    expect(progress(0, 0, 10)).toBe(0);
  });
  it('fmtTime is empty for missing timestamps', () => expect(fmtTime(0)).toBe(''));
  it('piconUrl follows the Enigma2 picon naming', () =>
    expect(piconUrl('1:0:19:283D:3FB:1:C00000:0:0:0:')).toBe('/picon/1_0_19_283D_3FB_1_C00000_0_0_0.png'));
});
