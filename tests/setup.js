import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'node:util';

// React Router needs these browser APIs in the test environment.
globalThis.TextEncoder = TextEncoder;
globalThis.TextDecoder = TextDecoder;
