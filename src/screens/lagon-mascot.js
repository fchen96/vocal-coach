let viewerPromise;

function loadViewer() {
  viewerPromise ??= import('./lagon-renderer.js')
    .then(({createLagonViewer}) => createLagonViewer())
    .catch(error => {
      viewerPromise = undefined;
      throw error;
    });
  return viewerPromise;
}

class LagonMascot extends HTMLElement {
  static observedAttributes = ['pose'];

  async connectedCallback() {
    const mount = {};
    this.mount = mount;
    try {
      const viewer = await loadViewer();
      if (this.mount !== mount || !this.isConnected) return;
      this.controls = viewer.attach(this);
    } catch {
      // The WebP remains visible when the 3D model or renderer is unavailable.
    }
  }

  attributeChangedCallback(name, previous, pose) {
    if (pose !== previous) this.controls?.showPose(pose);
  }

  disconnectedCallback() {
    this.mount = undefined;
    this.controls?.detach();
    this.controls = undefined;
  }
}

customElements.define('lagon-mascot', LagonMascot);
