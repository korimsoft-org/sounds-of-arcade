import {useWindowKeyDown} from 'sounds-of-arcade-ui';
import {isAFieldWithTypingInput} from '../../keyboard/is-a-field-with-typing-input.ts';
import {selectBlocks} from '../../song/selectors.ts';
import {blockRemoved} from '../../song/songSlice.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import type {Block} from '../block.ts';
import {selectSelectedBlock} from '../selectors.ts';
import PatternBlock from '../pattern-block/PatternBlock.tsx';

// A Mac's Delete key is Backspace to the browser.
const deleteKeys: string[] = ['Delete', 'Backspace'];

function PatternBlocks() {
  const blocks: Block[] = useAppSelector(selectBlocks);
  const selectedBlock: Block | undefined = useAppSelector(selectSelectedBlock);
  const dispatch: AppDispatch = useAppDispatch();

  function removeOnDelete(event: KeyboardEvent): void {
    if (
      selectedBlock !== undefined &&
      deleteKeys.includes(event.key) &&
      !isAFieldWithTypingInput(event.target)
    ) {
      dispatch(blockRemoved(selectedBlock.id));
    }
  }

  useWindowKeyDown(removeOnDelete);

  return blocks.map((block: Block) => (
    <PatternBlock key={block.id} block={block} />
  ));
}

export default PatternBlocks;
