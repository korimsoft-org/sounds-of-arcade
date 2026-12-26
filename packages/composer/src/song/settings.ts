import type {Interval} from 'korimsoft-korimath';

// A MIDI file holds the top number in one byte.
export const numeratorLimits: Interval = {lower: 2, upper: 255};

export const tempoLimits: Interval = {lower: 40, upper: 240};

export const barCountLimits: Interval = {lower: 1, upper: 128};
