import type {Point} from 'korimsoft-korimath';
import {createPortal} from 'react-dom';
import type {Pattern} from '../pattern.ts';
import {patternTintClass} from '../pattern-tint.ts';
import '../pattern-tint.css';
import './PatternDragLabel.css';

type PatternDragLabelProps = {
  pattern: Pattern;
  pointer: Point;
};

function PatternDragLabel(props: PatternDragLabelProps) {
  const {pattern, pointer}: PatternDragLabelProps = props;

  return createPortal(
    <div
      className={`pattern-drag-label ${patternTintClass(pattern)}`}
      style={{left: pointer.x, top: pointer.y}}
      aria-hidden
    >
      {pattern.name}
    </div>,
    document.body,
  );
}

export default PatternDragLabel;
