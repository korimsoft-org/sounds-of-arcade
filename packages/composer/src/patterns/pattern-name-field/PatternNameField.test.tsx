import {beforeEach, describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {selectPatternById} from '../../song/selectors.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import type {Pattern} from '../pattern.ts';
import PatternNameField from './PatternNameField.tsx';

const verse: Pattern = aPattern({id: 'verse', name: 'Verse'});

let store: AppStore;

function field(): HTMLElement {
  return screen.getByLabelText('Name');
}

function storedName(): string | undefined {
  return selectPatternById(store.getState(), 'verse')?.name;
}

async function enterName(name: string): Promise<void> {
  await userEvent.clear(field());
  await userEvent.type(field(), name);
}

describe('PatternNameField', () => {
  beforeEach(() => {
    store = aSongStore({drumPatterns: sliceStateOf([verse])});
    renderWithStore(<PatternNameField pattern={verse} />, store);
  });

  it.each([
    {name: 'Enter', commit: () => userEvent.keyboard('{Enter}')},
    {name: 'leaving the field', commit: () => userEvent.tab()},
  ])('renames the pattern on $name, not while typing', async ({commit}) => {
    await enterName('Intro');
    const nameWhileTyping: string | undefined = storedName();

    await commit();

    expect([nameWhileTyping, storedName()]).toStrictEqual(['Verse', 'Intro']);
  });

  it('goes back to the name of the pattern on Escape', async () => {
    await enterName('Intro');

    await userEvent.keyboard('{Escape}');
    await userEvent.tab();

    expect([field().getAttribute('value'), storedName()]).toStrictEqual([
      'Verse',
      'Verse',
    ]);
  });
});
