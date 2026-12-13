import type {Config} from 'jest';
import {baseJestConfig} from '../../jest.base.ts';

const config: Config = {
  ...baseJestConfig,
  testEnvironment: 'node',
};

export default config;
