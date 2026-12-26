export type Following = {
  isFollowing: boolean;
  // How far the grid was scrolled at the last look, or null before the first one.
  scrollLeft: number | null;
};

export type PlayheadView = {
  playheadLeft: number;
  barLeft: number;
  scrollLeft: number;
  viewWidth: number;
};

export const followingFromStart: Following = {
  isFollowing: true,
  scrollLeft: null,
};

// Turns the page when the playhead has left the view, unless it left because the user scrolled away.
export function followPlayhead(
  following: Following,
  view: PlayheadView,
): Following {
  const {playheadLeft, barLeft, scrollLeft, viewWidth}: PlayheadView = view;
  const isInView: boolean =
    playheadLeft >= scrollLeft && playheadLeft < scrollLeft + viewWidth;
  const isScrolledByUser: boolean =
    following.scrollLeft !== null && following.scrollLeft !== scrollLeft;

  if (!following.isFollowing || isInView) {
    return {isFollowing: following.isFollowing, scrollLeft};
  }
  if (isScrolledByUser) {
    return {isFollowing: false, scrollLeft};
  }

  const isBarWiderThanView: boolean = playheadLeft - barLeft >= viewWidth;
  return {
    isFollowing: true,
    scrollLeft: isBarWiderThanView ? playheadLeft : barLeft,
  };
}
