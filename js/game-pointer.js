// A browser may reject pointer lock just once (for example after Escape), or
// permanently in an embedded view. Keep mouse look usable in either case.
export function gamePointer(canvas, { playable, move, release, onEscape, hint }) {
  const locked = () => document.pointerLockElement === canvas;
  const touch = e => e.pointerType === 'touch' || e.sourceCapabilities?.firesTouchEvents;
  let armed = false, wasLocked = false, last = null, alt = false, hinted = false;
  let attempt = 0, pending = 0;
  const active = () => armed && playable() && !document.hidden && document.hasFocus();
  const cursor = () => canvas.classList.toggle('game-look', active() && !alt);

  // Embedded views cannot confine the system cursor. Let it rest just inside
  // an edge for continuous turning. Alt, leaving the canvas or pausing cancels.
  let pan = 0;
  function resetMouse() {
    if (pan) cancelAnimationFrame(pan);
    pan = 0;
    last = null;
  }
  function panAtEdge() {
    pan = 0;
    if (!last || locked() || alt || !active()) return;
    const dx = last.dx, dy = last.dy;
    if (!dx && !dy) return;
    const now = performance.now();
    if (now > last.time) {
      const step = Math.min(40, now - last.time) * .58;
      move(dx * step, dy * step);
      last.time = now;
    }
    pan = requestAnimationFrame(panAtEdge);
  }

  function suspend() {
    // Invalidate queued grants/rejections, including those arriving after a
    // quick menu open and close. Only an unsolicited unlock counts as Escape.
    attempt++;
    wasLocked = alt = false;
    pending = 0;
    document.body.classList.remove('locked');
    canvas.classList.remove('game-look');
    resetMouse();
    release();
    if (locked()) document.exitPointerLock?.();
  }
  function stop() {
    armed = false;
    suspend();
  }
  function fallback() {
    pending = 0;
    if (!active() || locked() || hinted) return;
    hinted = true;
    hint();
  }
  function request() {
    if (!active() || locked()) return;
    // Some webviews silently ignore the call and send no error. Allow a
    // new gesture to retry without racing a request still being processed.
    if (pending && performance.now() - pending < 500) return;
    if (!canvas.requestPointerLock) return fallback();
    const id = ++attempt;
    pending = performance.now();
    try {
      // Older browsers return void and notify through pointerlockchange/error.
      // A grant can settle before the corresponding change event.
      canvas.requestPointerLock()?.then(() => {
        if (attempt === id && locked() && active()) wasLocked = true;
      }, () => { if (attempt === id) fallback(); });
    } catch { fallback(); }
  }
  function start(e = {}) {
    if (touch(e) || e.altKey || !playable() || !canvas.isConnected || document.hidden || !document.hasFocus()) return;
    if (!armed) {
      armed = true;
      resetMouse();
      if (e.target === canvas && e.detail) last = e;
    }
    cursor();
    // Retry on a genuine click even when coordinate-based look is armed.
    request();
  }
  canvas.addEventListener('click', start);
  document.addEventListener('pointerlockerror', () => { if (pending) fallback(); });
  document.addEventListener('pointerlockchange', () => {
    const lost = wasLocked && !locked();
    wasLocked = locked();
    resetMouse();
    document.body.classList.toggle('locked', wasLocked);
    if (wasLocked) {
      pending = 0;
      hinted = false;
      if (!active()) suspend();
    } else if (lost) {
      // Chrome may consume Escape itself and send only the unlock event.
      const show = active();
      stop();
      if (show) onEscape();
    }
  });

  // Escape deliberately releases the pointer. Closing the map with Escape
  // leaves HUD controls accessible until the next canvas click.
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && armed && !playable()) stop();
  }, true);
  // The map, elevator and shop menus also close via their own shortcuts.
  // Watch just their visibility flags, while settings owns its pause/resume.
  const menus = new MutationObserver(() => {
    if (!armed) return;
    if (!playable()) return suspend();
    cursor();
    request();
  });
  queueMicrotask(() => {
    // The map is mounted with the other controls during startup.
    for (const [id, flag] of [['map-full','hidden'], ['elev','class'], ['shop','open'], ['shop-guide','open']]) {
      const menu = document.getElementById(id);
      if (menu) menus.observe(menu, { attributeFilter:[flag] });
    }
  });
  // Refocusing another tab or window must never capture its cursor. A click on
  // the game canvas re-arms it, with no shot or camera jump on that click.
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  canvas.addEventListener('mouseleave', () => {
    if (!locked()) { resetMouse(); release(); }
  });
  function recenter(e) {
    if (e.key !== 'Alt' || locked() || !active()) return;
    alt = e.type === 'keydown';
    resetMouse();
    cursor();
  }
  window.addEventListener('keydown', recenter);
  window.addEventListener('keyup', recenter);
  const edge = (n, lo, hi) => n < lo+24 ? (n-lo)/24-1 : n > hi-24 ? (n-hi)/24+1 : 0;
  document.addEventListener('mousemove', e => {
    if (!active() || touch(e)) return resetMouse();
    if (locked()) return move(e.movementX, e.movementY);
    if (e.target !== canvas || e.altKey || alt) return resetMouse();
    if (last) move(e.clientX - last.clientX, e.clientY - last.clientY);
    const rect = canvas.getBoundingClientRect();
    const dx = edge(e.clientX,rect.left,rect.right), dy = edge(e.clientY,rect.top,rect.bottom);
    last = {clientX:e.clientX, clientY:e.clientY, dx, dy, time:performance.now()+120};
    if ((dx || dy) && !pan) pan = requestAnimationFrame(panAtEdge);
  });
  return { start, stop, active };
}
