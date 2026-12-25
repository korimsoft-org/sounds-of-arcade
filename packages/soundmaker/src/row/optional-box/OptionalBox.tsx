import type {ComponentType} from 'react';
import CompactBox from '../../compact-box/CompactBox.tsx';
import EnvelopeBox from '../../envelope-box/EnvelopeBox.tsx';
import {selectEnvelopeSummary} from '../../envelope-box/selectors.ts';
import PitchBox from '../../pitch-box/PitchBox.tsx';
import {selectPitchSummary} from '../../pitch-box/selectors.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, RootState} from '../../store/store.ts';
import {Tool, toolNames} from '../../toolbox/tool.ts';
import type {RowId} from '../row-id.ts';
import {toolRemoved} from '../rowsSlice.ts';
import {type RowSelector, selectRow} from '../selectors.ts';
import {type Row, hasTool} from '../settings.ts';

type OptionalBoxProps = {
  rowId: RowId;
  tool: Tool;
};

type BoxContent = {
  selectSummary: RowSelector<string[]>;
  Controls: ComponentType<{rowId: RowId}>;
};

const boxContents: Record<Tool, BoxContent> = {
  [Tool.Pitch]: {selectSummary: selectPitchSummary, Controls: PitchBox},
  [Tool.Envelope]: {
    selectSummary: selectEnvelopeSummary,
    Controls: EnvelopeBox,
  },
};

// The box of a tool, for a row that has it.
function OptionalBox(props: OptionalBoxProps) {
  const isInRow: boolean = useAppSelector((state: RootState): boolean => {
    const row: Row | undefined = selectRow(state, props.rowId);
    return row !== undefined && hasTool(row, props.tool);
  });
  const dispatch: AppDispatch = useAppDispatch();
  const {selectSummary, Controls}: BoxContent = boxContents[props.tool];

  function remove(): void {
    dispatch(toolRemoved({rowId: props.rowId, tool: props.tool}));
  }

  if (!isInRow) {
    return null;
  }

  return (
    <CompactBox
      rowId={props.rowId}
      box={props.tool}
      title={toolNames[props.tool]}
      selectSummary={selectSummary}
      onRemove={remove}
    >
      <Controls rowId={props.rowId} />
    </CompactBox>
  );
}

export default OptionalBox;
