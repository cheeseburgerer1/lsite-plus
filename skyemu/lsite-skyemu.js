(() => {
  const stage = document.querySelector('#container');
  const canvas = stage.querySelector('#canvas');
  const status = document.querySelector('#status');
  const loadError = 'SkyEmu couldn’t start. Reload the page to try again.';

  function showStatus(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  window.Module = {
    canvas,
    setStatus: showStatus,
    onAbort() { showStatus(loadError); },
  };

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    showStatus('SkyEmu lost its graphics connection. Reload the page to reopen it.');
  });

  // SkyEmu positions these controls relative to its canvas, below the Lsite header.
  const inputs = new MutationObserver((changes) => {
    for (const change of changes) {
      for (const node of change.addedNodes) {
        if (node instanceof HTMLInputElement) {
          if (node.type === 'file') node.setAttribute('aria-label', 'Choose a file for SkyEmu');
          stage.append(node);
        }
      }
    }
  });
  inputs.observe(document.body, { childList: true });

  document.querySelector('#reload').addEventListener('click', () => window.location.reload());
  document.querySelector('#full').addEventListener('click', () => {
    const fullscreen = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (fullscreen) fullscreen.call(stage)?.catch?.(() => {});
  });

  const runtime = document.createElement('script');
  runtime.src = './SkyEmu.js';
  runtime.addEventListener('error', () => showStatus(loadError), { once: true });
  document.head.append(runtime);
})();
