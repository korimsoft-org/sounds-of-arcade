import type {Config} from 'jest';
import {baseJestConfig} from './jest.base.ts';

export const reactJestConfig: Config = {
  ...baseJestConfig,
  testEnvironment: 'jsdom',
  testEnvironmentOptions: {
    customExportConditions: ['development', 'browser'],
  },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/../../jest.style-stub.ts',
  },
  transform: {
    ...baseJestConfig.transform,
    '^.+\\.tsx$': [
      '@swc/jest',
      {
        jsc: {
          parser: {syntax: 'typescript', tsx: true},
          transform: {react: {runtime: 'automatic'}},
        },
      },
    ],
  },
};
