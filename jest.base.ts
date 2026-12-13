import type {Config} from 'jest';

export const baseJestConfig: Config = {
  roots: ['<rootDir>/src'],
  transform: {
    '^.+\\.ts$': '@swc/jest',
  },
};
