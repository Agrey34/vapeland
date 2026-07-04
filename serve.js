// Persistent dev server runner - keeps Next.js alive between tool invocations
const { spawn } = require('child_process');
const path = require('path');

const server = spawn('npx', ['next', 'dev', '-p', '3000'], {
  cwd: path.resolve(__dirname),
  stdio: ['ignore', 'pipe', 'pipe'],
  detached: false,
});

server.stdout.on('data', (data) => {
  process.stdout.write(data);
});
server.stderr.on('data', (data) => {
  process.stderr.write(data);
});

server.on('exit', (code) => {
  console.log(`Server exited with code ${code}`);
});

// Keep this process alive
process.on('SIGTERM', () => {
  server.kill();
  process.exit(0);
});