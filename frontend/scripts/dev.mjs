import net from 'node:net';
import { execSync, spawn } from 'node:child_process';

const PORT = 5173;
const HOST = '127.0.0.1';

const isPortInUse = (port, host) =>
  new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1200);

    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });

    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });

    socket.once('error', () => {
      resolve(false);
    });

    socket.connect(port, host);
  });

const parseWindowsListeningPids = (netstatOutput, port) => {
  const lines = netstatOutput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const pids = new Set();
  const portToken = `:${port}`;

  for (const line of lines) {
    if (!line.includes(portToken) || !line.includes('LISTENING')) {
      continue;
    }

    const parts = line.split(/\s+/);
    const pid = parts[parts.length - 1];
    if (pid && /^\d+$/.test(pid) && pid !== '0') {
      pids.add(pid);
    }
  }

  return [...pids];
};

const killProcessesOnPort = (port) => {
  try {
    if (process.platform === 'win32') {
      const output = execSync(`netstat -ano -p tcp | findstr :${port}`, {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      const pids = parseWindowsListeningPids(output, port);
      for (const pid of pids) {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
      }
      return pids;
    }

    const output = execSync(`lsof -ti tcp:${port}`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const pids = output
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^\d+$/.test(line));

    for (const pid of pids) {
      execSync(`kill -9 ${pid}`, { stdio: 'ignore' });
    }
    return pids;
  } catch {
    return [];
  }
};

const run = async () => {
  const inUse = await isPortInUse(PORT, HOST);

  if (inUse) {
    const killedPids = killProcessesOnPort(PORT);
    if (killedPids.length > 0) {
      console.log(`[dev] Port ${PORT} was in use. Killed PID(s): ${killedPids.join(', ')}`);
    } else {
      console.log(`[dev] Port ${PORT} is in use. Could not auto-kill process. Trying to start anyway...`);
    }
  }

  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const child = spawn(npmCmd, ['run', 'dev:raw'], {
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32',
  });

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
};

void run();
