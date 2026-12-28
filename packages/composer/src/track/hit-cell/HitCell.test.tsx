import {beforeEach, describe, expect, it} from '@jest/globals';
import {act, fireEvent, screen} from '@testing-library/react';
import {renderWithPlayer} from '../../fixtures/render-with-player.tsx';
import {Dynamic} from '../../dynamics/dynamic.ts';
import {dynamicPicked} from '../../dynamics/dynamicSlice.ts';
import type {
  FakeAudioOutput,
  FakeNote,
} from '../../fixtures/fake-audio-output.ts';
import {fakePointerCapture} from '../../fixtures/fake-pointer-capture.ts';
import {patternStarted, playbackStarted} from '../../playback/playbackSlice.ts';
import {velocityGain} from '../../dynamics/velocity-gain.ts';
import {aPattern} from '../../fixtures/a-pattern.ts';
import {aSongStore} from '../../fixtures/a-song-store.ts';
import type {Block} from '../../patterns/block.ts';
import {type Pattern, PatternUnit} from '../../patterns/pattern.ts';
import {patternPicked} from '../../patterns/placementSlice.ts';
import {
  selectOpenPattern,
  selectPickedPattern,
  selectPointedColumn,
  selectSelectedBlock,
} from '../../patterns/selectors.ts';
import {selectBlocks, selectHitAt} from '../../song/selectors.ts';
import {blockPlaced, hitToggled} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {sliceStateOf} from '../../store/slice-state.ts';
import type {AppStore} from '../../store/store.ts';
import {undone} from '../../undo/undoable.ts';
import type {Place} from '../track.ts';
import HitCell from './HitCell.tsx';

const place: Place = {key: 38, bar: 1, position: 4};

const normalVelocity: number = 90;

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const fillWithAccent: Pattern = aPattern({
  id: 'fill',
  name: 'Fill',
  unit: PatternUnit.Beat,
  unitCount: 1,
  timeSignature: fourFour,
  hits: [{key: 38, column: 0, dynamic: Dynamic.Accent, velocity: 120}],
});

let store: AppStore;
let output: FakeAudioOutput;

function cell(): HTMLElement {
  return screen.getByRole('button', {name: 'Snare, bar 2, sixteenth 5'});
}

function velocity(): number | undefined {
  return selectHitAt(store.getState(), place)?.velocity;
}

function pickDynamic(dynamic: Dynamic): void {
  act(() => {
    store.dispatch(dynamicPicked(dynamic));
  });
}

function placeNormalHit(): void {
  act(() => {
    store.dispatch(hitToggled({place, dynamic: Dynamic.Normal}));
  });
}

function undo(): void {
  act(() => {
    store.dispatch(undone());
  });
}

function drag(...heights: number[]): void {
  fireEvent.pointerDown(cell(), {button: 0, clientY: 100});
  for (const clientY of heights) {
    fireEvent.pointerMove(cell(), {clientY});
  }
  fireEvent.pointerUp(cell());
  fireEvent.click(cell());
}

describe('HitCell', () => {
  fakePointerCapture();

  beforeEach(() => {
    store = aSongStore({
      timeSignature: fourFour,
      bars: 2,
      drumPatterns: sliceStateOf([fillWithAccent]),
      drumBlocks: sliceStateOf<Block>([]),
    });
    output = renderWithPlayer(
      <HitCell
        line={{key: 38, name: 'Snare'}}
        bar={1}
        position={4}
        columnsPerBeat={4}
      />,
      store,
    ).output;
  });

  it('places a hit of the picked dynamic on a click, and removes it on a second', () => {
    pickDynamic(Dynamic.Ghost);

    fireEvent.click(cell());
    const attributesAfterPlacing: (string | null)[] = [
      cell().getAttribute('aria-pressed'),
      cell().getAttribute('title'),
    ];
    fireEvent.click(cell());

    expect([
      attributesAfterPlacing,
      cell().getAttribute('aria-pressed'),
    ]).toStrictEqual([['true', 'Ghost, velocity 40'], 'false']);
  });

  it('plays its drum when a hit is placed, as loud as the hit, but not when it is removed', async () => {
    pickDynamic(Dynamic.Normal);

    await act(async () => {
      fireEvent.click(cell());
    });
    await act(async () => {
      fireEvent.click(cell());
    });

    expect(
      output.notes.map((note: FakeNote) => [note.key, note.gain]),
    ).toStrictEqual([[38, velocityGain(normalVelocity)]]);
  });

  it.each([
    {
      playingPart: 'the song',
      startPlaying: () => store.dispatch(playbackStarted()),
    },
    {
      playingPart: 'a pattern alone',
      startPlaying: () => store.dispatch(patternStarted('fill')),
    },
  ])(
    'places a hit without a sound of its own while $playingPart plays',
    async ({startPlaying}) => {
      pickDynamic(Dynamic.Normal);
      act(() => {
        startPlaying();
      });
      await act(async () => {
        fireEvent.click(cell());
      });

      expect([velocity(), output.notes]).toStrictEqual([normalVelocity, []]);
    },
  );

  it('is filled as high as its hit is loud', () => {
    placeNormalHit();

    expect(
      Number.parseFloat(
        cell().querySelector<HTMLElement>('.hit-level')?.style.height ?? '',
      ),
    ).toBeCloseTo((normalVelocity / 127) * 100);
  });

  it.each([
    {direction: 'up', clientY: 80, draggedVelocity: 110},
    {direction: 'down', clientY: 120, draggedVelocity: 70},
  ])(
    'changes the velocity by one per pixel dragged $direction, and keeps the hit',
    ({clientY, draggedVelocity}) => {
      placeNormalHit();

      drag(clientY);

      expect(velocity()).toBe(draggedVelocity);
    },
  );

  it('changes the velocity by whole steps when dragged by a fraction of a pixel', () => {
    placeNormalHit();

    drag(89.6);

    expect(velocity()).toBe(100);
  });

  it('takes a move of 2 pixels as a click, which removes the hit', () => {
    placeNormalHit();

    drag(98);

    expect(velocity()).toBeUndefined();
  });

  it('removes the hit on a click after a drag', () => {
    placeNormalHit();

    drag(80);
    drag();

    expect(velocity()).toBeUndefined();
  });

  it('follows no pointer after a drag', () => {
    placeNormalHit();

    drag(80);
    fireEvent.pointerMove(cell(), {clientY: 50});

    expect(velocity()).toBe(110);
  });

  it('makes one change to undo of each drag', () => {
    placeNormalHit();

    drag(90, 80);
    drag(95, 90);
    undo();

    expect(velocity()).toBe(110);
  });

  it.each([
    {key: 'ArrowUp', steppedVelocity: 91},
    {key: 'ArrowDown', steppedVelocity: 89},
  ])(
    'steps the velocity to $steppedVelocity on $key',
    ({key, steppedVelocity}) => {
      placeNormalHit();

      fireEvent.keyDown(cell(), {key});

      expect(velocity()).toBe(steppedVelocity);
    },
  );

  it('makes one change to undo of an arrow key held down', () => {
    placeNormalHit();

    fireEvent.keyDown(cell(), {key: 'ArrowUp'});
    fireEvent.keyUp(cell(), {key: 'ArrowUp'});
    fireEvent.keyDown(cell(), {key: 'ArrowUp'});
    fireEvent.keyDown(cell(), {key: 'ArrowUp'});
    fireEvent.keyUp(cell(), {key: 'ArrowUp'});
    undo();

    expect(velocity()).toBe(91);
  });

  function placeFill(): void {
    act(() => {
      store.dispatch(
        blockPlaced({patternId: 'fill', column: {bar: 1, position: 4}}),
      );
    });
  }

  function pickFill(): void {
    act(() => {
      store.dispatch(patternPicked('fill'));
    });
  }

  it('places the picked pattern on a click instead of a hit, and keeps it picked', () => {
    pickFill();

    fireEvent.click(cell());

    expect([
      selectBlocks(store.getState()).length,
      velocity(),
      selectPickedPattern(store.getState())?.id,
    ]).toStrictEqual([1, undefined, 'fill']);
  });

  it.each([
    {name: 'the pointer', pointAtCell: () => fireEvent.pointerEnter(cell())},
    {name: 'the keyboard', pointAtCell: () => fireEvent.focus(cell())},
  ])(
    'tells where $name is, but only while a pattern is picked',
    ({pointAtCell}) => {
      pointAtCell();
      const columnBeforePicking: unknown = selectPointedColumn(
        store.getState(),
      );
      pickFill();
      pointAtCell();

      expect([
        columnBeforePicking,
        selectPointedColumn(store.getState()),
      ]).toStrictEqual([null, {bar: 1, position: 4}]);
    },
  );

  it("shows the hit of the block it lies in, with the pattern's name", () => {
    placeFill();

    expect([
      cell().getAttribute('aria-pressed'),
      cell().getAttribute('title'),
    ]).toStrictEqual(['true', 'Accent, velocity 120, in the pattern Fill']);
  });

  it('opens the pattern of its block on a double-click', () => {
    placeFill();

    fireEvent.doubleClick(cell());

    expect(selectOpenPattern(store.getState())?.id).toBe('fill');
  });

  it('opens no pattern on a double-click that places the picked one', () => {
    placeFill();
    pickFill();

    fireEvent.doubleClick(cell());

    expect(selectOpenPattern(store.getState())).toBeUndefined();
  });

  it('selects its block on a click, and changes no hit', () => {
    placeFill();

    fireEvent.click(cell());

    expect([
      selectSelectedBlock(store.getState())?.patternId,
      velocity(),
      cell().getAttribute('aria-pressed'),
    ]).toStrictEqual(['fill', undefined, 'true']);
  });
});
