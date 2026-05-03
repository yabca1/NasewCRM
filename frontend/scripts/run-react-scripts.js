const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const action = process.argv[2] || 'start';
const root = path.resolve(__dirname, '..');
const tempDir = path.join(root, '.tmp');
const reactScripts = require.resolve('react-scripts/bin/react-scripts');

fs.mkdirSync(tempDir, { recursive: true });

const child = spawn(process.execPath, [reactScripts, action], {
  cwd: root,
  env: {
    ...process.env,
    TMP: tempDir,
    TEMP: tempDir,
  },
  stdio: 'inherit',
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code || 0);
});
