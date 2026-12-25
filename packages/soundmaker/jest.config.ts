import type {Config} from 'jest';
import {reactJestConfig} from '../../jest.react.ts';

const config: Config = {
  ...reactJestConfig,
  setupFiles: ['<rootDir>/jest.setup.ts'],
};

export default config;
