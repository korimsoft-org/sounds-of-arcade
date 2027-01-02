import {beforeEach, describe, expect, it} from '@jest/globals';
import {act} from '@testing-library/react';
import {userEvent} from '@testing-library/user-event';
import {dragCell, getCell} from '../../fixtures/hit-cells.ts';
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
import {type Pattern} from '../../patterns/pattern.ts';
import {patternPicked} from '../../patterns/placementSlice.ts';
import {
  selectOpenPattern,
  selectPickedPattern,
  selectPointedColumn,
  selectSelectedBlock,
} from '../../patterns/selectors.ts';
import {selectBlocks} from '../../song/selectors.ts';
import {blockPlaced, hitToggled} from '../../song/songSlice.ts';
import {BeatUnit, type TimeSignature} from '../../song/time-signature.ts';
import {NoteKind} from '../../splits/note-kind.ts';
import {itemsOf, sliceStateOf} from '../../store/slice-state.ts';
import {aFilledSplit} from '../../splits/split.ts';
import {noteKindPicked} from '../../splits/splitChoiceSlice.ts';
import type {AppStore} from '../../store/store.ts';
import {undone} from '../../undo/undoable.ts';
import {type Place, hitAt} from '../track.ts';
import HitCell from './HitCell.tsx';

const place: Place = {key: 38, bar: 1, position: 4};

const normalVelocity: number = 90;

const fourFour: TimeSignature = {numerator: 4, denominator: BeatUnit.Quarter};

const fillWithAccent: Pattern = aPattern({
  id: 'fill',
  name: 'Fill',
  beatCount: 1,
  timeSignature: fourFour,
  hits: [{key: 38, column: 0, dynamic: Dynamic.Accent, velocity: 120}],
});

let store: AppStore;
let output: FakeAudioOutput;

function cell(): HTMLElement {
  return getCell('Snare', 2, 5);
}

function velocity(): number | undefined {
  return hitAt(store.getState().song.present.drumTrack, place)?.velocity;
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

async function pressKeysOnCell(keys: string): Promise<void> {
  act(() => {
    cell().focus();
  });
  await userEvent.keyboard(keys);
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

  it('is labelled for screen readers by its drum, bar and sixteenth', () => {
    expect(cell().getAttribute('aria-label')).toBe('Snare, bar 2, sixteenth 5');
  });

  it('places a hit of the picked dynamic on a click, and removes it on a second', async () => {
    pickDynamic(Dynamic.Ghost);

    await userEvent.click(cell());
    const attributesAfterPlacing: (string | null)[] = [
      cell().getAttribute('aria-pressed'),
      cell().getAttribute('title'),
    ];
    await userEvent.click(cell());

    expect([
      attributesAfterPlacing,
      cell().getAttribute('aria-pressed'),
    ]).toStrictEqual([['true', 'Ghost, velocity 40'], 'false']);
  });

  it('plays its drum when a hit is placed, as loud as the hit, but not when it is removed', async () => {
    pickDynamic(Dynamic.Normal);

    await userEvent.click(cell());
    await userEvent.click(cell());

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
      await userEvent.click(cell());

      expect(velocity()).toBe(normalVelocity);
      expect(output.notes.map((note: FakeNote) => note.gain)).not.toContain(
        velocityGain(normalVelocity),
      );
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
    async ({clientY, draggedVelocity}) => {
      placeNormalHit();

      await dragCell(cell(), clientY);

      expect(velocity()).toBe(draggedVelocity);
    },
  );

  it('changes the velocity by whole steps when dragged by a fraction of a pixel', async () => {
    placeNormalHit();

    await dragCell(cell(), 89.6);

    expect(velocity()).toBe(100);
  });

  it('takes a move of 2 pixels as a click, which removes the hit', async () => {
    placeNormalHit();

    await dragCell(cell(), 98);

    expect(velocity()).toBeUndefined();
  });

  it('removes the hit on a click after a drag', async () => {
    placeNormalHit();

    await dragCell(cell(), 80);
    await dragCell(cell());

    expect(velocity()).toBeUndefined();
  });

  it('follows no pointer after a drag', async () => {
    placeNormalHit();

    await dragCell(cell(), 80);
    await userEvent.pointer({target: cell(), coords: {clientY: 50}});

    expect(velocity()).toBe(110);
  });

  it('makes one change to undo of each drag', async () => {
    placeNormalHit();

    await dragCell(cell(), 90, 80);
    await dragCell(cell(), 95, 90);
    undo();

    expect(velocity()).toBe(110);
  });

  it.each([
    {key: 'ArrowUp', steppedVelocity: 91},
    {key: 'ArrowDown', steppedVelocity: 89},
  ])(
    'steps the velocity to $steppedVelocity on $key',
    async ({key, steppedVelocity}) => {
      placeNormalHit();

      await pressKeysOnCell(`{${key}}`);

      expect(velocity()).toBe(steppedVelocity);
    },
  );

  it('makes one change to undo of an arrow key held down', async () => {
    placeNormalHit();

    await pressKeysOnCell('{ArrowUp}{ArrowUp>2/}');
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

  it('places the picked pattern on a click instead of a hit, and keeps it picked', async () => {
    pickFill();

    await userEvent.click(cell());

    expect([
      selectBlocks(store.getState()).length,
      velocity(),
      selectPickedPattern(store.getState())?.id,
    ]).toStrictEqual([1, undefined, 'fill']);
  });

  it.each([
    {name: 'the pointer', pointAtCell: () => userEvent.hover(cell())},
    {name: 'the keyboard', pointAtCell: () => userEvent.tab()},
  ])(
    'tells where $name is, but only while a pattern is picked',
    async ({pointAtCell}) => {
      await pointAtCell();
      act(() => {
        cell().blur();
      });
      const columnBeforePicking: unknown = selectPointedColumn(
        store.getState(),
      );
      pickFill();
      await pointAtCell();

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

  it('opens the pattern of its block on a double-click', async () => {
    placeFill();

    await userEvent.dblClick(cell());

    expect(selectOpenPattern(store.getState())?.id).toBe('fill');
  });

  it('opens no pattern on a double-click that places the picked one', async () => {
    placeFill();
    pickFill();

    await userEvent.dblClick(cell());

    expect(selectOpenPattern(store.getState())).toBeUndefined();
  });

  it('inserts a quintuplet of the picked dynamic on a click, and keeps the hit under it', async () => {
    placeNormalHit();
    pickDynamic(Dynamic.Ghost);
    act(() => {
      store.dispatch(noteKindPicked(NoteKind.Quintuplet));
    });

    await userEvent.click(cell());

    expect([
      itemsOf(store.getState().song.present.drumSplits),
      velocity(),
    ]).toStrictEqual([
      [aFilledSplit({...place, columnCount: 4}, 5, Dynamic.Ghost)],
      normalVelocity,
    ]);
  });

  it('selects its block on a click while triplets are picked', async () => {
    placeFill();
    act(() => {
      store.dispatch(noteKindPicked(NoteKind.Triplet));
    });

    await userEvent.click(cell());

    expect([
      selectSelectedBlock(store.getState())?.patternId,
      itemsOf(store.getState().song.present.drumSplits),
    ]).toStrictEqual(['fill', []]);
  });

  it('selects its block on a click, and changes no hit', async () => {
    placeFill();

    await userEvent.click(cell());

    expect([
      selectSelectedBlock(store.getState())?.patternId,
      velocity(),
      cell().getAttribute('aria-pressed'),
    ]).toStrictEqual(['fill', undefined, 'true']);
  });
});
