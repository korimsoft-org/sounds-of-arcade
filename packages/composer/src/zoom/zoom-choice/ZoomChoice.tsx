import {useId} from 'react';
import {RadioChoice} from 'sounds-of-arcade-ui';
import {useAppDispatch, useAppSelector} from '../../store/hooks.ts';
import type {AppDispatch} from '../../store/store.ts';
import {selectZoom} from '../selectors.ts';
import {Zoom, zoomNames} from '../zoom.ts';
import {zoomPicked} from '../zoomSlice.ts';

const zooms: Zoom[] = Object.values(Zoom);

function ZoomChoice() {
  const groupName: string = useId();
  const pickedZoom: Zoom = useAppSelector(selectZoom);
  const dispatch: AppDispatch = useAppDispatch();

  function pick(zoom: Zoom): void {
    dispatch(zoomPicked(zoom));
  }

  return (
    <RadioChoice
      legend="Zoom"
      name={groupName}
      options={zooms}
      optionNames={zoomNames}
      picked={pickedZoom}
      onPick={pick}
    />
  );
}

export default ZoomChoice;
