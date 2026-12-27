import {describe, expect, it} from '@jest/globals';
import {type RenderResult, fireEvent, waitFor} from '@testing-library/react';
import {renderWithStore} from '../../fixtures/render-with-store.tsx';
import {aSoundFile} from '../../fixtures/a-sound-file.ts';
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
  const {container}: RenderResult = renderWithStore(<FileDropArea />, store);
  return (): boolean => container.querySelector('.file-drop-area') !== null;
}

describe('FileDropArea', () => {
  it('highlights the page while a file is dragged over it, until it leaves the window', () => {
    const isHighlighted: () => boolean = renderArea();

    const isHighlightedBefore: boolean = isHighlighted();
    fireEvent.dragOver(document.body, draggedFile);
    const isHighlightedDuringDrag: boolean = isHighlighted();
    dragLeaveTo(document.body);
    const isHighlightedOverAnotherElement: boolean = isHighlighted();
    dragLeaveTo(null);

    expect([
      isHighlightedBefore,
      isHighlightedDuringDrag,
      isHighlightedOverAnotherElement,
      isHighlighted(),
    ]).toStrictEqual([false, true, true, false]);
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
    fireEvent.dragOver(document.body, draggedFile);

    const isLeftToBrowser: boolean = fireEvent.drop(document.body, {
      dataTransfer: {types: ['Files'], files: [aSoundFile({masterLevel: 0.3})]},
    });

    await waitFor(() => expect(store.getState().masterLevel).toBe(0.3));
    expect([isLeftToBrowser, isHighlighted()]).toStrictEqual([false, false]);
  });
});
