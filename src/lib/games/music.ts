/** Game sounds made with the Web Audio API: an original tension loop, with no audio files. */

export type Voice = 'thump' | 'bass' | 'blip' | 'tick';

export interface Note {
  voice: Voice;
  /** Hertz. */
  frequency: number;
}

export const STEPS_PER_LOOP = 32;
/** Beats per minute: calm, and faster when time is running out. */
export const tempo = (urgent: boolean) => (urgent ? 132 : 100);

const BASS = [55, 55, 43.65, 49];
const BLIPS: Record<number, number> = { 6: 1318.5, 11: 987.8, 14: 1760, 22: 1318.5, 27: 1174.7, 30: 2093 };

/** What sounds on one sixteenth note of the two-bar loop. */
export function notesAt(step: number, urgent: boolean): Note[] {
  const at = step % STEPS_PER_LOOP;
  const notes: Note[] = [];
  // Two low hits close together, like a heartbeat.
  if (at % 8 === 0 || at % 8 === 3) notes.push({ voice: 'thump', frequency: at % 8 === 0 ? 120 : 95 });
  if (at % 8 === 0) notes.push({ voice: 'bass', frequency: BASS[at / 8] });
  if (BLIPS[at]) notes.push({ voice: 'blip', frequency: BLIPS[at] });
  if (at % 2 === 0 && (urgent || at % 4 === 2)) notes.push({ voice: 'tick', frequency: 6000 });
  return notes;
}

const SHAPES: Record<Voice, { type: OscillatorType; volume: number; length: number }> = {
  thump: { type: 'sine', volume: 0.5, length: 0.22 },
  bass: { type: 'sawtooth', volume: 0.09, length: 0.9 },
  blip: { type: 'square', volume: 0.035, length: 0.09 },
  tick: { type: 'square', volume: 0.012, length: 0.025 },
};

export function createSoundtrack() {
  let context: AudioContext | undefined;
  let output: GainNode | undefined;
  let timer: number | undefined;
  let step = 0;
  let nextAt = 0;
  let urgent = false;
  let muted = false;

  function ready(): AudioContext | undefined {
    if (!window.AudioContext) return undefined;
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function play(audio: AudioContext, { voice, frequency }: Note, at: number, target: AudioNode) {
    const { type, volume, length } = SHAPES[voice];
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, at);
    // The drop in pitch is what turns a plain tone into a drum hit.
    if (voice === 'thump') oscillator.frequency.exponentialRampToValueAtTime(frequency / 3, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    if (voice === 'bass') {
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      oscillator.connect(filter).connect(gain);
    } else {
      oscillator.connect(gain);
    }
    gain.connect(target);
    oscillator.start(at);
    oscillator.stop(at + length + 0.05);
  }

  /** Books the notes of the next fraction of a second, so the beat does not depend on timer precision. */
  function schedule() {
    while (context && output && nextAt < context.currentTime + 0.12) {
      for (const note of notesAt(step, urgent)) play(context, note, nextAt, output);
      nextAt += 60 / tempo(urgent) / 4;
      step += 1;
    }
  }

  /** A wrong answer: two soft notes, the second lower and longer, like a spoken "nuh-uh". */
  function wrong(audio: AudioContext) {
    // Start, length and pitch of each note.
    for (const [start, length, pitch] of [[0, 0.135, 220], [0.165, 0.3, 174.6]]) {
      const at = audio.currentTime + start;
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1600;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.3, at + 0.008);
      gain.gain.setValueAtTime(0.3, at + length * 0.7);
      gain.gain.linearRampToValueAtTime(0, at + length);
      filter.connect(gain).connect(audio.destination);
      // A triangle wave with quieter overtones, so the low notes can be heard on phone speakers.
      for (const [type, ratio, level] of [['triangle', 1, 0.7], ['square', 1, 0.21], ['sawtooth', 1.012, 0.15], ['sine', 2, 0.1]] as const) {
        const oscillator = audio.createOscillator();
        const mix = audio.createGain();
        oscillator.type = type;
        oscillator.frequency.value = pitch * ratio;
        mix.gain.value = level;
        oscillator.connect(mix).connect(filter);
        oscillator.start(at);
        oscillator.stop(at + length + 0.02);
      }
    }
  }

  function stop() {
    clearInterval(timer);
    timer = undefined;
    output?.disconnect();
    output = undefined;
  }

  function start() {
    stop();
    urgent = false;
    const audio = muted ? undefined : ready();
    if (!audio) return;
    output = audio.createGain();
    output.connect(audio.destination);
    step = 0;
    nextAt = audio.currentTime + 0.05;
    schedule();
    timer = window.setInterval(schedule, 30);
  }

  /** A short figure: rising for a point or a win, falling when the time is up. */
  function cue(frequencies: number[], voice: Voice = 'blip') {
    const audio = muted ? undefined : ready();
    if (!audio) return;
    frequencies.forEach((frequency, index) => play(audio, { voice, frequency }, audio.currentTime + index * 0.11, audio.destination));
  }

  return {
    start,
    stop,
    hurry: () => void (urgent = true),
    point: () => cue([659.3, 880, 1318.5]),
    miss: () => {
      const audio = muted ? undefined : ready();
      if (audio) wrong(audio);
    },
    win: () => cue([523.3, 659.3, 784, 1046.5, 784, 1046.5]),
    timeUp: () => cue([440, 329.6, 220]),
    get playing() {
      return timer !== undefined;
    },
    get muted() {
      return muted;
    },
    set muted(value: boolean) {
      muted = value;
      if (value) stop();
    },
  };
}
