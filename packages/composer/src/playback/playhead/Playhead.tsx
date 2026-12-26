import {type RefObject, useEffect, useRef} from 'react';
import {useAppSelector} from '../../store/hooks.ts';
import type {Player} from '../player.ts';
import {usePlayer} from '../player-provider/PlayerContext.ts';
import {selectIsPlaying, selectJumpCount} from '../selectors.ts';
import type {SongColumn} from '../../track/track.ts';
import {
  type Following,
  followPlayhead,
  followingFromStart,
} from './follow-playhead.ts';
import './Playhead.css';

type PlayheadProps = {
  columnsPerBar: number;
  scroller: RefObject<HTMLDivElement | null>;
};

function Playhead(props: PlayheadProps) {
  const {columnsPerBar, scroller}: PlayheadProps = props;
  const isPlaying: boolean = useAppSelector(selectIsPlaying);
  const jumpCount: number = useAppSelector(selectJumpCount);
  const player: Player = usePlayer();
  const line = useRef<HTMLDivElement>(null);
  const following = useRef<Following>(followingFromStart);

  // A jump to another bar follows the playhead again, as Play does.
  useEffect(() => {
    following.current = followingFromStart;
  }, [isPlaying, jumpCount]);

  // Moved on every frame past React, which would draw the grid again each time.
  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    function moveTo(place: SongColumn): void {
      if (line.current === null || scroller.current === null) {
        return;
      }
      const barColumn: number = place.bar * columnsPerBar;
      const column: number = barColumn + place.position;
      line.current.hidden = false;
      line.current.style.left = `calc(${column} * var(--cell-size))`;

      const playheadLeft: number = line.current.offsetLeft;
      following.current = followPlayhead(following.current, {
        playheadLeft,
        barLeft: column === 0 ? 0 : (playheadLeft * barColumn) / column,
        scrollLeft: scroller.current.scrollLeft,
        viewWidth: scroller.current.clientWidth,
        farthestScrollLeft:
          scroller.current.scrollWidth - scroller.current.clientWidth,
      });
      if (following.current.scrollLeft !== scroller.current.scrollLeft) {
        scroller.current.scrollLeft = following.current.scrollLeft ?? 0;
        // The browser rounds the distance, and stops at the end of the song.
        following.current.scrollLeft = scroller.current.scrollLeft;
      }
    }

    function drawFrame(): void {
      const place: SongColumn | null = player.placeNow();
      if (place !== null) {
        moveTo(place);
      }
      frame = requestAnimationFrame(drawFrame);
    }

    let frame: number = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, columnsPerBar, scroller, player]);

  return isPlaying && <div className="playhead" ref={line} hidden />;
}

export default Playhead;
