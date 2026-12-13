export function recordTake(stream) {
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  const result = new Promise((resolve, reject) => {
    recorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onerror = event => reject(event.error ?? new Error('Enregistrement interrompu'));
    recorder.onstop = () => resolve(chunks.length
      ? new Blob(chunks, { type: recorder.mimeType || chunks[0].type })
      : null);
  });
  recorder.start();
  return {
    result,
    stop() {
      if (recorder.state === 'recording') recorder.stop();
    }
  };
}

export function showTake(root, take) {
  if (!take) return () => {};
  const url = URL.createObjectURL(take);
  const extension = take.type.includes('mp4') ? 'm4a' : take.type.includes('ogg') ? 'ogg' : take.type.includes('wav') ? 'wav' : 'webm';
  const player = document.createElement('audio');
  player.controls = true;
  player.src = url;
  player.setAttribute('aria-label', 'Réécouter mon enregistrement');
  const download = document.createElement('a');
  download.className = 'quiet-link';
  download.href = url;
  download.download = 'melody-essai.' + extension;
  download.textContent = 'Télécharger la prise';
  root.replaceChildren(player, download);
  return () => { player.pause(); URL.revokeObjectURL(url); };
}
