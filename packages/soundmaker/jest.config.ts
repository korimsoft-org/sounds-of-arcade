import type {Config} from 'jest';
import {baseJestConfig} from '../../jest.base.ts';

const config: Config = {
  ...baseJestConfig,
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/jest.setup.ts'],
  testEnvironmentOptions: {
    customExportConditions: ['development', 'browser'],
  },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/style-stub.ts',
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

export default config;
