import {beforeEach, describe, expect, it} from '@jest/globals';
import {fireEvent, screen} from '@testing-library/react';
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

describe('PatternNameField', () => {
  beforeEach(() => {
    store = aSongStore({drumPatterns: sliceStateOf([verse])});
    renderWithStore(<PatternNameField pattern={verse} />, store);
  });

  it.each([
    {name: 'Enter', commit: () => fireEvent.keyDown(field(), {key: 'Enter'})},
    {name: 'leaving the field', commit: () => fireEvent.blur(field())},
  ])('renames the pattern on $name, not while typing', ({commit}) => {
    fireEvent.change(field(), {target: {value: 'Intro'}});
    const nameWhileTyping: string | undefined = storedName();

    commit();

    expect([nameWhileTyping, storedName()]).toStrictEqual(['Verse', 'Intro']);
  });

  it('goes back to the name of the pattern on Escape', () => {
    fireEvent.change(field(), {target: {value: 'Intro'}});

    fireEvent.keyDown(field(), {key: 'Escape'});
    fireEvent.blur(field());

    expect([field().getAttribute('value'), storedName()]).toStrictEqual([
      'Verse',
      'Verse',
    ]);
  });
});
