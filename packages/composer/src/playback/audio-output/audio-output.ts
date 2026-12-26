export type Note = {
  key: number;
  gain: number;
  startTime: number;
};

export type PlayingNote = {
  stopAt: (time: number) => void;
};

export type AudioOutput = {
  currentTime: () => number;
  play: (note: Note, onEnded: () => void) => PlayingNote;
};

export type AudioOutputFactory = () => Promise<AudioOutput>;
