import {isInNumberField} from '../../keyboard/is-in-number-field.ts';
import {useWindowKeyDown} from '../../keyboard/use-window-key-down.ts';
import {selectBlocks} from '../../song/selectors.ts';
import {blockRemoved} from '../../song/songSlice.ts';
import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from '../../store/hooks.ts';
import type {AppDispatch, AppStore} from '../../store/store.ts';
import type {Block} from '../block.ts';
import {selectSelectedBlock} from '../selectors.ts';
import TrackBlock from '../track-block/TrackBlock.tsx';

// A Mac's Delete key is Backspace to the browser.
const deleteKeys: string[] = ['Delete', 'Backspace'];

function TrackBlocks() {
  const blocks: Block[] = useAppSelector(selectBlocks);
  const store: AppStore = useAppStore();
  const dispatch: AppDispatch = useAppDispatch();

  function removeOnDelete(event: KeyboardEvent): void {
    const selectedBlock: Block | undefined = selectSelectedBlock(
      store.getState(),
    );
    if (
      selectedBlock !== undefined &&
      deleteKeys.includes(event.key) &&
      !isInNumberField(event)
    ) {
      dispatch(blockRemoved(selectedBlock.id));
    }
  }

  useWindowKeyDown(removeOnDelete);

  return blocks.map((block: Block) => (
    <TrackBlock key={block.id} block={block} />
  ));
}

export default TrackBlocks;
