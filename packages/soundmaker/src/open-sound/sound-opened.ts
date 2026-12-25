import {createAction, nanoid} from '@reduxjs/toolkit';
import type {Row, RowSettings} from '../row/settings.ts';
import type {SoundConfig} from '../save-export/sound-config.ts';

export type OpenedSound = {
  config: SoundConfig;
  rows: Row[];
};

// Every slice that holds a part of the design takes its part from this one action. The ids are made here, as a reducer cannot make random ones.
export const soundOpened = createAction(
  'soundOpened',
  (config: SoundConfig): {payload: OpenedSound} => ({
    payload: {
      config,
      rows: config.rows.map((settings: RowSettings): Row => ({
        ...settings,
        id: nanoid(),
      })),
    },
  }),
);
