import {describe, expect, it} from '@jest/globals';
import {screen} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {type AppStore, createAppStore} from '../../store/store.ts';
import RefusalDialog from './RefusalDialog.tsx';

function renderDialog(refusal: string | null): AppStore {
  const store: AppStore = createAppStore({
    openSound: {waitingConfig: null, refusal},
  });
  renderWithStore(<RefusalDialog />, store);
  return store;
}

function dialog(): HTMLDialogElement {
  return screen.getByRole('dialog', {hidden: true});
}

describe('RefusalDialog', () => {
  it('stays closed while no file is refused', () => {
    renderDialog(null);

    expect(dialog().open).toBe(false);
  });

  it('shows why the file is refused, until OK', async () => {
    const store: AppStore = renderDialog('Row 2 has no delay');
    const wasOpen: boolean = screen.getByRole<HTMLDialogElement>('dialog', {
      name: 'The file was not opened',
    }).open;
    const message: string | undefined =
      screen.getByText('Row 2 has no delay').textContent;

    await userEvent.click(screen.getByRole('button', {name: 'OK'}));

    expect([
      wasOpen,
      message,
      dialog().open,
      store.getState().openSound.refusal,
    ]).toStrictEqual([true, 'Row 2 has no delay', false, null]);
  });
});
