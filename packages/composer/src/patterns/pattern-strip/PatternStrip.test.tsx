import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {sliceStateOf} from '../../store/slice-state.ts';
import PatternStrip from './PatternStrip.tsx';

function renderStrip(): void {
  renderWithPlayer(
    <PatternStrip lines={[{key: 36, name: 'Kick'}]} />,
    aSongStore({
      drumPatterns: sliceStateOf([
        aPattern({id: 'verse', name: 'Verse'}),
        aPattern({id: 'chorus', name: 'Chorus'}),
      ]),
    }),
  );
}

async function clickPencilOf(name: string): Promise<void> {
  await userEvent.click(screen.getByRole('button', {name: `Edit ${name}`}));
}

function editedName(): string {
  return screen.getByLabelText<HTMLInputElement>('Name').value;
}

describe('PatternStrip', () => {
  it('shows no editor before a pencil is clicked', () => {
    renderStrip();

    expect(screen.queryByLabelText('Name')).toBeNull();
  });

  it('shows the editor of the pattern whose pencil was clicked last', async () => {
    renderStrip();

    await clickPencilOf('Verse');
    const nameAfterFirstClick: string = editedName();
    await clickPencilOf('Chorus');

    expect([nameAfterFirstClick, editedName()]).toStrictEqual([
      'Verse',
      'Chorus',
    ]);
  });
});
