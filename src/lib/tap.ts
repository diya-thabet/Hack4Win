// A pulse from someone tapping along with their own heart. Not a medical measurement.
const PAUSE = 2200; // slower than any heart: the person started again
const NEEDED = 5;
const KEPT = 9;

export const tapPulse = {
  /** `at` in milliseconds. */
  add(taps: number[], at: number) {
    const last = taps[taps.length - 1];
    return last !== undefined && at - last > PAUSE ? [at] : [...taps, at].slice(-KEPT);
  },
  /** Beats per minute, from the middle gap: one missed touch changes nothing. */
  read(taps: number[]): number | null {
    if (taps.length < NEEDED) return null;
    const gaps = taps.slice(1).map((at, i) => at - taps[i]).sort((a, b) => a - b);
    const middle = (gaps[(gaps.length - 1) >> 1] + gaps[gaps.length >> 1]) / 2;
    const pulse = Math.round(60000 / middle);
    return pulse >= 35 && pulse <= 200 ? pulse : null;
  },
};
