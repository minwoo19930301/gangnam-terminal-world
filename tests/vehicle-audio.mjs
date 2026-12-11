// Check shipped assets and graceful handling of unavailable recordings without a browser.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadVehicleRecording, vehicleRecording } from '../js/sound/vehicle-recordings.js';
let reads = 0, decoded = 0;
const nativeFetch = globalThis.fetch;
globalThis.fetch = async url => {
  reads++;
  try { return new Response(await readFile(url)); } catch { return new Response(null, { status: 404 }); }
};
try {
  const mock = { decodeAudioData: async b => {
    decoded++;
    const pcm = Buffer.from(b);
    assert.equal(pcm.toString('latin1', 0, 4), 'RIFF');
    assert.equal(pcm.toString('latin1', 8, 12), 'WAVE');
    assert.equal(pcm.readUInt16LE(20), 1, 'PCM');
    assert.equal(pcm.readUInt16LE(22), 1, 'mono');
    assert.equal(pcm.readUInt32LE(24), 24000);
    assert.equal(pcm.readUInt16LE(34), 16);
    assert.equal(pcm.toString('latin1', 36, 40), 'data');
    const size = pcm.readUInt32LE(40);
    assert.equal(pcm.length, size + 44);
    let energy = 0, peak = 0;
    for (let i = 44; i < pcm.length; i += 2) {
      const val = pcm.readInt16LE(i) / 32768;
      energy += val * val; peak = Math.max(peak, Math.abs(val));
    }
    assert.ok(peak > 0.6 && peak < 0.9, 'healthy peak, no full-scale clipping');
    assert.ok(Math.sqrt(energy / (size / 2)) > 0.05, 'audible');
    const join = Math.abs(pcm.readInt16LE(44) - pcm.readInt16LE(pcm.length - 2)) / 32768;
    return { duration: size / 48000, join };
  } };
  for (const name of ['idle', 'rev', 'road', 'impact', 'skid', 'pass']) {
    assert.equal(vehicleRecording(mock, name), null);
    const loading = loadVehicleRecording(mock, name);
    assert.equal(loadVehicleRecording(mock, name), loading, 'do not re-fetch while decoding');
    const audio = await loading;
    assert.ok(audio.duration > 0.65 && audio.duration < 5, 'trimmed SFX sample: ' + name);
    assert.ok(audio.join < 0.09, 'clean loop join or faded one-shot: ' + name + ' ' + audio.join);
    assert.equal(vehicleRecording(mock, name), audio);
    assert.equal(await loadVehicleRecording(mock, name), audio);
  }
  assert.equal(reads, 6); assert.equal(decoded, 6);
  assert.equal(await loadVehicleRecording(mock, '../unrelated'), null);
  let rejectedReads = 0;
  globalThis.fetch = async () => { rejectedReads++; return new Response(null, { status: 404 }); };
  const missing = {};
  assert.equal(await loadVehicleRecording(missing, 'impact'), null);
  assert.equal(await loadVehicleRecording(missing, 'impact'), null);
  assert.equal(vehicleRecording(missing, 'impact'), null);
  assert.equal(rejectedReads, 1, 'missing recording is not fetched repeatedly');
  console.log('OK: six level- and seam-checked assets, once per context; missing sample returns null for fallback');
} finally { globalThis.fetch = nativeFetch; }
