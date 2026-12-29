import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {sliceStateOf} from '../../store/slice-state.ts';
import PatternStrip from './PatternStrip.tsx';

function editedName(): string | undefined {
  return screen.queryByLabelText<HTMLInputElement>('Name')?.value;
}

describe('PatternStrip', () => {
  it('shows the editor of the pattern whose pencil was clicked last, and none before', async () => {
    renderWithPlayer(
      <PatternStrip lines={[{key: 36, name: 'Kick'}]} />,
      aSongStore({
        drumPatterns: sliceStateOf([
          aPattern({id: 'verse', name: 'Verse'}),
          aPattern({id: 'chorus', name: 'Chorus'}),
        ]),
      }),
    );
    const nameOnOpening: string | undefined = editedName();

    await userEvent.click(screen.getByRole('button', {name: 'Edit Verse'}));
    const nameAfterFirstClick: string | undefined = editedName();
    await userEvent.click(screen.getByRole('button', {name: 'Edit Chorus'}));

    expect([nameOnOpening, nameAfterFirstClick, editedName()]).toStrictEqual([
      undefined,
      'Verse',
      'Chorus',
    ]);
  });
});
