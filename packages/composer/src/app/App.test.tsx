import {beforeEach, describe, expect, it} from '@jest/globals';
import {screen, within} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {fakeScrollIntoView} from '../fixtures/fake-scroll-into-view.ts';
import {clickCell, getCell, queryCell} from '../fixtures/hit-cells.ts';
import {renderWithPlayer} from '../fixtures/render-with-player.tsx';
import {createAppStore} from '../store/store.ts';
import App from './App.tsx';

function editorName(): string | null | undefined {
  return document.querySelector('.pattern-editor')?.getAttribute('aria-label');
}

describe('App', () => {
  fakeScrollIntoView();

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
    expect(queryCell(drum, 1, 1)).not.toBeNull();
  });

  it('places a picked starter pattern as a block', async () => {
    await userEvent.click(screen.getByRole('button', {name: 'Basic beat'}));
    await clickCell('Kick', 2, 3);

    expect(
      screen.queryByRole('button', {name: 'Basic beat, bar 2, beat 1'}),
    ).not.toBeNull();
  });

  it('places an accent and takes it back with undo', async () => {
    const cell: HTMLElement = getCell('Snare', 1, 5);

    await userEvent.click(screen.getByLabelText('Accent'));
    await userEvent.click(cell);
    const placedTitle: string | null = cell.getAttribute('title');
    await userEvent.click(screen.getByRole('button', {name: 'Undo'}));

    expect([placedTitle, cell.getAttribute('aria-pressed')]).toStrictEqual([
      'Accent, velocity 120',
      'false',
    ]);
  });

  it('saves the marked bar as a pattern, whose edits its block shows', async () => {
    const kickOnTrack: HTMLElement = getCell('Kick', 1, 1);
    await userEvent.click(kickOnTrack);
    await userEvent.click(
      screen.getByRole('button', {name: 'Save as pattern'}),
    );
    const titleInBlock: string | null = kickOnTrack.getAttribute('title');

    const editor: HTMLElement = screen.getByRole('region', {
      name: 'Pattern Pattern 1',
    });
    await clickCell('Kick', 1, 1, editor);

    expect([titleInBlock, kickOnTrack.getAttribute('title')]).toStrictEqual([
      'Normal, velocity 90, in the pattern Pattern 1',
      'in the pattern Pattern 1',
    ]);
  });

  it('saves beat 2 of bar 1 to beat 2 of bar 2 as a pattern by the keyboard alone', async () => {
    screen.getByRole('button', {name: 'Mark beats in bar 1'}).focus();
    await userEvent.keyboard(
      '{Enter}{ArrowRight}{Shift>}{ArrowRight>4/}{/Shift}',
    );
    const hint: string | null = screen.getByRole('status').textContent;
    screen.getByRole('button', {name: 'Save as pattern'}).focus();
    await userEvent.keyboard('{Enter}');

    expect([
      hint,
      editorName(),
      screen.queryByRole('button', {name: 'Pattern 1, bar 1, beat 2'}) !== null,
    ]).toStrictEqual([
      'Save as pattern makes one of beat 2 of bar 1 to beat 2 of bar 2',
      'Pattern Pattern 1',
      true,
    ]);
  });

  it('closes the editor when an undo takes back the new pattern', async () => {
    await userEvent.click(screen.getByRole('button', {name: 'New pattern'}));
    const isOpenAfterCreation: boolean =
      screen.queryByRole('region', {name: 'Pattern Pattern 1'}) !== null;

    await userEvent.click(screen.getByRole('button', {name: 'Undo'}));

    expect([
      isOpenAfterCreation,
      screen.queryByRole('region', {name: 'Pattern Pattern 1'}),
    ]).toStrictEqual([true, null]);
  });

  it('closes the editor on a tap on the page outside it', async () => {
    await userEvent.click(
      screen.getByRole('button', {name: 'Edit Basic beat'}),
    );
    const nameBeforeTap: string | null | undefined = editorName();

    await userEvent.click(document.body);

    expect([nameBeforeTap, editorName()]).toStrictEqual([
      'Pattern Basic beat',
      undefined,
    ]);
  });

  it.each([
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
    async ({tappedElement, nameAfterTap}) => {
      await userEvent.click(
        screen.getByRole('button', {name: 'Edit Basic beat'}),
      );

      await userEvent.click(tappedElement());

      expect(editorName()).toBe(nameAfterTap);
    },
  );

  it('shows the dynamic picked in the editor in the toolbar too', async () => {
    await userEvent.click(
      screen.getByRole('button', {name: 'Edit Basic beat'}),
    );
    const editor: HTMLElement = screen.getByRole('region', {
      name: 'Pattern Basic beat',
    });

    await userEvent.click(within(editor).getByLabelText('Ghost'));

    expect(
      screen
        .getAllByLabelText<HTMLInputElement>('Ghost')
        .map((input: HTMLInputElement) => input.checked),
    ).toStrictEqual([true, true]);
  });

  it('keeps the editor open when a drag from inside it ends outside', async () => {
    await userEvent.click(
      screen.getByRole('button', {name: 'Edit Basic beat'}),
    );

    await userEvent.pointer([
      {keys: '[MouseLeft>]', target: screen.getByLabelText('Name')},
      {keys: '[/MouseLeft]', target: document.body},
    ]);

    expect(editorName()).toBe('Pattern Basic beat');
  });
});
