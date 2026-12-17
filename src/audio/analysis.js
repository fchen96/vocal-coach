// Fixed-size counters only. No waveform or sequence of pitch samples is retained.
export function startAnalysis(target, start = performance.now()) {
  let total = 0,
    voiced = 0,
    hits = 0,
    error = 0,
    low = Infinity,
    high = 0;
  let since,
    previous,
    longest = 0;
  return {
    sample(hz, now) {
      total++;
      if (now - previous > 200) since = undefined;
      previous = now;
      if (!Number.isFinite(hz) || hz <= 0) {
        since = undefined;
        return;
      }
      voiced++;
      low = Math.min(low, hz);
      high = Math.max(high, hz);
      if (!target) return;
      const cents = Math.abs(relativeCents(hz, target));
      error += cents;
      if (cents >= 38) {
        since = undefined;
        return;
      }
      hits++;
      since ??= now;
      longest = Math.max(longest, now - since);
    },
    finish(now = performance.now()) {
      const report = { ms: Math.round(now - start), n: total, v: voiced };
      if (target) report.hz = target;
      if (voiced >= 5) {
        report.min = Math.round(low);
        report.max = Math.round(high);
        if (target) {
          report.pct = Math.round((100 * hits) / voiced);
          report.err = Math.round(error / voiced);
          report.hold = Math.round(longest);
        }
      }
      return report;
    },
  };
}

export function relativeCents(hz, target) {
  const distance = Math.log2(hz / target);
  return (distance - Math.round(distance)) * 1200;
}
