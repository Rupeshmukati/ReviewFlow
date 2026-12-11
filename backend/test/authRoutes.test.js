import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import test from 'node:test';
import app from '../src/app.js';

test('internal shop routes require authentication and public signup is absent', async (context) => {
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const shopsResponse = await fetch(`${baseUrl}/api/shops`);
  assert.equal(shopsResponse.status, 401);

  const signupResponse = await fetch(`${baseUrl}/api/auth/signup`, { method: 'POST' });
  assert.equal(signupResponse.status, 404);
});
