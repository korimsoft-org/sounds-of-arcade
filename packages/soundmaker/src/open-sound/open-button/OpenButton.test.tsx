import {describe, expect, it, jest} from '@jest/globals';
import {type RenderResult, screen, waitFor} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {aSoundFile} from '../../fixtures/a-sound-file.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import OpenButton from './OpenButton.tsx';

function renderButton(store: AppStore): HTMLInputElement {
  const {container}: RenderResult = renderWithStore(<OpenButton />, store);
  const picker: HTMLInputElement | null =
    container.querySelector('input[type="file"]');
  if (picker === null) {
    throw new Error('The Open button has no file picker');
  }
  return picker;
}

describe('OpenButton', () => {
  it('shows the import icon, and the file picker for one JSON file on a click', async () => {
    const picker: HTMLInputElement = renderButton(createAppStore());
    const showPicker: jest.SpiedFunction<HTMLInputElement['click']> = jest
      .spyOn(picker, 'click')
      .mockReturnValue(undefined);
    const button: HTMLElement = screen.getByRole('button', {name: 'Open'});

    await userEvent.click(button);

    expect([
      button.querySelector('svg')?.dataset.icon,
      showPicker.mock.calls.length,
      picker.accept,
      picker.multiple,
    ]).toStrictEqual(['import', 1, '.json,application/json', false]);
  });

  it('opens the picked file', async () => {
    const store: AppStore = createAppStore();
    const picker: HTMLInputElement = renderButton(store);

    await userEvent.upload(picker, aSoundFile({masterLevel: 0.3}));

    await waitFor(() => expect(store.getState().masterLevel).toBe(0.3));
  });
});
