import http from 'http';
import url from 'url';
import { handleRequest } from './router.js';
import { seedDatabase } from '../scripts/seed.js';

const PORT = process.env.PORT || 5001;

// Seed initial database state for testing
await seedDatabase();

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const path = parsedUrl.pathname;
  const queryParams = parsedUrl.query;
  const headers = req.headers;

  // Collect request body
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', async () => {
    const rawBody = Buffer.concat(chunks).toString('utf-8');

    const response = await handleRequest({
      method,
      path,
      headers,
      queryParams,
      body: rawBody,
    });

    res.writeHead(response.status, response.headers);
    res.end(JSON.stringify(response.data));
  });
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 ShareBite Cloud API Server is running locally!`);
  console.log(`📡 Local Endpoint: http://localhost:${PORT}`);
  console.log(`🏥 Health Check:   http://localhost:${PORT}/api/health`);
  console.log(`🍲 API Donations:  http://localhost:${PORT}/api/donations`);
  console.log(`======================================================\n`);
});
