import {beforeEach, describe, expect, it} from '@jest/globals';
import {fireEvent, screen, within} from '@testing-library/react';
import {renderWithPlayer} from '../fixtures/render-with-player.tsx';
import {createAppStore} from '../store/store.ts';
import App from './App.tsx';

function editorName(): string | null | undefined {
  return document.querySelector('.pattern-editor')?.getAttribute('aria-label');
}

function tap(element: HTMLElement): void {
  fireEvent.pointerDown(element);
  fireEvent.click(element);
}

describe('App', () => {
  beforeEach(() => {
    renderWithPlayer(<App />, createAppStore());
  });

  it('shows the title composer as its heading', () => {
    expect(screen.getByRole('heading', {level: 1}).textContent).toBe(
      'composer',
    );
  });

  it.each([
    'Kick',
    'Snare',
    'Closed hi-hat',
    'Open hi-hat',
    'Low tom',
    'Crash',
  ])('has a line for the drum %s', (drum: string) => {
    expect(
      screen.queryByRole('button', {name: `${drum}, bar 1, sixteenth 1`}),
    ).not.toBeNull();
  });

  it('places a picked starter pattern as a block', () => {
    fireEvent.click(screen.getByRole('button', {name: 'Basic beat'}));
    fireEvent.click(
      screen.getByRole('button', {name: 'Kick, bar 2, sixteenth 3'}),
    );

    expect(
      screen.queryByRole('button', {name: 'Basic beat, bar 2'}),
    ).not.toBeNull();
  });

  it('places an accent and takes it back with undo', () => {
    const cell: HTMLElement = screen.getByRole('button', {
      name: 'Snare, bar 1, sixteenth 5',
    });

    fireEvent.click(screen.getByLabelText('Accent'));
    fireEvent.click(cell);
    const placedTitle: string | null = cell.getAttribute('title');
    fireEvent.click(screen.getByRole('button', {name: 'Undo'}));

    expect([placedTitle, cell.getAttribute('aria-pressed')]).toStrictEqual([
      'Accent, velocity 120',
      'false',
    ]);
  });

  it('saves the marked bar as a pattern, whose edits its block shows', () => {
    const kickOnTrack: HTMLElement = screen.getByRole('button', {
      name: 'Kick, bar 1, sixteenth 1',
    });
    fireEvent.click(kickOnTrack);
    fireEvent.click(screen.getByRole('button', {name: 'Save as pattern'}));
    const titleInBlock: string | null = kickOnTrack.getAttribute('title');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Kick in the pattern, bar 1, sixteenth 1',
      }),
    );

    expect([titleInBlock, kickOnTrack.getAttribute('title')]).toStrictEqual([
      'Normal, velocity 90, in the pattern Pattern 5',
      'in the pattern Pattern 5',
    ]);
  });

  it('closes the editor when an undo takes back the new pattern', () => {
    fireEvent.click(screen.getByRole('button', {name: 'New pattern'}));
    const isOpenAfterCreation: boolean =
      screen.queryByRole('region', {name: 'Pattern Pattern 5'}) !== null;

    fireEvent.click(screen.getByRole('button', {name: 'Undo'}));

    expect([
      isOpenAfterCreation,
      screen.queryByRole('region', {name: 'Pattern Pattern 5'}),
    ]).toStrictEqual([true, null]);
  });

  it.each([
    {
      place: 'the page outside it',
      tappedElement: () => document.body,
      nameAfterTap: undefined,
    },
    {
      place: 'itself',
      tappedElement: () => screen.getByLabelText('Name'),
      nameAfterTap: 'Pattern Basic beat',
    },
    {
      place: 'the toolbar',
      tappedElement: () => screen.getByLabelText('Tempo (BPM)'),
      nameAfterTap: 'Pattern Basic beat',
    },
    {
      place: 'the pencil of another pattern',
      tappedElement: () => screen.getByRole('button', {name: 'Edit Tom fill'}),
      nameAfterTap: 'Pattern Tom fill',
    },
  ])(
    'shows the editor $nameAfterTap after a tap on $place',
    ({tappedElement, nameAfterTap}) => {
      tap(screen.getByRole('button', {name: 'Edit Basic beat'}));

      tap(tappedElement());

      expect(editorName()).toBe(nameAfterTap);
    },
  );

  it('shows the dynamic picked in the editor in the toolbar too', () => {
    tap(screen.getByRole('button', {name: 'Edit Basic beat'}));
    const editor: HTMLElement = screen.getByRole('region', {
      name: 'Pattern Basic beat',
    });

    fireEvent.click(within(editor).getByLabelText('Ghost'));

    expect(
      screen
        .getAllByLabelText<HTMLInputElement>('Ghost')
        .map((input: HTMLInputElement) => input.checked),
    ).toStrictEqual([true, true]);
  });

  it('keeps the editor open when a drag from inside it ends outside', () => {
    tap(screen.getByRole('button', {name: 'Edit Basic beat'}));

    fireEvent.pointerDown(screen.getByLabelText('Name'));
    fireEvent.click(document.body);

    expect(editorName()).toBe('Pattern Basic beat');
  });
});
