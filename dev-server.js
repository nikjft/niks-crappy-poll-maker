import http from 'node:http';
import path from 'node:path';
import { handleRequest } from './src/worker.js';
import { createLocalD1 } from './src/local-db.js';

const PORT = Number(process.env.PORT || 8787);
const db = createLocalD1(path.join(process.cwd(), '.data', 'local-polls.json'));

const server = http.createServer(async (req, res) => {
  try {
    const origin = `http://${req.headers.host || 'localhost:' + PORT}`;
    const url = new URL(req.url || '/', origin);

    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const body = chunks.length > 0 ? Buffer.concat(chunks) : undefined;

    const webRequest = new Request(url.toString(), {
      method: req.method,
      headers: req.headers,
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
    });

    const webResponse = await handleRequest(webRequest, db);
    res.statusCode = webResponse.status;
    webResponse.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    const arrBuf = await webResponse.arrayBuffer();
    res.end(Buffer.from(arrBuf));
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.end('Internal server error');
  }
});

server.listen(PORT, () => {
  console.log(`Quick Poll dev server running at http://localhost:${PORT}`);
});
