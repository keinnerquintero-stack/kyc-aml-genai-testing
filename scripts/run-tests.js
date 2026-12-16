'use strict';
/**
 * Cross-platform runner (Windows, macOS, Linux):
 *   1. runs Jest with JSON output and coverage
 *   2. builds the RTM report from the results
 * Exit code is 1 if Jest failed or a Must requirement is not covered and passing.
 */
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

const root = path.join(__dirname, '..');
fs.mkdirSync(path.join(root, 'reports'), { recursive: true });
const jestBin = require.resolve('jest/bin/jest');
const jest = spawnSync(process.execPath, [jestBin, '--json', '--outputFile=reports/jest-results.json', '--coverage', '--verbose'], { cwd: root, stdio: 'inherit' });
const rtm = spawnSync(process.execPath, [path.join(__dirname, 'generate-rtm-report.js')], { cwd: root, stdio: 'inherit' });
process.exit(jest.status || rtm.status ? 1 : 0);
