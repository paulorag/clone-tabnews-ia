import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import path from "node:path";
import { parseEnv } from "node:util";

const require = createRequire(import.meta.url);
const HOST = "127.0.0.1";
const SERVER_START_TIMEOUT_MS = 30000;
const SERVER_STOP_TIMEOUT_MS = 5000;

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, HOST, () => {
      const { port } = server.address();
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(port);
      });
    });
  });
}

function stopServer(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const forceKillTimer = setTimeout(() => {
      child.kill("SIGKILL");
    }, SERVER_STOP_TIMEOUT_MS);
    forceKillTimer.unref();

    child.once("close", () => {
      clearTimeout(forceKillTimer);
      resolve();
    });

    child.kill("SIGTERM");
  });
}

async function waitForServer(url, child, getLogs) {
  const deadline = Date.now() + SERVER_START_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(
        `O servidor Next.js encerrou antes de ficar pronto (código ${child.exitCode}).\n${getLogs()}`,
      );
    }

    try {
      const response = await fetch(url, {
        method: "HEAD",
        signal: AbortSignal.timeout(2000),
      });
      await response.body?.cancel();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  throw new Error(
    `Tempo limite excedido aguardando o servidor Next.js em ${url}.\n${getLogs()}`,
  );
}

function loadDevelopmentEnv() {
  const envPath = path.resolve(process.cwd(), ".env.development");
  if (!existsSync(envPath)) {
    return {};
  }

  return parseEnv(readFileSync(envPath, "utf8"));
}

export default async function setup(project) {
  const port = await getAvailablePort();
  const baseUrl = `http://${HOST}:${port}`;
  const nextBin = require.resolve("next/dist/bin/next");
  const developmentEnv = loadDevelopmentEnv();

  const logs = [];
  const serverProcess = spawn(
    process.execPath,
    [nextBin, "start", "-H", HOST, "-p", String(port)],
    {
      env: {
        ...developmentEnv,
        ...process.env,
        NODE_ENV: "production",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  serverProcess.stdout?.on("data", (chunk) => logs.push(chunk.toString()));
  serverProcess.stderr?.on("data", (chunk) => logs.push(chunk.toString()));

  try {
    await waitForServer(baseUrl, serverProcess, () => logs.join(""));
  } catch (error) {
    await stopServer(serverProcess);
    throw error;
  }

  project.provide("baseUrl", baseUrl);

  return async function teardown() {
    await stopServer(serverProcess);
  };
}
