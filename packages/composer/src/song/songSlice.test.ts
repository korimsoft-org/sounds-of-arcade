import {describe, expect, it} from '@jest/globals';
import {Dynamic} from '../dynamics/dynamic.ts';
import {aPattern} from '../fixtures/a-pattern.ts';
import type {Block} from '../patterns/block.ts';
import {type Pattern, type PatternPlace} from '../patterns/pattern.ts';
import {
  type LinePiece,
  type Split,
  type SplitNote,
  SplitNoteKind,
  aFilledSplit,
} from '../splits/split.ts';
import {itemsOf, sliceStateOf} from '../store/slice-state.ts';
import {type Place, emptyTrack, hitAt} from '../track/track.ts';
import {
  type SongState,
  barCountSet,
  barsFilled,
  blockMoved,
  blockPlaced,
  blockRemoved,
  blockUnlinked,
  denominatorPicked,
  hitToggled,
  numeratorSet,
  patternCreated,
  patternDeleted,
  patternHitToggled,
  patternLengthSet,
  patternRenamed,
  patternVelocitySet,
  songSlice,
  splitInserted,
  splitNoteToggled,
  splitNoteVelocitySet,
  splitRemoved,
  stretchSaved,
  tempoSet,
  velocitySet,
} from './songSlice.ts';
import {BeatUnit} from './time-signature.ts';

const song: SongState = {
  timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
  beatsPerMinute: 120,
  bars: 2,
  drumTrack: emptyTrack,
  drumSplits: sliceStateOf<Split>([]),
  drumPatterns: sliceStateOf<Pattern>([]),
  nextPatternNumber: 1,
  drumBlocks: sliceStateOf<Block>([]),
};

const lastSixteenth: Place = {key: 38, bar: 1, position: 15};

type LimitCase = {givenValue: number; storedValue: number};

const songWithPatterns: SongState = {
  ...song,
  drumPatterns: sliceStateOf([
    aPattern({
      id: 'verse',
      beatCount: 4,
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
    }),
    aPattern({
      id: 'long-fill',
      beatCount: 2,
      timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
    }),
    aPattern({
      id: 'shuffle',
      beatCount: 2,
      timeSignature: {numerator: 6, denominator: BeatUnit.Eighth},
    }),
  ]),
};

describe('songSlice', () => {
  it.each<LimitCase>([
    {givenValue: 7, storedValue: 7},
    {givenValue: 1, storedValue: 2},
    {givenValue: 300, storedValue: 255},
    {givenValue: 4.6, storedValue: 5},
  ])(
    'stores the top number $givenValue as $storedValue',
    ({givenValue, storedValue}: LimitCase) => {
      expect(
        songSlice.reducer(song, numeratorSet(givenValue)).timeSignature
          .numerator,
      ).toBe(storedValue);
    },
  );

  it.each<LimitCase>([
    {givenValue: 90, storedValue: 90},
    {givenValue: 39, storedValue: 40},
    {givenValue: 241, storedValue: 240},
    {givenValue: 90.5, storedValue: 91},
  ])(
    'stores the tempo $givenValue as $storedValue',
    ({givenValue, storedValue}: LimitCase) => {
      expect(songSlice.reducer(song, tempoSet(givenValue)).beatsPerMinute).toBe(
        storedValue,
      );
    },
  );

  it.each<LimitCase>([
    {givenValue: 16, storedValue: 16},
    {givenValue: 0, storedValue: 1},
    {givenValue: 129, storedValue: 128},
    {givenValue: 2.6, storedValue: 3},
  ])(
    'stores a length of $givenValue bars as $storedValue',
    ({givenValue, storedValue}) => {
      expect(songSlice.reducer(song, barCountSet(givenValue)).bars).toBe(
        storedValue,
      );
    },
  );

  it('stores the picked bottom number', () => {
    expect(
      songSlice.reducer(song, denominatorPicked(BeatUnit.Eighth)).timeSignature,
    ).toStrictEqual({numerator: 4, denominator: 8});
  });

  it('places a hit and sets its velocity', () => {
    const withHit: SongState = songSlice.reducer(
      song,
      hitToggled({place: lastSixteenth, dynamic: Dynamic.Accent}),
    );
    const fineTunedSong: SongState = songSlice.reducer(
      withHit,
      velocitySet({place: lastSixteenth, velocity: 101}),
    );

    expect([
      hitAt(withHit.drumTrack, lastSixteenth)?.velocity,
      hitAt(fineTunedSong.drumTrack, lastSixteenth)?.velocity,
    ]).toStrictEqual([120, 101]);
  });

  it.each([
    {change: 'a shorter bar', action: numeratorSet(3)},
    {change: 'fewer bars', action: barCountSet(1)},
  ])('keeps a hit that $change hides', ({action}) => {
    const withHit: SongState = songSlice.reducer(
      song,
      hitToggled({place: lastSixteenth, dynamic: Dynamic.Normal}),
    );

    expect(songSlice.reducer(withHit, action).drumTrack).toBe(
      withHit.drumTrack,
    );
  });

  it('places a pattern of 4 beats on the beat pointed at, over a bar line, and removes it', () => {
    const withBlock: SongState = songSlice.reducer(
      songWithPatterns,
      blockPlaced({patternId: 'verse', column: {bar: 0, position: 5}}),
    );
    const blocks: Block[] = itemsOf(withBlock.drumBlocks);

    expect([
      blocks.map((block: Block) => [block.bar, block.position]),
      songSlice.reducer(withBlock, blockRemoved(blocks[0].id)).drumBlocks,
    ]).toStrictEqual([[[0, 4]], {byId: {}, allIds: []}]);
  });

  describe('with a block of 4 beats on beat 1 of bar 1', () => {
    const songWithVerse: SongState = songSlice.reducer(
      songWithPatterns,
      blockPlaced({patternId: 'verse', column: {bar: 0, position: 0}}),
    );
    const verseId: string = songWithVerse.drumBlocks.allIds[0];

    function placesOfBlocks(state: SongState): [string, number, number][] {
      return itemsOf(state.drumBlocks).map(
        ({patternId, bar, position}: Block) => [patternId, bar, position],
      );
    }

    it('moves it to a beat it covers itself, over the bar line, replacing the hits there', () => {
      const hitUnderNewPlace: Place = {key: 36, bar: 1, position: 2};
      const withHit: SongState = songSlice.reducer(
        songWithVerse,
        hitToggled({place: hitUnderNewPlace, dynamic: Dynamic.Normal}),
      );

      const movedSong: SongState = songSlice.reducer(
        withHit,
        blockMoved({blockId: verseId, column: {bar: 0, position: 5}}),
      );

      expect([
        placesOfBlocks(movedSong),
        hitAt(movedSong.drumTrack, hitUnderNewPlace),
      ]).toStrictEqual([[['verse', 0, 4]], undefined]);
    });

    it('brings it on top of a block of another pattern', () => {
      const movedSong: SongState = [
        blockPlaced({patternId: 'long-fill', column: {bar: 1, position: 8}}),
        blockMoved({blockId: verseId, column: {bar: 0, position: 12}}),
      ].reduce(songSlice.reducer, songWithVerse);

      expect(placesOfBlocks(movedSong)).toStrictEqual([
        ['long-fill', 1, 8],
        ['verse', 0, 12],
      ]);
    });

    it.each([
      {
        refusal: 'a move past the end of the 2-bar song',
        action: blockMoved({blockId: verseId, column: {bar: 1, position: 4}}),
      },
      {
        refusal: 'a move to the beat it is on',
        action: blockMoved({blockId: verseId, column: {bar: 0, position: 3}}),
      },
      {
        refusal: 'the move of a block it does not have',
        action: blockMoved({blockId: 'unknown', column: {bar: 0, position: 4}}),
      },
    ])('ignores $refusal, leaving nothing to undo', ({action}) => {
      expect(songSlice.reducer(songWithVerse, action)).toBe(songWithVerse);
    });

    it('refuses to move it half over another block of its pattern', () => {
      const withTwoVerses: SongState = songSlice.reducer(
        songWithVerse,
        blockPlaced({patternId: 'verse', column: {bar: 1, position: 0}}),
      );

      expect(
        songSlice.reducer(
          withTwoVerses,
          blockMoved({blockId: verseId, column: {bar: 0, position: 4}}),
        ),
      ).toBe(withTwoVerses);
    });
  });

  it('replaces the ordinary hits a block covers, and keeps the others', () => {
    const withHits: SongState = [
      {key: 36, bar: 0, position: 7},
      {key: 36, bar: 0, position: 8},
      {key: 38, bar: 0, position: 15},
      {key: 36, bar: 1, position: 8},
    ].reduce(
      (state: SongState, place: Place) =>
        songSlice.reducer(state, hitToggled({place, dynamic: Dynamic.Normal})),
      songWithPatterns,
    );

    expect(
      songSlice.reducer(
        withHits,
        blockPlaced({patternId: 'long-fill', column: {bar: 0, position: 8}}),
      ).drumTrack.allIds,
    ).toStrictEqual(['36-0-7', '36-1-8']);
  });

  it.each([
    {
      refusal: 'a block that would cross the end of the song',
      action: blockPlaced({
        patternId: 'long-fill',
        column: {bar: 3, position: 12},
      }),
    },
    {
      refusal: 'a pattern made for beats of another length',
      action: blockPlaced({
        patternId: 'shuffle',
        column: {bar: 0, position: 0},
      }),
    },
    {
      refusal: 'the removal of a block it does not have',
      action: blockRemoved('unknown'),
    },
  ])('refuses $refusal, leaving nothing to undo', ({action}) => {
    expect(songSlice.reducer(songWithPatterns, action)).toBe(songWithPatterns);
  });

  it.each([
    {
      filling: 'every bar with a pattern of 1 bar',
      patternId: 'verse',
      filledBars: [1, 2, 3],
    },
    {
      filling: 'as many whole times as it fits with a pattern of 2 bars',
      patternId: 'long-verse',
      filledBars: [1],
    },
    {
      filling: 'only the first bar with a pattern of 2 beats',
      patternId: 'long-fill',
      filledBars: [1],
    },
  ])('fills bars 2 to 4, $filling', ({patternId, filledBars}) => {
    const longSong: SongState = {
      ...songWithPatterns,
      bars: 8,
      drumPatterns: sliceStateOf([
        ...itemsOf(songWithPatterns.drumPatterns),
        aPattern({
          id: 'long-verse',
          beatCount: 8,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
        }),
      ]),
    };

    const filledSong: SongState = songSlice.reducer(
      longSong,
      barsFilled({patternId, first: 1, last: 3}),
    );

    expect(
      itemsOf(filledSong.drumBlocks).map((block: Block) => [
        block.bar,
        block.position,
      ]),
    ).toStrictEqual(filledBars.map((bar: number) => [bar, 0]));
  });

  it('adds a new pattern after the others, and raises the next number by one', () => {
    const verse: Pattern = aPattern({id: 'verse', name: 'Verse'});
    const newPattern: Pattern = aPattern({id: 'new', name: 'Pattern 4'});

    const changedSong: SongState = songSlice.reducer(
      {...song, drumPatterns: sliceStateOf([verse]), nextPatternNumber: 4},
      patternCreated(newPattern),
    );

    expect([
      itemsOf(changedSong.drumPatterns),
      changedSong.nextPatternNumber,
    ]).toStrictEqual([[verse, newPattern], 5]);
  });

  it('saves a stretch as a pattern of the hits heard there, and links it in their place', () => {
    const songToSave: SongState = [
      hitToggled({
        place: {key: 36, bar: 1, position: 1},
        dynamic: Dynamic.Accent,
      }),
      hitToggled({
        place: {key: 36, bar: 1, position: 4},
        dynamic: Dynamic.Accent,
      }),
      stretchSaved({
        pattern: aPattern({
          id: 'saved',
          beatCount: 1,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
        }),
        start: {bar: 1, position: 4},
      }),
    ].reduce(songSlice.reducer, song);

    expect([
      songToSave.drumPatterns.byId.saved.hits,
      itemsOf(songToSave.drumBlocks).map(
        ({patternId, bar, position}: Block) => [patternId, bar, position],
      ),
      songToSave.drumTrack.allIds,
    ]).toStrictEqual([
      [{key: 36, dynamic: 'accent', velocity: 120, column: 0}],
      [['saved', 1, 4]],
      ['36-1-1'],
    ]);
  });

  describe('with a triplet over a hit on beat 2 of the snare', () => {
    const coveredHit: Place = {key: 38, bar: 0, position: 4};
    const secondBeat: LinePiece = {...coveredHit, columnCount: 4};
    const withTriplet: SongState = [
      hitToggled({place: coveredHit, dynamic: Dynamic.Accent}),
      splitInserted({
        piece: secondBeat,
        noteCount: 3,
        dynamic: Dynamic.Normal,
      }),
    ].reduce(songSlice.reducer, songWithPatterns);

    it('keeps the hit under it, also after the triplet is removed', () => {
      const withoutTriplet: SongState = songSlice.reducer(
        withTriplet,
        splitRemoved('38-0-4'),
      );

      expect([
        withTriplet.drumSplits,
        withTriplet.drumTrack.allIds,
        withoutTriplet.drumSplits.allIds,
        withoutTriplet.drumTrack.allIds,
      ]).toStrictEqual([
        sliceStateOf([aFilledSplit(secondBeat, 3, Dynamic.Normal)]),
        ['38-0-4'],
        [],
        ['38-0-4'],
      ]);
    });

    it('replaces it with a quintuplet in one of its cells', () => {
      const replacedSong: SongState = songSlice.reducer(
        withTriplet,
        splitInserted({
          piece: {...secondBeat, position: 5, columnCount: 1},
          noteCount: 5,
          dynamic: Dynamic.Normal,
        }),
      );

      expect(
        itemsOf(replacedSong.drumSplits).map(({id, notes}: Split) => [
          id,
          notes.length,
        ]),
      ).toStrictEqual([['38-0-5', 5]]);
    });

    it('changes single notes and their velocity', () => {
      const editedSong: SongState = [
        splitNoteToggled({
          splitId: '38-0-4',
          noteIndex: 1,
          dynamic: Dynamic.Normal,
        }),
        splitNoteVelocitySet({splitId: '38-0-4', noteIndex: 2, velocity: 91}),
      ].reduce(songSlice.reducer, withTriplet);

      expect(
        editedSong.drumSplits.byId['38-0-4'].notes.map((note: SplitNote) =>
          note.kind === SplitNoteKind.Hit ? note.velocity : null,
        ),
      ).toStrictEqual([90, null, 91]);
    });

    it('removes it with its last hit, so the hit under it returns', () => {
      const clickedNotes: SongState[] = [0, 1, 2].map((lastIndex: number) =>
        [0, 1, 2]
          .slice(0, lastIndex + 1)
          .map((noteIndex: number) =>
            splitNoteToggled({
              splitId: '38-0-4',
              noteIndex,
              dynamic: Dynamic.Normal,
            }),
          )
          .reduce(songSlice.reducer, withTriplet),
      );

      expect([
        clickedNotes.map(({drumSplits}: SongState) => drumSplits.allIds),
        clickedNotes[2].drumTrack.allIds,
      ]).toStrictEqual([[['38-0-4'], ['38-0-4'], []], ['38-0-4']]);
    });

    it.each([
      {beat: 1, position: 0, splitIds: ['38-0-4']},
      {beat: 2, position: 4, splitIds: []},
    ])(
      'holds the splits $splitIds after a pattern of 1 beat is placed on beat $beat',
      ({position, splitIds}) => {
        const withFill: SongState = [
          patternLengthSet({patternId: 'long-fill', beatCount: 1}),
          blockPlaced({patternId: 'long-fill', column: {bar: 0, position}}),
        ].reduce(songSlice.reducer, withTriplet);

        expect(withFill.drumSplits.allIds).toStrictEqual(splitIds);
      },
    );

    it('removes it when a block that grew over it is unlinked', () => {
      const withFill: SongState = [
        patternLengthSet({patternId: 'long-fill', beatCount: 1}),
        blockPlaced({
          patternId: 'long-fill',
          column: {bar: 0, position: 0},
        }),
        patternLengthSet({patternId: 'long-fill', beatCount: 2}),
      ].reduce(songSlice.reducer, withTriplet);

      expect([
        withFill.drumSplits.allIds,
        songSlice.reducer(
          withFill,
          blockUnlinked(withFill.drumBlocks.allIds[0]),
        ).drumSplits.allIds,
      ]).toStrictEqual([['38-0-4'], []]);
    });

    it.each([
      {
        refusal: 'to save a stretch that holds it as a pattern',
        action: stretchSaved({
          pattern: aPattern({
            id: 'saved',
            beatCount: 4,
            timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
          }),
          start: {bar: 0, position: 0},
        }),
      },
      {
        refusal: 'to remove a split it does not have',
        action: splitRemoved('unknown'),
      },
      {
        refusal: 'to change a note of a split it does not have',
        action: splitNoteToggled({
          splitId: 'unknown',
          noteIndex: 0,
          dynamic: Dynamic.Normal,
        }),
      },
      {
        refusal: 'the velocity a note has already',
        action: splitNoteVelocitySet({
          splitId: '38-0-4',
          noteIndex: 0,
          velocity: 90,
        }),
      },
    ])('refuses $refusal, leaving nothing to undo', ({action}) => {
      expect(songSlice.reducer(withTriplet, action)).toBe(withTriplet);
    });
  });

  it('changes the hits of a pattern and their velocity', () => {
    const place: PatternPlace = {key: 38, column: 3};
    const changedSong: SongState = [
      patternHitToggled({patternId: 'verse', place, dynamic: Dynamic.Ghost}),
      patternVelocitySet({patternId: 'verse', place, velocity: 55}),
    ].reduce(songSlice.reducer, songWithPatterns);

    expect(changedSong.drumPatterns.byId.verse.hits).toStrictEqual([
      {key: 38, column: 3, dynamic: 'ghost', velocity: 55},
    ]);
  });

  it('renames a pattern, without the spaces around its name', () => {
    expect(
      songSlice.reducer(
        songWithPatterns,
        patternRenamed({patternId: 'verse', name: ' Intro '}),
      ).drumPatterns.byId.verse.name,
    ).toBe('Intro');
  });

  it('changes the length of a pattern, and keeps its hits and blocks', () => {
    const withBlock: SongState = [
      patternHitToggled({
        patternId: 'verse',
        place: {key: 36, column: 8},
        dynamic: Dynamic.Normal,
      }),
      blockPlaced({patternId: 'verse', column: {bar: 0, position: 0}}),
    ].reduce(songSlice.reducer, songWithPatterns);

    const shortenedSong: SongState = songSlice.reducer(
      withBlock,
      patternLengthSet({
        patternId: 'verse',
        beatCount: 1,
      }),
    );

    expect([
      shortenedSong.drumPatterns.byId.verse,
      shortenedSong.drumBlocks,
    ]).toStrictEqual([
      {...withBlock.drumPatterns.byId.verse, beatCount: 1},
      withBlock.drumBlocks,
    ]);
  });

  it('turns only the unlinked block into ordinary hits', () => {
    const withBlocks: SongState = [
      patternHitToggled({
        patternId: 'verse',
        place: {key: 36, column: 8},
        dynamic: Dynamic.Normal,
      }),
      barsFilled({patternId: 'verse', first: 0, last: 1}),
    ].reduce(songSlice.reducer, songWithPatterns);

    const unlinkedSong: SongState = songSlice.reducer(
      withBlocks,
      blockUnlinked(withBlocks.drumBlocks.allIds[0]),
    );

    expect([
      unlinkedSong.drumTrack.allIds,
      itemsOf(unlinkedSong.drumBlocks).map((block: Block) => block.bar),
    ]).toStrictEqual([['36-0-8'], [1]]);
  });

  it('deletes a pattern and turns all its blocks into ordinary hits', () => {
    const deletedSong: SongState = [
      patternHitToggled({
        patternId: 'verse',
        place: {key: 36, column: 8},
        dynamic: Dynamic.Normal,
      }),
      barsFilled({patternId: 'verse', first: 0, last: 1}),
      patternDeleted('verse'),
    ].reduce(songSlice.reducer, songWithPatterns);

    expect([
      deletedSong.drumPatterns.allIds,
      deletedSong.drumTrack.allIds,
      deletedSong.drumBlocks.allIds,
    ]).toStrictEqual([['long-fill', 'shuffle'], ['36-0-8', '36-1-8'], []]);
  });

  it.each([
    {
      change: 'a name of only spaces',
      action: patternRenamed({patternId: 'verse', name: '  '}),
    },
    {
      change: 'the name it has',
      action: patternRenamed({patternId: 'verse', name: 'Pattern'}),
    },
    {
      change: 'the length it has',
      action: patternLengthSet({
        patternId: 'verse',
        beatCount: 4,
      }),
    },
    {change: 'an unknown pattern to delete', action: patternDeleted('unknown')},
    {change: 'an unknown block to unlink', action: blockUnlinked('unknown')},
  ])('stays the same for $change, leaving nothing to undo', ({action}) => {
    const namedSong: SongState = {
      ...song,
      drumPatterns: sliceStateOf([
        aPattern({
          id: 'verse',
          name: 'Pattern',
          beatCount: 4,
        }),
      ]),
    };

    expect(songSlice.reducer(namedSong, action)).toBe(namedSong);
  });

  describe('with a pattern of 2 bars', () => {
    const twoBarSong: SongState = {
      ...song,
      bars: 6,
      drumPatterns: sliceStateOf([
        aPattern({
          id: 'verse',
          beatCount: 8,
          timeSignature: {numerator: 4, denominator: BeatUnit.Quarter},
        }),
      ]),
    };

    function barsOfBlocks(state: SongState): number[] {
      return itemsOf(state.drumBlocks).map(({bar}: Block) => bar);
    }

    it('refuses a block half over another of its pattern, leaving nothing to undo', () => {
      const withBlock: SongState = songSlice.reducer(
        twoBarSong,
        blockPlaced({patternId: 'verse', column: {bar: 0, position: 0}}),
      );

      expect(
        songSlice.reducer(
          withBlock,
          blockPlaced({patternId: 'verse', column: {bar: 1, position: 0}}),
        ),
      ).toBe(withBlock);
    });

    it('fills the marked bars around a block of the pattern', () => {
      const filledSong: SongState = [
        blockPlaced({patternId: 'verse', column: {bar: 1, position: 0}}),
        barsFilled({patternId: 'verse', first: 0, last: 5}),
      ].reduce(songSlice.reducer, twoBarSong);

      expect(barsOfBlocks(filledSong)).toStrictEqual([1, 4]);
    });

    it('brings a shortened block to the top without removing the next ones', () => {
      const placedAgain: SongState = [
        patternLengthSet({
          patternId: 'verse',
          beatCount: 4,
        }),
        barsFilled({patternId: 'verse', first: 0, last: 2}),
        patternLengthSet({
          patternId: 'verse',
          beatCount: 8,
        }),
        blockPlaced({patternId: 'verse', column: {bar: 0, position: 0}}),
      ].reduce(songSlice.reducer, twoBarSong);

      expect(barsOfBlocks(placedAgain)).toStrictEqual([1, 2, 0]);
    });
  });
});
