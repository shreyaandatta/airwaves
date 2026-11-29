// Web MIDI output: Airwaves as a hardware/DAW controller. Every finger
// press mirrors to the selected MIDI output alongside the built-in
// synth, so the instrument can drive any external synth or DAW track.
// Access is requested lazily (it prompts the user), only when they
// enable MIDI from the dock.

let access = null;
let output = null;
let onPortsChanged = null;

const CHANNEL = 0; // channel 1
const NOTE_ON = 0x90 | CHANNEL;
const NOTE_OFF = 0x80 | CHANNEL;
const CONTROL_CHANGE = 0xb0 | CHANNEL;
const ALL_NOTES_OFF = 123;

export function midiSupported() {
  return typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator;
}

// Prompts for MIDI permission on first call. `portsChanged` re-fires
// whenever devices are plugged/unplugged so the UI can refresh its list.
export async function enableMidi(portsChanged) {
  onPortsChanged = portsChanged ?? onPortsChanged;
  if (!access) {
    access = await navigator.requestMIDIAccess({ sysex: false });
    access.addEventListener('statechange', () => {
      // Selected device unplugged: fall back to "off" rather than a dead port.
      if (output && output.state === 'disconnected') output = null;
      onPortsChanged?.(listOutputs());
    });
  }
  return listOutputs();
}

export function listOutputs() {
  if (!access) return [];
  return [...access.outputs.values()].map((port) => ({ id: port.id, name: port.name }));
}

export function selectOutput(id) {
  midiAllNotesOff(); // don't strand held notes on the previous device
  output = (id && access?.outputs.get(id)) || null;
  return output !== null;
}

export function midiActive() {
  return output !== null;
}

export function midiNoteOn(midi, velocity01) {
  if (!output) return;
  const velocity = Math.max(1, Math.min(127, Math.round(velocity01 * 127)));
  output.send([NOTE_ON, midi & 0x7f, velocity]);
}

export function midiNoteOff(midi) {
  output?.send([NOTE_OFF, midi & 0x7f, 0]);
}

export function midiAllNotesOff() {
  output?.send([CONTROL_CHANGE, ALL_NOTES_OFF, 0]);
}
