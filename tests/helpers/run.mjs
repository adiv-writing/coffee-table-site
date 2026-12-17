import {journeys} from './config.mjs';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import process from 'node:process';
import path from 'node:path';
import { promisify } from 'node:util';
import { serveFixtures } from './server.mjs';
import dir from './fixtures.mjs';

const browser = process.env.BROWSER_BIN || [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
].find(file => fs.existsSync(file));

console.log('Static checks passed. Running browser tests in ' + dir);
assert.ok(browser, 'Set BROWSER_BIN to the path of Edge or Chrome.');
const host = await serveFixtures(dir, journeys);
try {
const {stdout: html} = await promisify(execFile)(browser, [
  '--headless=new', '--no-first-run', '--disable-background-networking',
  '--user-data-dir=' + path.resolve(dir, 'profile'), '--hide-scrollbars',
  '--virtual-time-budget=90000', '--dump-dom', host.url + '/suite.html'
], { encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 8 * 1024 * 1024 });

const reports = Array.from(html.matchAll(/<pre>(.*?)<\/pre>/g), match => match[1]);
fs.writeFileSync(path.join(dir, 'reports.json'), JSON.stringify(reports, null, 2));
console.log(reports.sort().join('\n'));
assert.ok(!reports.some(report => report.includes('FAIL')), 'Browser assertion failed');
for (const {name, steps, network = []} of journeys) {
  assert.ok(reports.includes(name + ' ' + steps.at(-1).name + ' PASS complete'),
    'Incomplete journey: ' + name);
  console.log('PASS ' + name);
  for (const rule of network) {
    const state = host.cases.get(name);
    assert.ok(state.failures.some(file => new RegExp(rule.match).test(file)),
      'Expected resource failure was not exercised: ' + name + ' ' + rule.match);
    assert.ok(state.requests.filter(file => new RegExp(rule.match).test(file)).length > rule.failures,
      'No successful retry observed: ' + name + ' ' + rule.match);
  }
}
} finally {
  await host.close();
}
fs.rmSync(dir, {recursive: true, maxRetries: 5, retryDelay: 200});
console.log(journeys.length + ' browser journeys passed.');
