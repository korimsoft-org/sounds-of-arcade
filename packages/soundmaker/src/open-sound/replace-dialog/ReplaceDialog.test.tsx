import {describe, expect, it} from '@jest/globals';
import {act, screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {selectSoundConfig} from '../../save-export/selectors.ts';
import type {SoundConfig} from '../../save-export/sound-config.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import ReplaceDialog from './ReplaceDialog.tsx';

const quiet: SoundConfig = {
  ...selectSoundConfig(createAppStore().getState()),
  masterLevel: 0.3,
};

function renderDialog(waitingConfig: SoundConfig | null): AppStore {
  const store: AppStore = createAppStore({
    masterLevel: 0.9,
    openSound: {waitingConfig, refusal: null},
  });
  renderWithStore(<ReplaceDialog />, store);
  return store;
}

function dialog(): HTMLDialogElement {
  return screen.getByRole('dialog', {hidden: true});
}

function outcome(store: AppStore): unknown[] {
  return [
    dialog().open,
    store.getState().masterLevel,
    store.getState().openSound.waitingConfig,
  ];
}

describe('ReplaceDialog', () => {
  it('stays closed while no config waits', () => {
    renderDialog(null);

    expect(dialog().open).toBe(false);
  });

  it('asks whether to replace the current sound while a config waits', () => {
    renderDialog(quiet);

    expect(
      screen.getByRole<HTMLDialogElement>('dialog', {
        name: 'Replace the current sound?',
      }).open,
    ).toBe(true);
  });

  it('opens the waiting config on Replace', async () => {
    const store: AppStore = renderDialog(quiet);

    await userEvent.click(screen.getByRole('button', {name: 'Replace'}));

    expect(outcome(store)).toStrictEqual([false, 0.3, null]);
  });

  it.each([
    {
      way: 'Cancel',
      leave: (): Promise<void> =>
        userEvent.click(screen.getByRole('button', {name: 'Cancel'})),
    },
    {
      way: 'Escape, on which the browser closes it',
      leave: (): Promise<void> => act(async () => dialog().close()),
    },
  ])(
    'keeps the design on $way',
    async ({leave}: {leave: () => Promise<void>}) => {
      const store: AppStore = renderDialog(quiet);

      await leave();

      expect(outcome(store)).toStrictEqual([false, 0.9, null]);
    },
  );
});
