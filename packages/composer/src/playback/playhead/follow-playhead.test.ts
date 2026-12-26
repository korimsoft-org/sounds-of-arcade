import {describe, expect, it} from '@jest/globals';
import {
  type Following,
  type PlayheadView,
  followPlayhead,
  followingFromStart,
} from './follow-playhead.ts';

type FollowCase = {
  title: string;
  following: Following;
  view: PlayheadView;
  next: Following;
};

describe('followPlayhead', () => {
  it.each<FollowCase>([
    {
      title: 'leaves the grid alone while the playhead is in view',
      following: {isFollowing: true, scrollLeft: 0},
      view: {playheadLeft: 999, barLeft: 800, scrollLeft: 0, viewWidth: 1000},
      next: {isFollowing: true, scrollLeft: 0},
    },
    {
      title:
        'scrolls the bar to the left edge when the playhead leaves the view',
      following: {isFollowing: true, scrollLeft: 0},
      view: {playheadLeft: 1000, barLeft: 800, scrollLeft: 0, viewWidth: 1000},
      next: {isFollowing: true, scrollLeft: 800},
    },
    {
      title: 'scrolls back when the song goes round',
      following: {isFollowing: true, scrollLeft: 800},
      view: {playheadLeft: 0, barLeft: 0, scrollLeft: 800, viewWidth: 1000},
      next: {isFollowing: true, scrollLeft: 0},
    },
    {
      title: 'scrolls to a start out of view',
      following: followingFromStart,
      view: {playheadLeft: 0, barLeft: 0, scrollLeft: 800, viewWidth: 1000},
      next: {isFollowing: true, scrollLeft: 0},
    },
    {
      title: 'scrolls to the playhead itself in a bar wider than the view',
      following: {isFollowing: true, scrollLeft: 0},
      view: {playheadLeft: 1000, barLeft: 0, scrollLeft: 0, viewWidth: 1000},
      next: {isFollowing: true, scrollLeft: 1000},
    },
    {
      title: 'goes on following after a scroll that keeps the playhead in view',
      following: {isFollowing: true, scrollLeft: 0},
      view: {playheadLeft: 500, barLeft: 400, scrollLeft: 300, viewWidth: 1000},
      next: {isFollowing: true, scrollLeft: 300},
    },
    {
      title: 'stops following when the user scrolls away',
      following: {isFollowing: true, scrollLeft: 0},
      view: {playheadLeft: 500, barLeft: 400, scrollLeft: 900, viewWidth: 1000},
      next: {isFollowing: false, scrollLeft: 900},
    },
    {
      title: 'stays put after that when the playhead leaves the view again',
      following: {isFollowing: false, scrollLeft: 900},
      view: {
        playheadLeft: 1900,
        barLeft: 1600,
        scrollLeft: 900,
        viewWidth: 1000,
      },
      next: {isFollowing: false, scrollLeft: 900},
    },
  ])('$title', ({following, view, next}: FollowCase) => {
    expect(followPlayhead(following, view)).toStrictEqual(next);
  });
});
