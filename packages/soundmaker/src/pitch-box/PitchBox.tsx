import type {Interval} from 'korimsoft-korimath';
import type {ChangeEvent} from 'react';
import {bendLimits} from 'sounds-of-arcade-synth';
import NumberField from '../number-field/NumberField.tsx';
import {
  slideBendSet,
  slideFrequencySet,
  slideSecondsSet,
  slideSwitched,
} from '../oscillator-box/oscillatorSlice.ts';
import {
  type PitchSlide,
  slideSecondsLimits,
} from '../oscillator-box/settings.ts';
import type {RowId} from '../row/row-id.ts';
import Panel from '../panel/Panel.tsx';
import {useAppDispatch, useAppSelector} from '../store/hooks.ts';
import type {AppDispatch, RootState} from '../store/store.ts';
import {selectPitchSlide, selectPitchSlideLimits} from './selectors.ts';

const frequencyStep: number = 1;

const slideSecondsStep: number = 0.01;

const bendStep: number = 0.1;

type PitchBoxProps = {
  rowId: RowId;
};

function PitchBox(props: PitchBoxProps) {
  const slide: PitchSlide | undefined = useAppSelector((state: RootState) =>
    selectPitchSlide(state, props.rowId),
  );
  const slideLimits: Interval | undefined = useAppSelector((state: RootState) =>
    selectPitchSlideLimits(state, props.rowId),
  );
  const dispatch: AppDispatch = useAppDispatch();

  function switchSlide(event: ChangeEvent<HTMLInputElement>): void {
    dispatch(slideSwitched({rowId: props.rowId, value: event.target.checked}));
  }

  function setSlideFrequency(hertz: number): void {
    dispatch(slideFrequencySet({rowId: props.rowId, value: hertz}));
  }

  function setSlideSeconds(seconds: number): void {
    dispatch(slideSecondsSet({rowId: props.rowId, value: seconds}));
  }

  function setSlideBend(bend: number): void {
    dispatch(slideBendSet({rowId: props.rowId, value: bend}));
  }

  if (slide === undefined || slideLimits === undefined) {
    return null;
  }

  return (
    <Panel title="Pitch">
      <label className="switch">
        <input
          type="checkbox"
          role="switch"
          checked={slide.active}
          onChange={switchSlide}
        />
        Slide
      </label>
      <NumberField
        label="Slide to (Hz)"
        disabled={!slide.active}
        limits={slideLimits}
        step={frequencyStep}
        value={slide.frequency}
        onCommit={setSlideFrequency}
      />
      <NumberField
        label="Slide time (s)"
        disabled={!slide.active}
        limits={slideSecondsLimits}
        step={slideSecondsStep}
        value={slide.seconds}
        onCommit={setSlideSeconds}
      />
      <NumberField
        label="Slide bend"
        disabled={!slide.active}
        limits={bendLimits}
        step={bendStep}
        value={slide.bend}
        onCommit={setSlideBend}
      />
    </Panel>
  );
}

export default PitchBox;
