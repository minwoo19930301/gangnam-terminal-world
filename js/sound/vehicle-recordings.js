// Redistributable field recordings; assets/audio/vehicles/CREDITS.md lists creators and licenses.
const names = new Set(['idle', 'rev', 'road', 'impact', 'skid', 'pass']);
const byContext = new WeakMap();

// Fetch/decode at most once per audio context and filename, and never at module load.
// The caller keeps its synth fallback if the fetch or decoding fails.
export function loadVehicleRecording(ctx, name) {
  if (!names.has(name)) return Promise.resolve(null);
  let recordings = byContext.get(ctx);
  if (!recordings) byContext.set(ctx, recordings = new Map());
  if (!recordings.has(name)) {
    const entry = { buffer: null };
    entry.ready = Promise.resolve()
      .then(() => fetch(new URL(`../../assets/audio/vehicles/${name}.wav`, import.meta.url)))
      .then(response => { if (!response.ok) throw new Error('audio asset unavailable'); return response.arrayBuffer(); })
      .then(bytes => ctx.decodeAudioData(bytes))
      .then(buffer => (entry.buffer = buffer))
      .catch(() => null);
    recordings.set(name, entry);
  }
  return recordings.get(name).ready;
}

export function vehicleRecording(ctx, name) {
  return byContext.get(ctx)?.get(name)?.buffer ?? null;
}
