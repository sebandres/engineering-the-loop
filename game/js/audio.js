// Plays the clips listed in assets/audio/sounds.json. Browsers only allow sound after a tap, so nothing
// loads until unlock() is called from one.
const FOLDER = 'assets/audio/';
const MUSIC_VOLUME = 0.35;

export function createAudio(settings) {
  let context = null;
  let music = null;
  let wanted = null;
  const clips = new Map();

  async function unlock() {
    if (context) return;
    context = new AudioContext();
    const list = await (await fetch(`${FOLDER}sounds.json`)).json();
    await Promise.all(
      Object.entries(list).map(async ([name, { file }]) => {
        try {
          const data = await (await fetch(FOLDER + file)).arrayBuffer();
          clips.set(name, await context.decodeAudioData(data));
        } catch (error) {
          console.warn(`Sound "${name}" could not be loaded: ${error.message}`);
        }
      }),
    );
    if (wanted) playMusic(wanted);
  }

  function start(name, volume, loop) {
    const clip = clips.get(name);
    if (!clip) return null;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = clip;
    source.loop = loop;
    gain.gain.value = volume;
    source.connect(gain).connect(context.destination);
    source.start();
    return source;
  }

  function play(name) {
    if (settings.sound) start(name, 0.7, false);
  }

  function playMusic(name) {
    wanted = name;
    if (music?.name === name && settings.music) return;
    music?.source.stop();
    music = null;
    if (!settings.music) return;
    const source = start(name, MUSIC_VOLUME, true);
    if (source) music = { name, source };
  }

  return { unlock, play, playMusic, refresh: () => playMusic(wanted) };
}
