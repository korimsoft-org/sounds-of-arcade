import {describe, expect, it} from '@jest/globals';
import {
  type RenderResult,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react';
import {Provider} from 'react-redux';
import {selectSoundConfig} from '../../save-export/selectors.ts';
import {toConfigJson} from '../../save-export/sound-config.ts';
import {type AppStore, createAppStore} from '../../store/store.ts';
import FileDropArea from './FileDropArea.tsx';

const draggedFile = {dataTransfer: {types: ['Files'], files: []}};
const draggedText = {dataTransfer: {types: ['text/plain'], files: []}};

// jsdom has no DragEvent, and fireEvent.dragLeave leaves out the related target.
function dragLeaveTo(relatedTarget: Element | null): void {
  fireEvent(
    document.body,
    new MouseEvent('dragleave', {bubbles: true, relatedTarget}),
  );
}

function renderArea(store: AppStore = createAppStore()): () => boolean {
  const {container}: RenderResult = render(
    <Provider store={store}>
      <FileDropArea />
    </Provider>,
  );
  return (): boolean => container.querySelector('.file-drop-area') !== null;
}

describe('FileDropArea', () => {
  it('highlights the page while a file is dragged over it, until it leaves the window', () => {
    const isHighlighted: () => boolean = renderArea();

    const before: boolean = isHighlighted();
    fireEvent.dragOver(document.body, draggedFile);
    const over: boolean = isHighlighted();
    dragLeaveTo(document.body);
    const overAnotherElement: boolean = isHighlighted();
    dragLeaveTo(null);

    expect([before, over, overAnotherElement, isHighlighted()]).toStrictEqual([
      false,
      true,
      true,
      false,
    ]);
  });

  it('leaves dragged text to the browser', () => {
    const isHighlighted: () => boolean = renderArea();

    const isLeftToBrowser: boolean = fireEvent.dragOver(
      document.body,
      draggedText,
    );

    expect([isHighlighted(), isLeftToBrowser]).toStrictEqual([false, true]);
  });

  it('opens a dropped file in place of the browser, and ends the highlight', async () => {
    const store: AppStore = createAppStore();
    const isHighlighted: () => boolean = renderArea(store);
    const json: string = toConfigJson({
      ...selectSoundConfig(store.getState()),
      masterLevel: 0.3,
    });
    fireEvent.dragOver(document.body, draggedFile);

    const isLeftToBrowser: boolean = fireEvent.drop(document.body, {
      dataTransfer: {types: ['Files'], files: [new File([json], 'a.json')]},
    });

    await waitFor(() => expect(store.getState().masterLevel).toBe(0.3));
    expect([isLeftToBrowser, isHighlighted()]).toStrictEqual([false, false]);
  });
});
