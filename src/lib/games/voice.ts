/**
 * Reads English aloud. Words with a recorded file play it, so they sound the same on every device.
 * Anything else uses a voice installed on the device, never an online one, so no text leaves it.
 * Browsers list voices in any order and the first British one is often the most robotic.
 */
import recorded from './audio-manifest.json' with { type: 'json' };
import { url } from '../url.ts';

const files: Record<string, string> = recorded;
let playing: HTMLAudioElement | undefined;

type Voice = Pick<SpeechSynthesisVoice, 'name' | 'lang'> & { localService?: boolean };

const NATURAL = /natural|neural|premium|enhanced|siri/i;
const ONLINE = /google|online/i;
/** Synthetic or novelty voices, used only when there is nothing else. */
const ROBOTIC = /compact|espeak|eloquence|\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;

const quality = ({ name }: Voice) => (ROBOTIC.test(name) ? -1 : NATURAL.test(name) ? 2 : ONLINE.test(name) ? 1 : 0);

/** The voice to read with: of the accent asked for if the device has one of its own, else any English one. */
export function deviceVoice<T extends Voice>(voices: readonly T[], lang = 'en-GB'): T | undefined {
  const local = voices.filter((voice) => voice.localService);
  const accent = lang === 'en-GB' ? bestBritishVoice(local) : local.find((voice) => voice.lang.replace('_', '-') === lang);
  return accent ?? local.find((voice) => voice.lang.startsWith('en'));
}

/** The best British voice in the list, or nothing when the list has none. */
export function bestBritishVoice<T extends Voice>(voices: readonly T[]): T | undefined {
  return voices.filter((voice) => voice.lang.replace('_', '-') === 'en-GB').sort((a, b) => quality(b) - quality(a))[0];
}

// Some browsers only start loading their voices when first asked.
if ('speechSynthesis' in globalThis) speechSynthesis.getVoices();

export function stopSpeaking() {
  playing?.pause();
  playing = undefined;
  if ('speechSynthesis' in globalThis) speechSynthesis.cancel();
}

export function isSpeaking() {
  return Boolean(playing && !playing.paused) || ('speechSynthesis' in globalThis && speechSynthesis.speaking);
}

/** True when `sayBritish(text)` will be heard: there is a recording or a voice on the device. */
export function canSay(text: string, key = text) {
  return key in files || ('speechSynthesis' in globalThis && Boolean(deviceVoice(speechSynthesis.getVoices())));
}

/** Runs `update` now and again whenever the browser finishes loading its voices. */
export function onVoices(update: () => void) {
  update();
  if ('speechSynthesis' in globalThis) speechSynthesis.addEventListener('voiceschanged', update);
}

function speak(text: string, lang?: string) {
  if (!('speechSynthesis' in globalThis)) return;
  const voice = deviceVoice(speechSynthesis.getVoices(), lang);
  if (!voice) return;
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = voice.lang;
  speech.rate = 0.85;
  speech.voice = voice;
  speechSynthesis.speak(speech);
}

/**
 * `key` names the recording when the same words are read in another voice: "Ana: …" for a line of a
 * dialogue, "en-US: …" for an American form. `lang` is the accent wanted from the device otherwise.
 */
export function sayBritish(text: string, key = text, lang?: string) {
  stopSpeaking();
  const file = files[key];
  if (!file) return speak(text, lang);
  playing = new Audio(url(`audio/${file}`));
  // A file that cannot be played falls back to the device voice; one stopped on purpose does not.
  playing.play().catch((error: Error) => {
    if (error.name !== 'AbortError') speak(text, lang);
  });
}
