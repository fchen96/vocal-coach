import {icon} from '../icons.js';

export function microphoneButton(id) {
  return `<button class="mic-toggle" id="${id}" type="button" aria-label="Micro" aria-pressed="false">${icon('micOff')}</button>`;
}

export function reflectMicrophone(button, on, status) {
  button.setAttribute('aria-pressed', String(on));
  button.title = on ? 'Couper le micro' : 'Activer le micro';
  button.innerHTML = icon(on ? 'mic' : 'micOff');
  if (status) button.setAttribute('aria-describedby', status);
}
