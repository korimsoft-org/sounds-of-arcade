import type {ChangeEvent} from 'react';
import {bendLimits} from 'sounds-of-arcade-synth';
import NumberField from '../number-field/NumberField.tsx';
import {slideSecondsLimits} from '../oscillator-box/settings.ts';
import Panel from '../panel/Panel.tsx';
import {type PitchBoxState, usePitchBox} from './usePitchBox.ts';

const frequencyStep: number = 1;

const slideSecondsStep: number = 0.01;

const bendStep: number = 0.1;

function PitchBox() {
  const {slide, slideLimits, actions}: PitchBoxState = usePitchBox();

  function switchSlide(event: ChangeEvent<HTMLInputElement>): void {
    actions.switchSlide(event.target.checked);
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
        onCommit={actions.setSlideFrequency}
      />
      <NumberField
        label="Slide time (s)"
        disabled={!slide.active}
        limits={slideSecondsLimits}
        step={slideSecondsStep}
        value={slide.seconds}
        onCommit={actions.setSlideSeconds}
      />
      <NumberField
        label="Slide bend"
        disabled={!slide.active}
        limits={bendLimits}
        step={bendStep}
        value={slide.bend}
        onCommit={actions.setSlideBend}
      />
    </Panel>
  );
}

export default PitchBox;
