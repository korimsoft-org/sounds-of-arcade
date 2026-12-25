import {describe, expect, it, jest} from '@jest/globals';
import {
  type RenderResult,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import {Provider} from 'react-redux';
import {selectSoundConfig} from '../../save-export/selectors.ts';
import {toConfigJson} from '../../save-export/sound-config.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import OpenButton from './OpenButton.tsx';

function renderButton(store: AppStore): HTMLInputElement {
  const {container}: RenderResult = render(
    <Provider store={store}>
      <OpenButton />
    </Provider>,
  );
  const picker: HTMLInputElement | null =
    container.querySelector('input[type="file"]');
  if (picker === null) {
    throw new Error('The Open button has no file picker');
  }
  return picker;
}

describe('OpenButton', () => {
  it('shows an open folder, and the file picker for one JSON file on a click', () => {
    const picker: HTMLInputElement = renderButton(createAppStore());
    const showPicker = jest.spyOn(picker, 'click').mockReturnValue(undefined);
    const button: HTMLElement = screen.getByRole('button', {name: 'Open'});

    fireEvent.click(button);

    expect([
      button.querySelector('svg')?.dataset.icon,
      showPicker.mock.calls.length,
      picker.accept,
      picker.multiple,
    ]).toStrictEqual(['open', 1, '.json,application/json', false]);
  });

  it('opens the picked file', async () => {
    const store: AppStore = createAppStore();
    const picker: HTMLInputElement = renderButton(store);
    const json: string = toConfigJson({
      ...selectSoundConfig(store.getState()),
      masterLevel: 0.3,
    });

    fireEvent.change(picker, {
      target: {files: [new File([json], 'quiet.json')]},
    });

    await waitFor(() => expect(store.getState().masterLevel).toBe(0.3));
  });
});
