import type {Config} from 'jest';
import {baseJestConfig} from '../../jest.base.ts';

const config: Config = {
  ...baseJestConfig,
  testEnvironment: 'node',
  testEnvironmentOptions: {
    customExportConditions: ['development', 'node'],
  },
};

export default config;
