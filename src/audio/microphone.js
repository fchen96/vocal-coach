let stream;
let pending;
let owner;
let epoch = 0;
let refused = false;

const tracks = input => input?.getAudioTracks() ?? [];
const setEnabled = (input, enabled) => tracks(input).forEach(track => { track.enabled = enabled; });
const alive = input => tracks(input).some(track => track.readyState === 'live');

export class Microphone {
  activation = 0;

  async open({ retry = false } = {}) {
    const version = epoch;
    const request = ++this.activation;
    if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('Micro indisponible', 'NotSupportedError');
    if (!alive(stream)) {
      if (refused && !retry) throw new DOMException('Micro refusé', 'NotAllowedError');
      pending ??= navigator.mediaDevices.getUserMedia({ audio: true }).then(input => {
        if (version !== epoch) {
          input.getTracks().forEach(track => track.stop());
          throw new DOMException('Activation interrompue', 'AbortError');
        }
        stream = input;
        setEnabled(stream, false);
        refused = false;
        return stream;
      }).catch(error => {
        if (version === epoch && error.name === 'NotAllowedError') refused = true;
        throw error;
      }).finally(() => { if (version === epoch) pending = undefined; });
      await pending;
    }
    if (version !== epoch || request !== this.activation) throw new DOMException('Activation interrompue', 'AbortError');
    if (owner && owner !== this) throw new DOMException('Micro déjà utilisé', 'InvalidStateError');
    owner = this;
    setEnabled(stream, true);
    return stream;
  }

  close() {
    this.activation++;
    if (owner !== this) return;
    owner = undefined;
    setEnabled(stream, false);
  }
}

export function stopMicrophone() {
  epoch++;
  owner = undefined;
  stream?.getTracks().forEach(track => track.stop());
  stream = undefined;
  pending = undefined;
}
