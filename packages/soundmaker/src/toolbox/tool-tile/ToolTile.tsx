import type {DragEvent, KeyboardEvent} from 'react';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch, AppState} from '../../store/store.ts';
import {selectHeldTool, selectIsToolUsable} from '../selectors.ts';
import {type Tool, toolNames} from '../tool.ts';
import {toolHeld, toolReleased} from '../toolboxSlice.ts';
import './ToolTile.css';

type ToolTileProps = {
  tool: Tool;
};

function ToolTile(props: ToolTileProps) {
  const isHeld: boolean = useAppSelector(
    (state: AppState) => selectHeldTool(state) === props.tool,
  );
  const isUsable: boolean = useAppSelector((state: AppState) =>
    selectIsToolUsable(state, props.tool),
  );
  const canBePressed: boolean = isUsable || isHeld;
  const dispatch: AppDispatch = useAppDispatch();
  const name: string = toolNames[props.tool];

  let tileTitle: string = `Every row has ${name} already`;
  if (isUsable) {
    tileTitle = `Drag ${name} onto a row, or click it and then a row`;
  } else if (isHeld) {
    tileTitle = `Every row has ${name} already: click to let it go`;
  }

  function holdOrRelease(): void {
    if (canBePressed) {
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
      tabIndex={canBePressed ? 0 : -1}
      className="glow-button tool-tile"
      aria-label={`Add ${name}`}
      aria-pressed={isHeld}
      aria-disabled={!canBePressed}
      title={tileTitle}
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
