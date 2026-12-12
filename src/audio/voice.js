export const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const rates = { lent: 0.8, naturel: 1, vif: 1.15 };
const pitches = { doux: 0.85, neutre: 1, lumineux: 1.17 };

export function stopVoice() {
  if (canSpeak) window.speechSynthesis.cancel();
}

export function speak(text, {rate, tone}, done = () => {}) {
  if (!canSpeak) { done(); return; }
  stopVoice();
  const line = new SpeechSynthesisUtterance(text);
  line.lang = 'fr-FR';
  line.rate = rates[rate] ?? 1;
  line.pitch = pitches[tone] ?? 1;
  line.onend = line.onerror = done;
  window.speechSynthesis.speak(line);
}
