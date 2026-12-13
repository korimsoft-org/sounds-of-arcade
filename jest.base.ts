import type {Config} from 'jest';

export const baseJestConfig: Config = {
  roots: ['<rootDir>/src'],
  transform: {
    '^.+\\.ts$': '@swc/jest',
    '^.+\\.js$': '@swc/jest',
  },
  // Korimsoft's libraries are published as ES modules, which Jest can only load once they are turned into CommonJS.
  transformIgnorePatterns: ['/node_modules/(?!\\.pnpm/korimsoft-|korimsoft-)'],
};
