import {describe, expect, it} from '@jest/globals';
import type {UnknownAction} from '@reduxjs/toolkit';
import {Dynamic} from '../dynamics/dynamic.ts';
import {
  barClicked,
  barShiftClicked,
  barsDragged,
} from '../playback/playbackSlice.ts';
import {
  barsFilled,
  blockRemoved,
  blockUnlinked,
  denominatorPicked,
  hitToggled,
  numeratorSet,
  patternDeleted,
  splitInserted,
  splitNoteToggled,
  splitRemoved,
  stretchSaved,
} from '../song/songSlice.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import {BeatUnit} from '../song/time-signature.ts';
import {undone} from '../undo/undoable.ts';
import {
  type MarkedBeats,
  type Placement,
  beatsMarked,
  blockDragged,
  blockSelected,
  columnPointedAt,
  fillRefused,
  patternDragged,
  patternPicked,
  placementCancelled,
  placementSlice,
} from './placementSlice.ts';

const nothingPicked: Placement = {
  pickedPatternId: null,
  isDragging: false,
  draggedBlockId: null,
  pointedColumn: null,
  selectedBlockId: null,
  areBarsMarkedByHand: false,
  markedBeats: null,
  refusedPatternId: null,
};

const fillPicked: Placement = {
  pickedPatternId: 'fill',
  isDragging: false,
  draggedBlockId: null,
  pointedColumn: {bar: 0, position: 4},
  selectedBlockId: null,
  areBarsMarkedByHand: false,
  markedBeats: null,
  refusedPatternId: null,
};

const fillDragged: Placement = {...fillPicked, isDragging: true};

const blockPicked: Placement = {...nothingPicked, selectedBlockId: 'block'};

const barsMarked: Placement = {...nothingPicked, areBarsMarkedByHand: true};

const fillRefusedInBars: Placement = {
  ...barsMarked,
  refusedPatternId: 'fill',
};

const beats: MarkedBeats = {from: 6, to: 5};

const someBeatsMarked: Placement = {...nothingPicked, markedBeats: beats};

type PlacementCase = {
  change: string;
  before: Placement;
  action: UnknownAction;
  after: Placement;
};

describe('placementSlice', () => {
  it.each<PlacementCase>([
    {
      change: 'picks a pattern and lets go of the selected block',
      before: blockPicked,
      action: patternPicked('fill'),
      after: {...nothingPicked, pickedPatternId: 'fill'},
    },
    {
      change: 'unpicks the picked pattern when it is picked again',
      before: fillPicked,
      action: patternPicked('fill'),
      after: nothingPicked,
    },
    {
      change: 'unpicks the pattern',
      before: fillPicked,
      action: placementCancelled(),
      after: nothingPicked,
    },
    {
      change: 'drags a pattern and lets go of the marked bars',
      before: barsMarked,
      action: patternDragged('fill'),
      after: {...nothingPicked, pickedPatternId: 'fill', isDragging: true},
    },
    {
      change: 'drags the picked pattern without unpicking it',
      before: fillPicked,
      action: patternDragged('fill'),
      after: {...nothingPicked, pickedPatternId: 'fill', isDragging: true},
    },
    {
      change: 'drags a block with its pattern and lets go of the selected one',
      before: blockPicked,
      action: blockDragged({blockId: 'fill-block', patternId: 'fill'}),
      after: {
        ...nothingPicked,
        pickedPatternId: 'fill',
        isDragging: true,
        draggedBlockId: 'fill-block',
      },
    },
    {
      change: 'forgets the dragged block on a cancel',
      before: {...fillDragged, draggedBlockId: 'fill-block'},
      action: placementCancelled(),
      after: nothingPicked,
    },
    {
      change: 'ends the drag on a cancel',
      before: fillDragged,
      action: placementCancelled(),
      after: nothingPicked,
    },
    {
      change: 'ends the drag on undo, which can remove the pattern',
      before: fillDragged,
      action: undone(),
      after: nothingPicked,
    },
    {
      change: 'keeps the picked pattern on undo',
      before: fillPicked,
      action: undone(),
      after: fillPicked,
    },
    {
      change: 'selects a block and lets go of the picked pattern',
      before: fillPicked,
      action: blockSelected('block'),
      after: blockPicked,
    },
    {
      change: 'stores the column pointed at',
      before: fillPicked,
      action: columnPointedAt({bar: 1, position: 8}),
      after: {...fillPicked, pointedColumn: {bar: 1, position: 8}},
    },
    {
      change: 'ignores the column pointed at while no pattern is picked',
      before: nothingPicked,
      action: columnPointedAt({bar: 1, position: 8}),
      after: nothingPicked,
    },
    {
      change: 'lets go of the selected block when it is removed',
      before: blockPicked,
      action: blockRemoved('block'),
      after: nothingPicked,
    },
    {
      change: 'lets go of the selected block when a hit is placed',
      before: blockPicked,
      action: hitToggled({
        place: {key: 36, bar: 0, position: 0},
        dynamic: Dynamic.Normal,
      }),
      after: nothingPicked,
    },
    {
      change: 'lets go of the selected block when a split is inserted',
      before: blockPicked,
      action: splitInserted({
        piece: {key: 36, bar: 0, position: 0, columnCount: 4},
        noteCount: 3,
        dynamic: Dynamic.Normal,
      }),
      after: nothingPicked,
    },
    {
      change: 'lets go of the marked beats when a split is removed',
      before: someBeatsMarked,
      action: splitRemoved('36-0-0'),
      after: nothingPicked,
    },
    {
      change: 'lets go of the marked bars when a note of a split is changed',
      before: barsMarked,
      action: splitNoteToggled({
        splitId: '36-0-0',
        noteIndex: 1,
        dynamic: Dynamic.Normal,
      }),
      after: nothingPicked,
    },
    {
      change: 'lets go of the selected block on undo, which can remove it',
      before: blockPicked,
      action: undone(),
      after: nothingPicked,
    },
    {
      change: 'remembers the bars of a click on a bar number',
      before: nothingPicked,
      action: barClicked(1),
      after: barsMarked,
    },
    {
      change: 'remembers the bars of a drag over the bar numbers',
      before: nothingPicked,
      action: barsDragged({from: 0, to: 1}),
      after: barsMarked,
    },
    {
      change: 'remembers the bars of a Shift-click on a bar number',
      before: nothingPicked,
      action: barShiftClicked(1),
      after: barsMarked,
    },
    {
      change: 'keeps the picked pattern when a bar number is clicked',
      before: fillPicked,
      action: barClicked(1),
      after: {...fillPicked, areBarsMarkedByHand: true},
    },
    {
      change: 'remembers the pattern without room in the marked bars',
      before: barsMarked,
      action: fillRefused('fill'),
      after: fillRefusedInBars,
    },
    {
      change: 'forgets the refused pattern when other bars are marked',
      before: fillRefusedInBars,
      action: barClicked(1),
      after: barsMarked,
    },
    {
      change: 'forgets the refused pattern when another one fills the bars',
      before: fillRefusedInBars,
      action: barsFilled({patternId: 'verse', first: 0, last: 1}),
      after: barsMarked,
    },
    {
      change: 'lets go of the marked bars on a cancel',
      before: barsMarked,
      action: placementCancelled(),
      after: nothingPicked,
    },
    {
      change: 'lets go of the marked bars when a hit is placed',
      before: barsMarked,
      action: hitToggled({
        place: {key: 36, bar: 0, position: 0},
        dynamic: Dynamic.Normal,
      }),
      after: nothingPicked,
    },
    {
      change: 'lets go of the selected block when it is unlinked',
      before: blockPicked,
      action: blockUnlinked('block'),
      after: nothingPicked,
    },
    {
      change: 'lets go of the selected block when a pattern is deleted',
      before: blockPicked,
      action: patternDeleted('fill'),
      after: nothingPicked,
    },
    {
      change: 'marks beats and lets go of the picked pattern',
      before: fillPicked,
      action: beatsMarked(beats),
      after: someBeatsMarked,
    },
    {
      change: 'lets go of the marked beats on a cancel',
      before: someBeatsMarked,
      action: placementCancelled(),
      after: nothingPicked,
    },
    {
      change: 'lets go of the marked beats when a hit is placed',
      before: someBeatsMarked,
      action: hitToggled({
        place: {key: 36, bar: 0, position: 0},
        dynamic: Dynamic.Normal,
      }),
      after: nothingPicked,
    },
    {
      change: 'lets go of the marked beats when a bar is marked',
      before: someBeatsMarked,
      action: barClicked(1),
      after: barsMarked,
    },
    {
      change: 'lets go of the marked beats when a bar gets another beat count',
      before: someBeatsMarked,
      action: numeratorSet(3),
      after: nothingPicked,
    },
    {
      change: 'lets go of the marked beats when the beats get another length',
      before: someBeatsMarked,
      action: denominatorPicked(BeatUnit.Eighth),
      after: nothingPicked,
    },
    {
      change:
        'lets go of the marked beats on undo, which can change the time signature',
      before: someBeatsMarked,
      action: undone(),
      after: nothingPicked,
    },
    {
      change: 'lets go of the marked beats when they are saved',
      before: someBeatsMarked,
      action: stretchSaved({
        pattern: aPattern({id: 'verse'}),
        start: {bar: 1, position: 4},
      }),
      after: nothingPicked,
    },
  ])('$change', ({before, action, after}: PlacementCase) => {
    expect(placementSlice.reducer(before, action)).toStrictEqual(after);
  });

  it('keeps its state when the pointer moves within a column', () => {
    expect(
      placementSlice.reducer(
        fillPicked,
        columnPointedAt({bar: 0, position: 4}),
      ),
    ).toBe(fillPicked);
  });
});
