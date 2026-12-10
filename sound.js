// Two short, quiet sounds, made in the browser so there are no files to load.
// Off unless switched on in Settings.
(function () {
  // [frequency in Hz, start in seconds, length in seconds]
  const SOUNDS = {
    right: [[660, 0, 0.07], [880, 0.07, 0.1]],
    wrong: [[220, 0, 0.16]],
  };
  const VOLUME = 0.06;
  let context = null;

  function play(kind) {
    if (!window.Store.main.settings().sound) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    context ||= new Audio();
    context.resume();
    for (const [frequency, start, length] of SOUNDS[kind]) {
      const tone = context.createOscillator();
      const gain = context.createGain();
      const from = context.currentTime + start;
      tone.type = 'sine';
      tone.frequency.value = frequency;
      // A quick rise and fall, so there is no click.
      gain.gain.setValueAtTime(0, from);
      gain.gain.linearRampToValueAtTime(VOLUME, from + 0.01);
      gain.gain.linearRampToValueAtTime(0, from + length);
      tone.connect(gain).connect(context.destination);
      tone.start(from);
      tone.stop(from + length);
    }
  }

  window.Sound = { play };
})();
