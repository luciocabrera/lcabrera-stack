#!/usr/bin/env node

/**
 * Builds the showcase, serves the production build, and audits it with
 * Lighthouse through a Playwright-driven Chromium.
 *
 * The server child is spawned with piped stdio, and a live child with piped
 * stdio keeps the event loop alive — so waiting on its exit code alone hangs
 * rather than finishing. The caller owns the child only once the start helper
 * returns, which is why the failure path kills it there rather than leaving
 * that to whoever called.
 *
 * Exit codes: 0 = the audit ran and the report was written, 1 = the build, the
 * server or the audit failed.
 */

import lighthouse from 'lighthouse';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { chromium } from 'playwright';

const ESCAPE = '\u{1B}';

const PORT = 3000;
const AUDIT_URL = `http://localhost:${PORT}`;
const CHROME_DEBUG_PORT = 9222;
const REPORT_DIR = './lighthouse-reports';
const SERVER_ENTRY_PATH = 'build/server/index.js';
const TIMESTAMP = new Date()
  .toISOString()
  .replaceAll(/[:.]/g, '-')
  .slice(0, -5);

const colors = {
  blue: `${ESCAPE}[34m`,
  green: `${ESCAPE}[32m`,
  red: `${ESCAPE}[31m`,
  reset: `${ESCAPE}[0m`,
  yellow: `${ESCAPE}[33m`,
};

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function getLocalBinaryPath(binaryName) {
  const executableName =
    process.platform === 'win32' ? `${binaryName}.cmd` : binaryName;

  return resolve(process.cwd(), 'node_modules', '.bin', executableName);
}

function getScoreColor(score) {
  if (score >= 90) {
    return colors.green;
  }

  return score >= 50 ? colors.yellow : colors.red;
}

async function isServerResponding(url) {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false;
  }
}

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function logStep(step) {
  log(`\n📋 ${step}`, colors.blue);
}

async function runAudit() {
  log('\n🚀 Lighthouse Audit Pipeline', colors.blue);
  log('=====================================\n');

  await runBuild();
  const serverProcess = await startProductionServer();

  try {
    const scores = await runLighthouse(AUDIT_URL);

    logStep('Audit Complete!');
    log(
      `\nFull HTML report: ${REPORT_DIR}/lighthouse-${TIMESTAMP}.html\n`,
      colors.blue,
    );

    log('Summary:', colors.blue);
    const average =
      Object.values(scores.categories).reduce((sum, category) => {
        return sum + category.score;
      }, 0) / Object.keys(scores.categories).length;

    log(`  Average score: ${Math.round(average * 100)}/100\n`);
  } finally {
    logStep('Stopping server...');
    serverProcess.kill();
  }
}

async function runBuild() {
  logStep('Building for production...');
  await runProcess(getLocalBinaryPath('react-router'), ['build']);
}

async function runLighthouse(url) {
  logStep('Running Lighthouse audit...');

  const browser = await chromium.launch({
    args: [`--remote-debugging-port=${CHROME_DEBUG_PORT}`],
    headless: true,
  });

  try {
    const options = {
      logLevel: 'info',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      output: ['json', 'html'],
      port: CHROME_DEBUG_PORT,
    };

    const runnerResult = await lighthouse(url, options);

    if (!runnerResult) {
      throw new Error('Lighthouse audit failed');
    }

    if (!existsSync(REPORT_DIR)) {
      mkdirSync(REPORT_DIR, { recursive: true });
    }

    const jsonReportPath = `${REPORT_DIR}/lighthouse-${TIMESTAMP}.json`;
    const htmlReportPath = `${REPORT_DIR}/lighthouse-${TIMESTAMP}.html`;

    writeFileSync(jsonReportPath, runnerResult.report[0]);
    writeFileSync(htmlReportPath, runnerResult.report[1]);

    log(`✓ JSON report saved: ${jsonReportPath}`, colors.green);
    log(`✓ HTML report saved: ${htmlReportPath}`, colors.green);

    const scores = JSON.parse(runnerResult.report[0]);
    const { categories } = scores;

    logStep('Lighthouse Scores:');
    for (const [name, data] of Object.entries(categories)) {
      const score = Math.round(data.score * 100);
      log(`  ${name}: ${score}/100`, getScoreColor(score));
    }

    return scores;
  } finally {
    await browser.close();
  }
}

async function runProcess(command, args = [], stdio = 'inherit') {
  return new Promise((resolvePromise, rejectPromise) => {
    const processHandle = spawn(command, args, {
      stdio,
    });

    processHandle.on('error', (error) => {
      rejectPromise(error);
    });

    processHandle.on('close', (code) => {
      if (code === 0) {
        resolvePromise();
        return;
      }

      rejectPromise(new Error(`Command failed with code ${code}`));
    });
  });
}

async function startProductionServer() {
  logStep('Starting production server...');

  const serverProcess = spawn(
    getLocalBinaryPath('react-router-serve'),
    [SERVER_ENTRY_PATH],
    {
      stdio: 'pipe',
    },
  );

  serverProcess.stdout?.on('data', (data) => {
    console.log(`[server] ${data}`);
  });

  serverProcess.stderr?.on('data', (data) => {
    console.error(`[server] ${data}`);
  });

  serverProcess.on('error', (error) => {
    log(`\n❌ Server process error: ${getErrorMessage(error)}`, colors.red);
  });

  try {
    await waitForServer(AUDIT_URL, 60);
  } catch (error) {
    serverProcess.kill();
    throw error;
  }

  return serverProcess;
}

async function waitForServer(url, maxAttempts = 30) {
  const ready = await Array.from({ length: maxAttempts })
    .keys()
    .reduce(async (earlier, attempt) => {
      if (await earlier) return true;
      if (attempt > 0) await setTimeout(1000);
      return isServerResponding(url);
    }, Promise.resolve(false));
  if (!ready) {
    throw new Error('Server failed to start');
  }
  log('✓ Server is ready', colors.green);
}

try {
  await runAudit();
} catch (error) {
  log(`\n❌ Error: ${getErrorMessage(error)}`, colors.red);
  process.exitCode = 1;
}
