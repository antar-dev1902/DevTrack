import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const port = process.env.PORT || '3001';
const host = process.env.HOST || '0.0.0.0';
const binPath = resolve('node_modules', 'json-server', 'lib', 'bin.js');

const child = spawn(process.execPath, [binPath, '-p', port, '-h', host, 'db.json'], {
  stdio: 'inherit',
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
