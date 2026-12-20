// District changes reload the page. Carry injuries across that boundary in
// this tab, independently of the shared, persistent shopping bag.
export function createHealth(meter, container, label) {
  const key = 'gtw.health';
  let pursuing = false;
  try {
    const saved = Number(sessionStorage.getItem(key));
    if (Number.isInteger(saved) && saved > 0 && saved <= meter.max) meter.value = saved;
  } catch { /* Storage can be disabled in an embedded browser. */ }

  function display() {
    container.hidden = !pursuing && meter.value === meter.max;
    label.textContent = meter.value + ' / ' + meter.max;
  }
  function set(value) {
    meter.value = Math.max(0, Math.min(meter.max, value));
    display();
    try {
      if (meter.value && meter.value < meter.max) sessionStorage.setItem(key, String(meter.value));
      else sessionStorage.removeItem(key);
    } catch { /* The HUD still works in memory. */ }
  }
  display();
  return {
    get value() { return meter.value; },
    get max() { return meter.max; },
    pursue(active) {
      if (pursuing === active) return;
      pursuing = active;
      display();
    },
    damage(amount) { set(meter.value - amount); },
    respawn() { set(meter.max); },
    heal(points) {
      const before = meter.value;
      if (before > 0 && points > 0) set(before + points);
      return meter.value - before;
    },
  };
}
