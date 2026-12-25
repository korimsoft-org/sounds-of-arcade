import type {DragEvent, KeyboardEvent} from 'react';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, RootState} from '../../store/store.ts';
import {selectHeldTool, selectIsToolUsable} from '../selectors.ts';
import {type Tool, toolNames} from '../tool.ts';
import {toolHeld, toolReleased} from '../toolboxSlice.ts';
import './ToolTile.css';

type ToolTileProps = {
  tool: Tool;
};

function ToolTile(props: ToolTileProps) {
  const isHeld: boolean = useAppSelector(
    (state: RootState) => selectHeldTool(state) === props.tool,
  );
  const isUsable: boolean = useAppSelector((state: RootState) =>
    selectIsToolUsable(state, props.tool),
  );
  const dispatch: AppDispatch = useAppDispatch();
  const name: string = toolNames[props.tool];

  function holdOrRelease(): void {
    if (isUsable) {
      dispatch(isHeld ? toolReleased() : toolHeld(props.tool));
    }
  }

  function pressKey(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      holdOrRelease();
    }
  }

  function startDrag(event: DragEvent<HTMLDivElement>): void {
    // Firefox starts no drag without data.
    event.dataTransfer.setData('text/plain', name);
    event.dataTransfer.effectAllowed = 'copy';
    dispatch(toolHeld(props.tool));
  }

  function endDrag(): void {
    dispatch(toolReleased());
  }

  // Not a button element: Firefox does not let one be dragged.
  return (
    <div
      role="button"
      tabIndex={isUsable ? 0 : -1}
      className="glow-button tool-tile"
      aria-label={`Add ${name}`}
      aria-pressed={isHeld}
      aria-disabled={!isUsable}
      title={
        isUsable
          ? `Drag ${name} onto a row, or click it and then a row`
          : `Every row has ${name} already`
      }
      draggable={isUsable}
      onClick={holdOrRelease}
      onKeyDown={pressKey}
      onDragStart={startDrag}
      onDragEnd={endDrag}
    >
      {name}
    </div>
  );
}

export default ToolTile;
