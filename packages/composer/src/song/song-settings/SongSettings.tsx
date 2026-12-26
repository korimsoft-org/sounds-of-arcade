import type {ChangeEvent} from 'react';
import {NumberField} from 'sounds-of-arcade-ui';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {editEnded} from '../../undo/undoable.ts';
import {
  selectBarCount,
  selectBeatsPerMinute,
  selectTimeSignature,
} from '../selectors.ts';
import {barCountLimits, numeratorLimits, tempoLimits} from '../settings.ts';
import {
  barCountSet,
  denominatorPicked,
  numeratorSet,
  tempoSet,
} from '../songSlice.ts';
import {BeatUnit, type TimeSignature} from '../time-signature.ts';
import './SongSettings.css';

const beatUnits: BeatUnit[] = Object.values(BeatUnit);

function SongSettings() {
  const timeSignature: TimeSignature = useAppSelector(selectTimeSignature);
  const beatsPerMinute: number = useAppSelector(selectBeatsPerMinute);
  const barCount: number = useAppSelector(selectBarCount);
  const dispatch: AppDispatch = useAppDispatch();

  function setNumerator(numerator: number): void {
    dispatch(numeratorSet(numerator));
  }

  function pickDenominator(event: ChangeEvent<HTMLSelectElement>): void {
    const pickedUnit: BeatUnit | undefined = beatUnits.find(
      (unit: BeatUnit) => String(unit) === event.target.value,
    );
    if (pickedUnit !== undefined) {
      dispatch(denominatorPicked(pickedUnit));
    }
  }

  function setTempo(tempo: number): void {
    dispatch(tempoSet(tempo));
  }

  function setBarCount(bars: number): void {
    dispatch(barCountSet(bars));
  }

  function endEdit(): void {
    dispatch(editEnded());
  }

  return (
    <div className="song-settings" onBlur={endEdit}>
      <div className="time-signature">
        <NumberField
          label="Time signature"
          value={timeSignature.numerator}
          limits={numeratorLimits}
          step={1}
          onCommit={setNumerator}
        />
        /
        <select
          className="glow-field"
          aria-label="Time signature, bottom number"
          value={timeSignature.denominator}
          onChange={pickDenominator}
        >
          {beatUnits.map((unit: BeatUnit) => (
            <option key={unit} value={unit}>
              {unit}
            </option>
          ))}
        </select>
      </div>
      <NumberField
        label="Tempo (BPM)"
        value={beatsPerMinute}
        limits={tempoLimits}
        step={1}
        onCommit={setTempo}
      />
      <NumberField
        label="Length (bars)"
        value={barCount}
        limits={barCountLimits}
        step={1}
        onCommit={setBarCount}
      />
    </div>
  );
}

export default SongSettings;
