(() => {
  const canvas = document.querySelector('#canvas');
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

  const runtime = document.createElement('script');
  runtime.src = './SkyEmu.js';
  runtime.addEventListener('error', () => showStatus(loadError), { once: true });
  document.head.append(runtime);
})();
