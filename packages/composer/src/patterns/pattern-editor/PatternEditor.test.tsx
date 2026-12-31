import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {
  type RenderWithPlayerResult,
  renderWithPlayer,
} from '../../fixtures/render-with-player.tsx';
import {playbackStarted} from '../../playback/playbackSlice.ts';
import {
  selectIsPlaying,
  selectPlayingPatternId,
} from '../../playback/selectors.ts';
import {selectPatterns} from '../../song/selectors.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {patternOpened} from '../editorSlice.ts';
import type {Pattern} from '../pattern.ts';
import {selectOpenPattern} from '../selectors.ts';
import PatternEditor from './PatternEditor.tsx';

const verse: Pattern = aPattern({id: 'verse', name: 'Verse'});

let store: AppStore;
let page: RenderWithPlayerResult;

async function click(name: string): Promise<void> {
  await userEvent.click(screen.getByRole('button', {name}));
}

describe('PatternEditor', () => {
  beforeEach(() => {
    store = aSongStore({drumPatterns: sliceStateOf([verse])});
    store.dispatch(patternOpened('verse'));
    page = renderWithPlayer(
      <PatternEditor pattern={verse} lines={[{key: 36, name: 'Kick'}]} />,
      store,
    );
  });

  it('plays the pattern alone, and stops it', async () => {
    await click('Play pattern');
    const idWhilePlaying: string | null = selectPlayingPatternId(
      store.getState(),
    );
    await click('Stop pattern');

    expect([
      idWhilePlaying,
      selectPlayingPatternId(store.getState()),
    ]).toStrictEqual(['verse', null]);
  });

  it('stops its pattern when it goes', async () => {
    await click('Play pattern');

    page.unmount();

    expect(selectPlayingPatternId(store.getState())).toBeNull();
  });

  it('leaves the song playing that took over from its pattern', async () => {
    await click('Play pattern');

    act(() => {
      store.dispatch(playbackStarted());
    });

    expect(selectIsPlaying(store.getState())).toBe(true);
  });

  it('closes, and keeps the pattern', async () => {
    await click('Close');

    expect([
      selectOpenPattern(store.getState()),
      selectPatterns(store.getState()),
    ]).toStrictEqual([undefined, [verse]]);
  });

  it('deletes the pattern while the song plays on', async () => {
    act(() => {
      store.dispatch(playbackStarted());
    });

    await click('Delete pattern');

    expect([
      selectPatterns(store.getState()),
      selectIsPlaying(store.getState()),
    ]).toStrictEqual([[], true]);
  });
});
