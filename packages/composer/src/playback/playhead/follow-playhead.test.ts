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
  expectedFollowing: Following;
};

const farthestScrollLeft: number = 3000;

describe('followPlayhead', () => {
  it.each<FollowCase>([
    {
      title: 'leaves the grid alone while the playhead is in view',
      following: {isFollowing: true, scrollLeft: 0, farthestScrollLeft},
      view: {
        playheadLeft: 999,
        barLeft: 800,
        scrollLeft: 0,
        viewWidth: 1000,
        farthestScrollLeft,
      },
      expectedFollowing: {isFollowing: true, scrollLeft: 0, farthestScrollLeft},
    },
    {
      title:
        'scrolls the bar to the left edge when the playhead leaves the view',
      following: {isFollowing: true, scrollLeft: 0, farthestScrollLeft},
      view: {
        playheadLeft: 1000,
        barLeft: 800,
        scrollLeft: 0,
        viewWidth: 1000,
        farthestScrollLeft,
      },
      expectedFollowing: {
        isFollowing: true,
        scrollLeft: 800,
        farthestScrollLeft,
      },
    },
    {
      title: 'scrolls back when the song goes round',
      following: {isFollowing: true, scrollLeft: 800, farthestScrollLeft},
      view: {
        playheadLeft: 0,
        barLeft: 0,
        scrollLeft: 800,
        viewWidth: 1000,
        farthestScrollLeft,
      },
      expectedFollowing: {isFollowing: true, scrollLeft: 0, farthestScrollLeft},
    },
    {
      title: 'scrolls to a start out of view',
      following: followingFromStart,
      view: {
        playheadLeft: 0,
        barLeft: 0,
        scrollLeft: 800,
        viewWidth: 1000,
        farthestScrollLeft,
      },
      expectedFollowing: {isFollowing: true, scrollLeft: 0, farthestScrollLeft},
    },
    {
      title: 'scrolls to the playhead itself in a bar wider than the view',
      following: {isFollowing: true, scrollLeft: 0, farthestScrollLeft},
      view: {
        playheadLeft: 1000,
        barLeft: 0,
        scrollLeft: 0,
        viewWidth: 1000,
        farthestScrollLeft,
      },
      expectedFollowing: {
        isFollowing: true,
        scrollLeft: 1000,
        farthestScrollLeft,
      },
    },
    {
      title: 'goes on following after a scroll that keeps the playhead in view',
      following: {isFollowing: true, scrollLeft: 0, farthestScrollLeft},
      view: {
        playheadLeft: 500,
        barLeft: 400,
        scrollLeft: 300,
        viewWidth: 1000,
        farthestScrollLeft,
      },
      expectedFollowing: {
        isFollowing: true,
        scrollLeft: 300,
        farthestScrollLeft,
      },
    },
    {
      title: 'stops following when the user scrolls away',
      following: {isFollowing: true, scrollLeft: 0, farthestScrollLeft},
      view: {
        playheadLeft: 500,
        barLeft: 400,
        scrollLeft: 900,
        viewWidth: 1000,
        farthestScrollLeft,
      },
      expectedFollowing: {
        isFollowing: false,
        scrollLeft: 900,
        farthestScrollLeft,
      },
    },
    {
      title: 'stays put after that when the playhead leaves the view again',
      following: {isFollowing: false, scrollLeft: 900, farthestScrollLeft},
      view: {
        playheadLeft: 1900,
        barLeft: 1600,
        scrollLeft: 900,
        viewWidth: 1000,
        farthestScrollLeft,
      },
      expectedFollowing: {
        isFollowing: false,
        scrollLeft: 900,
        farthestScrollLeft,
      },
    },
    {
      title:
        'goes on following when a shorter song makes the browser scroll back',
      following: {isFollowing: true, scrollLeft: 2304, farthestScrollLeft},
      view: {
        playheadLeft: 0,
        barLeft: 0,
        scrollLeft: 443,
        viewWidth: 1000,
        farthestScrollLeft: 443,
      },
      expectedFollowing: {
        isFollowing: true,
        scrollLeft: 0,
        farthestScrollLeft: 443,
      },
    },
  ])('$title', ({following, view, expectedFollowing}: FollowCase) => {
    expect(followPlayhead(following, view)).toStrictEqual(expectedFollowing);
  });
});
