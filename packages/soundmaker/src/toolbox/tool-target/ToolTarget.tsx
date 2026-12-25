import {type DragEvent, useState} from 'react';
import type {RowId} from '../../row/row-id.ts';
import {toolAdded} from '../../row/rowsSlice.ts';
import {selectRowNumber} from '../../row/selectors.ts';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, RootState} from '../../store/store.ts';
import {selectToolForRow} from '../selectors.ts';
import {type Tool, toolNames} from '../tool.ts';
import './ToolTarget.css';

type ToolTargetProps = {
  rowId: RowId;
};

// Covers its row while a tool the row lacks is held, so a click there adds the tool instead of opening a box.
function ToolTarget(props: ToolTargetProps) {
  const tool: Tool | null = useAppSelector((state: RootState) =>
    selectToolForRow(state, props.rowId),
  );
  const rowNumber: number = useAppSelector((state: RootState) =>
    selectRowNumber(state, props.rowId),
  );
  const dispatch: AppDispatch = useAppDispatch();
  const [isDraggedOver, setIsDraggedOver] = useState<boolean>(false);

  if (tool === null) {
    return null;
  }

  const addTool = (): void => {
    setIsDraggedOver(false);
    dispatch(toolAdded({rowId: props.rowId, tool}));
  };

  // Without preventDefault the browser refuses the drop.
  function dragOver(event: DragEvent<HTMLButtonElement>): void {
    event.preventDefault();
    setIsDraggedOver(true);
  }

  function dragLeave(): void {
    setIsDraggedOver(false);
  }

  function drop(event: DragEvent<HTMLButtonElement>): void {
    event.preventDefault();
    addTool();
  }

  return (
    <button
      type="button"
      className={`tool-target${isDraggedOver ? ' is-dragged-over' : ''}`}
      onClick={addTool}
      onDragOver={dragOver}
      onDragLeave={dragLeave}
      onDrop={drop}
    >
      Add {toolNames[tool]} to row {rowNumber}
    </button>
  );
}

export default ToolTarget;
