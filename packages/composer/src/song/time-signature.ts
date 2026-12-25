export const TimeSignature = {
  TwoFour: '2/4',
  ThreeFour: '3/4',
  FourFour: '4/4',
  FiveFour: '5/4',
  SixEight: '6/8',
  SevenEight: '7/8',
  NineEight: '9/8',
  TwelveEight: '12/8',
} as const;

export type TimeSignature = (typeof TimeSignature)[keyof typeof TimeSignature];
