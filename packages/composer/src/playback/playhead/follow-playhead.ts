export type Following = {
  isFollowing: boolean;
  // How far the grid was scrolled at the last look, or null before the first one.
  scrollLeft: number | null;
  farthestScrollLeft: number | null;
};

export type PlayheadView = {
  playheadLeft: number;
  barLeft: number;
  scrollLeft: number;
  viewWidth: number;
  farthestScrollLeft: number;
};

export const followingFromStart: Following = {
  isFollowing: true,
  scrollLeft: null,
  farthestScrollLeft: null,
};

export function followPlayhead(
  following: Following,
  view: PlayheadView,
): Following {
  const {
    playheadLeft,
    barLeft,
    scrollLeft,
    viewWidth,
    farthestScrollLeft,
  }: PlayheadView = view;
  const isInView: boolean =
    playheadLeft >= scrollLeft && playheadLeft < scrollLeft + viewWidth;
  // The browser scrolls back by itself when the grid gets too narrow for its position, such as in a shortened song.
  const isGridResized: boolean =
    following.farthestScrollLeft !== farthestScrollLeft;
  const isScrolledByUser: boolean =
    following.scrollLeft !== null &&
    following.scrollLeft !== scrollLeft &&
    !isGridResized;

  if (!following.isFollowing || isInView) {
    return {isFollowing: following.isFollowing, scrollLeft, farthestScrollLeft};
  }
  if (isScrolledByUser) {
    return {isFollowing: false, scrollLeft, farthestScrollLeft};
  }

  const isBarWiderThanView: boolean = playheadLeft - barLeft >= viewWidth;
  return {
    isFollowing: true,
    scrollLeft: isBarWiderThanView ? playheadLeft : barLeft,
    farthestScrollLeft,
  };
}
