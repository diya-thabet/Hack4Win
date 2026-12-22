// Two short notes made by the browser: no file to load. Off is remembered.
export const soundOn = () => {
  try {
    return localStorage.sound !== "off";
  } catch {
    return true;
  }
};

export function setSound(on: boolean) {
  try {
    localStorage.sound = on ? "on" : "off";
  } catch {
    // Private browsing: the choice just isn't remembered.
  }
}

let audio: AudioContext | null = null;

export function chime(notes = [660, 880]) {
  if (!soundOn()) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    notes.forEach((frequency, i) => {
      const at = audio!.currentTime + i * 0.22;
      const note = audio!.createOscillator();
      const volume = audio!.createGain();
      note.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, at);
      volume.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
      note.connect(volume).connect(audio!.destination);
      note.start(at);
      note.stop(at + 0.65);
    });
  } catch {
    // No sound on this device: the screen still shows the alert.
  }
}
