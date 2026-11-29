import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';

const app = express();
app.use(express.json({ limit: '1mb' }));

const submissions = new Map();
const MAX_OUTPUT_BYTES = 256 * 1024;

const decodeBase64 = (val) => {
  if (!val) return '';
  return Buffer.from(val, 'base64').toString('utf8');
};

const encodeBase64 = (val) => {
  if (val === null || val === undefined) return null;
  return Buffer.from(String(val), 'utf8').toString('base64');
};

const normalizeOutput = (str) =>
  String(str || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();

function runProcess(cmd, args, { cwd, stdin = '', timeoutMs = 3000 } = {}) {
  return new Promise((resolve) => {
    const startTime = process.hrtime.bigint();
    const child = spawn(cmd, args, { cwd, stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdout.length < MAX_OUTPUT_BYTES) {
        stdout += chunk.toString('utf8').slice(0, MAX_OUTPUT_BYTES - stdout.length);
      }
    });

    child.stderr.on('data', (chunk) => {
      if (stderr.length < MAX_OUTPUT_BYTES) {
        stderr += chunk.toString('utf8').slice(0, MAX_OUTPUT_BYTES - stderr.length);
      }
    });

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        exitCode: 1,
        stdout,
        stderr: err.message,
        timedOut: false,
        elapsedSec: Number(process.hrtime.bigint() - startTime) / 1e9,
      });
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        exitCode: code ?? 1,
        stdout,
        stderr,
        timedOut,
        elapsedSec: Number(process.hrtime.bigint() - startTime) / 1e9,
      });
    });

    child.stdin.on('error', () => {});
    if (stdin) {
      child.stdin.write(stdin);
    }
    child.stdin.end();
  });
}

async function executeCode({ sourceCode, languageId, stdin, expectedOutput, cpuTimeLimitSec = 3 }) {
  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'j0-'));
  const timeoutMs = Math.min(10000, Math.max(1000, Math.round(cpuTimeLimitSec * 1000)));

  try {
    let runCmd;
    let runArgs;
    let compileRes = null;

    if (languageId === 71) {
      // Python 3
      const file = path.join(tmpDir, 'main.py');
      await fs.promises.writeFile(file, sourceCode, 'utf8');
      runCmd = 'python3';
      runArgs = [file];
    } else if (languageId === 63) {
      // JavaScript (Node.js)
      const file = path.join(tmpDir, 'main.js');
      await fs.promises.writeFile(file, sourceCode, 'utf8');
      runCmd = 'node';
      runArgs = [file];
    } else if (languageId === 54) {
      // C++ (g++)
      const srcFile = path.join(tmpDir, 'main.cpp');
      const binFile = path.join(tmpDir, 'main');
      await fs.promises.writeFile(srcFile, sourceCode, 'utf8');
      compileRes = await runProcess('g++', ['-O2', '-std=c++17', srcFile, '-o', binFile], {
        cwd: tmpDir,
        timeoutMs: 10000,
      });
      if (compileRes.exitCode !== 0) {
        return {
          status: { id: 6, description: 'Compilation Error' },
          stdout: null,
          stderr: null,
          compile_output: compileRes.stderr || compileRes.stdout || 'Compilation failed',
          time: compileRes.elapsedSec.toFixed(3),
          memory: 2048,
        };
      }
      runCmd = binFile;
      runArgs = [];
    } else if (languageId === 62) {
      // Java
      const match = sourceCode.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
      const className = match ? match[1] : 'Main';
      const srcFile = path.join(tmpDir, `${className}.java`);
      await fs.promises.writeFile(srcFile, sourceCode, 'utf8');
      compileRes = await runProcess('javac', [srcFile], {
        cwd: tmpDir,
        timeoutMs: 10000,
      });
      if (compileRes.exitCode !== 0) {
        return {
          status: { id: 6, description: 'Compilation Error' },
          stdout: null,
          stderr: null,
          compile_output: compileRes.stderr || compileRes.stdout || 'Java compilation failed',
          time: compileRes.elapsedSec.toFixed(3),
          memory: 4096,
        };
      }
      runCmd = 'java';
      runArgs = ['-cp', tmpDir, className];
    } else {
      return {
        status: { id: 14, description: 'Unsupported Language' },
        stdout: null,
        stderr: `Unsupported language_id: ${languageId}`,
        compile_output: null,
        time: '0.000',
        memory: 0,
      };
    }

    const execRes = await runProcess(runCmd, runArgs, {
      cwd: tmpDir,
      stdin,
      timeoutMs,
    });

    if (execRes.timedOut) {
      return {
        status: { id: 5, description: 'Time Limit Exceeded' },
        stdout: execRes.stdout || null,
        stderr: execRes.stderr || 'Time limit exceeded',
        compile_output: null,
        time: execRes.elapsedSec.toFixed(3),
        memory: 4096,
      };
    }

    if (execRes.exitCode !== 0) {
      return {
        status: { id: 11, description: 'Runtime Error (NZEC)' },
        stdout: execRes.stdout || null,
        stderr: execRes.stderr || `Process exited with code ${execRes.exitCode}`,
        compile_output: null,
        time: execRes.elapsedSec.toFixed(3),
        memory: 2048,
      };
    }

    const actualNorm = normalizeOutput(execRes.stdout);
    const expectedNorm = normalizeOutput(expectedOutput);
    const isWrong =
      expectedOutput !== undefined && expectedOutput !== null && actualNorm !== expectedNorm;

    return {
      status: isWrong
        ? { id: 4, description: 'Wrong Answer' }
        : { id: 3, description: 'Accepted' },
      stdout: execRes.stdout,
      stderr: execRes.stderr || null,
      compile_output: null,
      time: execRes.elapsedSec.toFixed(3),
      memory: 2048,
    };
  } finally {
    await fs.promises.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

app.get('/health', (_req, res) => {
  res.json({ status: 'healthy', version: 'sandbox-judge0-v2.0' });
});

app.get('/languages', (_req, res) => {
  res.json([
    { id: 54, name: 'C++ (GCC)' },
    { id: 62, name: 'Java (OpenJDK 17)' },
    { id: 71, name: 'Python 3' },
    { id: 63, name: 'JavaScript (Node.js 20)' },
  ]);
});

app.post('/submissions', async (req, res) => {
  const token = `j0-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const isBase64 = req.query.base64_encoded === 'true';

  const rawSource = req.body.source_code || '';
  const rawStdin = req.body.stdin || '';
  const rawExpected = req.body.expected_output;

  const sourceCode = isBase64 ? decodeBase64(rawSource) : rawSource;
  const stdin = isBase64 ? decodeBase64(rawStdin) : rawStdin;
  const expectedOutput =
    rawExpected !== undefined && rawExpected !== null
      ? isBase64
        ? decodeBase64(rawExpected)
        : rawExpected
      : null;

  const languageId = Number(req.body.language_id || 71);
  const cpuTimeLimitSec = Number(req.body.cpu_time_limit || 3);

  const execResult = await executeCode({
    sourceCode,
    languageId,
    stdin,
    expectedOutput,
    cpuTimeLimitSec,
  });

  const responsePayload = {
    token,
    stdout: isBase64 ? encodeBase64(execResult.stdout) : execResult.stdout,
    stderr: isBase64 ? encodeBase64(execResult.stderr) : execResult.stderr,
    compile_output: isBase64 ? encodeBase64(execResult.compile_output) : execResult.compile_output,
    time: execResult.time,
    memory: execResult.memory,
    message: null,
    status: execResult.status,
  };

  if (submissions.size >= 500) {
    const oldestKey = submissions.keys().next().value;
    submissions.delete(oldestKey);
  }
  submissions.set(token, responsePayload);

  if (req.query.wait === 'true') {
    return res.status(201).json(responsePayload);
  }
  return res.status(201).json({ token });
});

app.get('/submissions/:token', (req, res) => {
  const { token } = req.params;
  const result = submissions.get(token);
  if (!result) {
    return res.status(404).json({ error: 'Submission not found' });
  }
  return res.json(result);
});

const PORT = process.env.PORT || 2358;
app.listen(PORT, () => {
  console.log(`[Judge0 Sandbox] Running on port ${PORT}`);
});
