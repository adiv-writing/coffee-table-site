import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

// Each test gets a separate URL namespace and failure counters.
export async function serveFixtures(directory, journeys) {
  const root = path.resolve(directory);
  const cases = new Map(journeys.map(test => [test.name, {test, requests: [], failures: []}]));
  const mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css',
    '.png':'image/png', '.jpg':'image/jpeg', '.woff2':'font/woff2', '.ttf':'font/ttf'};
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const parts = url.pathname.split('/').filter(Boolean);
    let state;
    if (parts[0] === 'case') {
      parts.shift();
      state = cases.get(parts.shift());
      if (!state) { response.writeHead(404).end(); return; }
    }
    const relative = decodeURIComponent(parts.join('/') || 'suite.html');
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
    response.setHeader('Cache-Control', 'no-store');
    if (state) {
      state.requests.push(relative);
      for (const rule of state.test.network || []) {
        if (!new RegExp(rule.match).test(relative)) continue;
        const count = state.requests.filter(item => new RegExp(rule.match).test(item)).length;
        if (count <= rule.failures) {
          state.failures.push(relative);
          response.writeHead(503).end('Simulated unavailable resource');
          return;
        }
      }
    }
    fs.readFile(file, (error, data) => {
      if (error) { response.writeHead(404).end(); return; }
      response.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream'});
      response.end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return {
    url: 'http://127.0.0.1:' + server.address().port,
    cases,
    close: () => new Promise(resolve => server.close(resolve))
  };
}
