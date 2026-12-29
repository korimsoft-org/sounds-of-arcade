import {useAppSelector} from '../../store/hooks.ts';
import type {TrackLine} from '../../track/track.ts';
import type {Pattern} from '../pattern.ts';
import PatternEditor from '../pattern-editor/PatternEditor.tsx';
import PatternPicker from '../pattern-picker/PatternPicker.tsx';
import {selectOpenPattern} from '../selectors.ts';
import './PatternStrip.css';

type PatternStripProps = {
  lines: TrackLine[];
};

function PatternStrip(props: PatternStripProps) {
  const openPattern: Pattern | undefined = useAppSelector(selectOpenPattern);

  return (
    <div className="pattern-strip">
      <PatternPicker />
      {openPattern && (
        <PatternEditor
          key={openPattern.id}
          pattern={openPattern}
          lines={props.lines}
        />
      )}
    </div>
  );
}

export default PatternStrip;
