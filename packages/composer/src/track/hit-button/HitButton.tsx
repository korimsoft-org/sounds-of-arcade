import type {KeyboardEvent, MouseEvent, PointerEvent} from 'react';
import {dynamicNames, velocityLimits} from '../../dynamics/dynamic.ts';
import type {PatternLook} from '../../patterns/pattern.ts';
import {patternTintClass} from '../../patterns/pattern-tint.ts';
import {useAppDispatch} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {editEnded} from '../../undo/undoable.ts';
import {
  type DragHandlers,
  dragThresholdInPixels,
  useDrag,
} from '../drag/use-drag.ts';
import type {HitSound} from '../track.ts';
import '../../patterns/pattern-tint.css';
import './HitButton.css';

type HitButtonProps = {
  label: string;
  rowName: string;
  bar: number;
  position: number;
  columnsPerBeat: number;
  noteNumber?: number;
  hit: HitSound | undefined;
  blockPattern?: PatternLook;
  canDrag?: boolean;
  onClick: (event: MouseEvent<HTMLElement>) => void;
  onVelocitySet: (velocity: number) => void;
  onPointAt?: () => void;
  onDoubleClick?: () => void;
};

type DragStart = {
  clientY: number;
  velocity: number;
};

const arrowSteps: Partial<Record<string, number>> = {
  ArrowUp: 1,
  ArrowDown: -1,
};

function gridClassName({
  position,
  columnsPerBeat,
  noteNumber = 1,
}: HitButtonProps): string {
  if (noteNumber > 1) {
    return 'hit-button';
  }
  if (position === 0) {
    return 'hit-button is-bar-start';
  }
  return position % columnsPerBeat === 0
    ? 'hit-button is-beat-start'
    : 'hit-button';
}

function buttonClassName(props: HitButtonProps): string {
  const {blockPattern}: HitButtonProps = props;
  const className: string = gridClassName(props);
  return blockPattern === undefined
    ? className
    : `${className} is-in-block ${patternTintClass(blockPattern)}`;
}

function buttonTitle({hit, blockPattern}: HitButtonProps): string | undefined {
  const descriptions: string[] = [
    ...(hit ? [`${dynamicNames[hit.dynamic]}, velocity ${hit.velocity}`] : []),
    ...(blockPattern ? [`in the pattern ${blockPattern.name}`] : []),
  ];
  return descriptions.join(', ') || undefined;
}

function pixelsUp(event: PointerEvent, start: DragStart): number {
  return start.clientY - event.clientY;
}

function HitButton(props: HitButtonProps) {
  const {hit, onVelocitySet}: HitButtonProps = props;
  const editableHit: HitSound | undefined =
    props.blockPattern === undefined ? hit : undefined;
  const dispatch: AppDispatch = useAppDispatch();

  const dragHandlers: DragHandlers = useDrag<DragStart>({
    dragStart: event =>
      editableHit !== undefined && (props.canDrag ?? true)
        ? {clientY: event.clientY, velocity: editableHit.velocity}
        : null,
    isDragged: (event, start) =>
      Math.abs(pixelsUp(event, start)) >= dragThresholdInPixels,
    onDrag: (event, start) =>
      onVelocitySet(start.velocity + Math.round(pixelsUp(event, start))),
    onDragEnd: () => dispatch(editEnded()),
    onClick: props.onClick,
  });

  function stepVelocity(event: KeyboardEvent<HTMLButtonElement>): void {
    const step: number | undefined = arrowSteps[event.key];
    if (editableHit !== undefined && step !== undefined) {
      event.preventDefault();
      onVelocitySet(editableHit.velocity + step);
    }
  }

  function endStepping(event: KeyboardEvent<HTMLButtonElement>): void {
    if (arrowSteps[event.key] !== undefined) {
      dispatch(editEnded());
    }
  }

  return (
    <button
      type="button"
      className={buttonClassName(props)}
      aria-label={props.label}
      data-row={props.rowName}
      data-bar={props.bar + 1}
      data-column={props.position + 1}
      data-note={props.noteNumber}
      aria-pressed={hit !== undefined}
      title={buttonTitle(props)}
      {...dragHandlers}
      onDoubleClick={props.onDoubleClick}
      onPointerEnter={props.onPointAt}
      onFocus={props.onPointAt}
      onKeyDown={stepVelocity}
      onKeyUp={endStepping}
    >
      {hit && (
        <span
          className="hit-level"
          style={{height: `${(hit.velocity / velocityLimits.upper) * 100}%`}}
        />
      )}
    </button>
  );
}

export default HitButton;
