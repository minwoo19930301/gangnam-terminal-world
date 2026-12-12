// A start/resume click arms the canvas. Some embedded browsers expose Pointer Lock
// but always reject it. In that case use canvas coordinates for the same controls.
export function gamePointer(canvas, { playable, move, release, onEscape, hint }) {
  const locked = () => document.pointerLockElement === canvas;
  const touch = e => e.pointerType === 'touch' || e.sourceCapabilities?.firesTouchEvents;
  let armed = false, wasLocked = false, fallback = false, last = null;
  const active = () => armed && playable() && !document.hidden;

  function stop() {
    armed = wasLocked = false;
    document.body.classList.remove('locked');
    last = null;
    release();
    if (locked()) document.exitPointerLock();
  }
  function enableFallback() {
    if (!armed || locked() || fallback) return;
    fallback = true;
    hint();
  }
  function start(e) {
    if (armed || touch(e) || !playable() || !canvas.isConnected) return;
    armed = true;
    last = e.target === canvas && e.type === 'click' && e.detail ? e : null;
    if (fallback || locked()) return;
    try {
      if (!canvas.requestPointerLock || !document.hasFocus()) return enableFallback();
      // The promise can settle before pointerlockchange. Remember the grant
      // even if the browser releases it before that queued event runs.
      canvas.requestPointerLock()?.then(() => {
        if (locked() && active()) wasLocked = true;
      }, enableFallback);
    } catch { enableFallback(); }
  }
  canvas.addEventListener('click', start);
  document.addEventListener('pointerlockerror', enableFallback);
  document.addEventListener('pointerlockchange', () => {
    const lost = wasLocked && !locked();
    wasLocked = locked();
    last = null;
    document.body.classList.toggle('locked', wasLocked);
    if (wasLocked && !active()) return stop();
    // Chrome can consume Escape itself, delivering only a loss of pointer lock.
    if (lost) {
      const show = active() && document.hasFocus();
      stop();
      if (show) onEscape();
    }
  });
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  canvas.addEventListener('mouseleave', () => {
    if (!locked()) { last = null; release(); }
  });
  document.addEventListener('mousemove', e => {
    if (!active() || touch(e)) { last = null; return; }
    if (locked()) return move(e.movementX, e.movementY);
    if (e.target !== canvas) { last = null; return; }
    // Holding Alt allows re-centering the pointer on a narrow embedded page.
    if (last && !e.altKey) move(e.clientX - last.clientX, e.clientY - last.clientY);
    last = e;
  });
  return { start, stop, active };
}
