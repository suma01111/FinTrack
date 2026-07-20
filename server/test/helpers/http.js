import http from 'node:http';

export const createTestClient = (app) => {
  let server;
  let baseUrl;

  const start = () =>
    new Promise((resolve, reject) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve(baseUrl);
      });
      server.on('error', reject);
    });

  const stop = () =>
    new Promise((resolve, reject) => {
      if (!server) return resolve();
      server.close((error) => (error ? reject(error) : resolve()));
    });

  const request = (method, path, { body, token, query } = {}) =>
    new Promise((resolve, reject) => {
      const url = new URL(path, baseUrl);
      if (query) {
        Object.entries(query).forEach(([key, value]) => {
          if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
        });
      }

      const headers = {};
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      if (token) headers.Authorization = `Bearer ${token}`;

      const req = http.request(
        {
          method,
          hostname: url.hostname,
          port: url.port,
          path: `${url.pathname}${url.search}`,
          headers,
        },
        (res) => {
          const chunks = [];
          res.on('data', (chunk) => chunks.push(chunk));
          res.on('end', () => {
            const raw = Buffer.concat(chunks);
            const contentType = res.headers['content-type'] ?? '';
            let parsed = raw.toString('utf8');
            if (contentType.includes('application/json') && parsed) {
              try {
                parsed = JSON.parse(parsed);
              } catch {
                // keep raw string
              }
            }
            resolve({
              status: res.statusCode,
              headers: res.headers,
              body: parsed,
              raw,
            });
          });
        },
      );

      req.on('error', reject);
      if (body !== undefined) req.write(JSON.stringify(body));
      req.end();
    });

  return { start, stop, request };
};
