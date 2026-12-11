// Normalized autocorrelation on downsampled audio. Prefer the earliest
// strong local peak to avoid reporting the octave below a sustained note.
export function pitchHz(samples, rate) {
  const stride = 4;
  const length = Math.floor(samples.length / stride);
  let energy = 0;
  for (let i = 0; i < length; i++) energy += samples[i * stride] ** 2;
  if (energy / length < 0.00006) return null;
  const min = Math.max(2, Math.floor(rate / stride / 1000));
  const max = Math.min(Math.ceil(rate / stride / 70), length >> 1);
  let left = 0, middle = 0;
  for (let lag = min - 1; lag <= max + 1; lag++) {
    let cross = 0, a = 0, b = 0;
    for (let i = 0; i < length - max - 1; i++) {
      const x = samples[i * stride], y = samples[(i + lag) * stride];
      cross += x * y; a += x * x; b += y * y;
    }
    const right = cross / (Math.sqrt(a * b) || 1);
    if (lag > min && middle > 0.88 && middle >= right && middle > left) {
      const offset = (left - right) / (2 * (left - 2 * middle + right));
      return rate / (stride * (lag - 1 + offset));
    }
    left = middle; middle = right;
  }
  return null;
}
