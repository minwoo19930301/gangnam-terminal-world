// Three performed cries, CC0. See assets/audio/crowd/CREDITS.md.
async function fetchCry(number) {
  try {
    const url = new URL(`../../assets/audio/crowd/scream-${number}.wav`, import.meta.url);
    const response = await fetch(url);
    return response.ok ? await response.arrayBuffer() : null;
  } catch { return null; }
}

export function createCrowdAudio(mixer, fallback) {
  // Start transfers while the city is loading. Only the city opens a context,
  // on the first gesture. Decode each recording once in that context.
  const files = mixer && [1, 2, 3].map(fetchCry);
  let clips, lastCry = -Infinity, voice = 0;
  function prepare(ctx) {
    clips ??= files.map(async file => {
      const bytes = await file;
      try { return bytes ? await ctx.decodeAudioData(bytes) : null; }
      catch { return null; }
    });
  }
  if (mixer?.ctx) prepare(mixer.ctx);

  return function panic(response) {
    const ctx = mixer?.ctx;
    if (!response?.count || !ctx || ctx.state === 'closed' || !mixer.sfx || mixer.muted || ctx.currentTime - lastCry < 2.4) return;
    const start = lastCry = ctx.currentTime;
    const gain = .85 / (1 + response.nearest / 16);
    prepare(ctx);

    async function cue(index, volume, rate, delay) {
      // Wait up to the scheduled onset on a cold load. A missing or slow file
      // affects only this voice, and never causes a second, late reaction.
      let timer;
      const deadline = new Promise(resolve => { timer = setTimeout(resolve, delay * 1000); });
      const buffer = await Promise.race([clips[index], deadline]);
      clearTimeout(timer);
      if (mixer.muted || mixer.ctx !== ctx || ctx.state === 'closed' || !mixer.sfx || lastCry !== start) return;
      const when = Math.max(start + delay, ctx.currentTime);
      if (!buffer) return fallback(index % 2, volume, rate, when - ctx.currentTime);
      const source = ctx.createBufferSource(), level = ctx.createGain();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      level.gain.value = volume;
      source.connect(level).connect(mixer.sfx);
      source.start(when);
    }

    const cues = [cue(voice, gain, 1, .21)];
    if (response.count > 1) cues.push(cue(1 - voice, gain * .8, .98, .49));
    if (response.count > 4) cues.push(cue(2, gain * .55, .96, .87));
    voice = 1 - voice;
    return Promise.all(cues);
  };
}
