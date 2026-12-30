import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {type AppStore, createAppStore} from '../../store/store.ts';
import {soundsFailed} from '../playbackSlice.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {selectIsPlaying} from '../selectors.ts';
import PlayControls from './PlayControls.tsx';

let store: AppStore;

async function press(name: string): Promise<void> {
  await userEvent.click(screen.getByRole('button', {name}));
}

function pressedLoops(): (string | null)[] {
  return screen
    .queryAllByRole('button', {pressed: true})
    .map((button: HTMLElement) => button.textContent);
}

describe('PlayControls', () => {
  beforeEach(() => {
    store = createAppStore();
    renderWithPlayer(<PlayControls />, store);
  });

  it('plays with one button, which then stops', async () => {
    await press('Play');
    const isPlayingAfterPlay: boolean = selectIsPlaying(store.getState());
    await press('Stop');

    expect([
      isPlayingAfterPlay,
      selectIsPlaying(store.getState()),
      screen.queryByRole('button', {name: 'Play'}) === null,
    ]).toStrictEqual([true, false, false]);
  });

  it('has one loop on at a time, the song on opening, and none after a second press', async () => {
    const loopsOnOpening: (string | null)[] = pressedLoops();
    await press('Loop bars');
    const loopsAfterBars: (string | null)[] = pressedLoops();
    await press('Loop bars');

    expect([loopsOnOpening, loopsAfterBars, pressedLoops()]).toStrictEqual([
      ['Loop song'],
      ['Loop bars'],
      [],
    ]);
  });

  it('says when the sounds could not be loaded', () => {
    const alertOnOpening: HTMLElement | null = screen.queryByRole('alert');
    act(() => {
      store.dispatch(soundsFailed());
    });

    expect([
      alertOnOpening,
      screen.getByRole('alert').textContent,
    ]).toStrictEqual([
      null,
      'The drum sounds could not be loaded. Press Play to try again.',
    ]);
  });
});
