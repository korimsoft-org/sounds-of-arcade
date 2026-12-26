import type {
  AudioOutput,
  Note,
  PlayingNote,
} from '../playback/audio-output/audio-output.ts';

export type FakeNote = Note & {
  stoppedAt: number | null;
  end: () => void;
};

// For tests: Web Audio cannot run in jsdom.
export class FakeAudioOutput implements AudioOutput {
  seconds: number = 0;
  notes: FakeNote[] = [];

  currentTime(): number {
    return this.seconds;
  }

  play(note: Note, onEnded: () => void): PlayingNote {
    const fakeNote: FakeNote = {...note, stoppedAt: null, end: onEnded};
    this.notes.push(fakeNote);
    return {
      stopAt: (time: number): void => {
        fakeNote.stoppedAt = time;
      },
    };
  }
}
