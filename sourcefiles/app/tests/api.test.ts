import { describe, expect, it } from 'vitest';
import { fmtTime, fromLocalInput, piconUrl, progress, timerChangeParams, toLocalInput } from '../src/api';

describe('api helpers', () => {
  it('progress clamps and handles zero duration', () => {
    expect(progress(100, 100, 150)).toBe(50);
    expect(progress(100, 100, 50)).toBe(0);
    expect(progress(100, 100, 999)).toBe(100);
    expect(progress(0, 0, 10)).toBe(0);
  });
  it('datetime-local roundtrips at minute precision', () => {
    const ts = 1797707700; // full minute
    expect(fromLocalInput(toLocalInput(ts))).toBe(ts);
  });
  it('timerChangeParams keeps existing values and skips placeholders', () => {
    const t = { serviceref: 'S', begin: 10, end: 20, description: 'd', disabled: 1, justplay: 0, afterevent: 2, repeated: 31, dirname: 'None', tags: 'a_b', allow_duplicate: 1, recordingtype: 'normal' };
    const p = timerChangeParams(t, { name: 'n', begin: 11, end: 21 });
    expect(p).toMatchObject({ sRef: 'S', channelOld: 'S', beginOld: 10, endOld: 20, begin: 11, end: 21, name: 'n', disabled: 1, afterevent: 2, repeated: 31, allow_duplicate: 1, recordingtype: 'normal', tags: 'a b' });
    expect(p).not.toHaveProperty('dirname');
  });
  it('fmtTime is empty for missing timestamps', () => expect(fmtTime(0)).toBe(''));
  it('piconUrl follows the Enigma2 picon naming', () =>
    expect(piconUrl('1:0:19:283D:3FB:1:C00000:0:0:0:')).toBe('/picon/1_0_19_283D_3FB_1_C00000_0_0_0.png'));
});
