import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.PORT = '5055';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/fintrack_test';
process.env.JWT_SECRET = 'integration-test-jwt-secret-32-chars';
process.env.CLIENT_URL = 'http://localhost:5173';

const { default: app } = await import('../app.js');
const { connectDatabase, disconnectDatabase } = await import('../config/database.js');
const { createTestClient } = await import('./helpers/http.js');

const client = createTestClient(app);
const testUser = {
  name: 'Test User',
  email: `test-${Date.now()}@example.com`,
  password: 'SecurePass123!',
};
const newPassword = 'UpdatedPass456!';

let token;
let incomeId;
let expenseId;
const month = '2026-07';

before(async () => {
  await connectDatabase();
  await mongoose.connection.db.dropDatabase();
  await client.start();
});

after(async () => {
  await client.stop();
  await disconnectDatabase();
});

describe('Health', () => {
  test('GET /api/health returns healthy status', async () => {
    const response = await client.request('GET', '/api/health');
    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.database, 'connected');
  });
});

describe('Authentication', () => {
  test('POST /api/auth/register creates a user and returns a token', async () => {
    const response = await client.request('POST', '/api/auth/register', { body: testUser });
    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
    assert.ok(response.body.data.token);
    assert.equal(response.body.data.user.email, testUser.email);
    token = response.body.data.token;
  });

  test('POST /api/auth/register rejects duplicate email', async () => {
    const response = await client.request('POST', '/api/auth/register', { body: testUser });
    assert.equal(response.status, 409);
    assert.match(response.body.message, /already exists/i);
  });

  test('POST /api/auth/register validates password rules', async () => {
    const response = await client.request('POST', '/api/auth/register', {
      body: { name: 'Weak User', email: 'weak@example.com', password: 'short' },
    });
    assert.equal(response.status, 422);
  });

  test('POST /api/auth/login authenticates valid credentials', async () => {
    const response = await client.request('POST', '/api/auth/login', {
      body: { email: testUser.email, password: testUser.password },
    });
    assert.equal(response.status, 200);
    assert.ok(response.body.data.token);
    token = response.body.data.token;
  });

  test('POST /api/auth/login rejects invalid credentials', async () => {
    const response = await client.request('POST', '/api/auth/login', {
      body: { email: testUser.email, password: 'WrongPass123!' },
    });
    assert.equal(response.status, 401);
  });

  test('GET /api/auth/profile requires authentication', async () => {
    const response = await client.request('GET', '/api/auth/profile');
    assert.equal(response.status, 401);
  });

  test('GET /api/auth/profile returns the current user', async () => {
    const response = await client.request('GET', '/api/auth/profile', { token });
    assert.equal(response.status, 200);
    assert.equal(response.body.data.user.email, testUser.email);
  });

  test('PUT /api/auth/profile updates the user name', async () => {
    const response = await client.request('PUT', '/api/auth/profile', {
      token,
      body: { name: 'Updated Name' },
    });
    assert.equal(response.status, 200);
    assert.equal(response.body.data.user.name, 'Updated Name');
  });

  test('PUT /api/auth/change-password rejects an incorrect current password', async () => {
    const response = await client.request('PUT', '/api/auth/change-password', {
      token,
      body: { currentPassword: 'WrongPass123!', newPassword },
    });
    assert.equal(response.status, 401);
  });

  test('PUT /api/auth/change-password updates the password', async () => {
    const response = await client.request('PUT', '/api/auth/change-password', {
      token,
      body: { currentPassword: testUser.password, newPassword },
    });
    assert.equal(response.status, 200);
    token = response.body.data.token;
    testUser.password = newPassword;
  });
});

describe('Transactions', () => {
  test('POST /api/transactions creates income and expense records', async () => {
    const income = await client.request('POST', '/api/transactions', {
      token,
      body: {
        title: 'Monthly salary',
        amount: 85000,
        type: 'Income',
        category: 'Salary',
        note: 'July salary',
        date: `${month}-01T10:00:00.000Z`,
      },
    });
    assert.equal(income.status, 201);
    incomeId = income.body.data.transaction._id;

    const expense = await client.request('POST', '/api/transactions', {
      token,
      body: {
        title: 'Groceries',
        amount: 2500.5,
        type: 'Expense',
        category: 'Food',
        note: 'Weekly groceries',
        date: `${month}-05T12:00:00.000Z`,
      },
    });
    assert.equal(expense.status, 201);
    expenseId = expense.body.data.transaction._id;
  });

  test('POST /api/transactions rejects invalid category for type', async () => {
    const response = await client.request('POST', '/api/transactions', {
      token,
      body: {
        title: 'Bad category',
        amount: 100,
        type: 'Expense',
        category: 'Salary',
        date: `${month}-06T12:00:00.000Z`,
      },
    });
    assert.equal(response.status, 422);
  });

  test('GET /api/transactions lists, filters, and paginates records', async () => {
    const all = await client.request('GET', '/api/transactions', { token, query: { limit: 10 } });
    assert.equal(all.status, 200);
    assert.equal(all.body.data.items.length, 2);
    assert.equal(all.body.data.pagination.total, 2);

    const expenses = await client.request('GET', '/api/transactions', {
      token,
      query: { type: 'Expense', search: 'Groceries' },
    });
    assert.equal(expenses.status, 200);
    assert.equal(expenses.body.data.items.length, 1);
    assert.equal(expenses.body.data.items[0].title, 'Groceries');
  });

  test('PUT /api/transactions/:id updates a transaction', async () => {
    const response = await client.request('PUT', `/api/transactions/${expenseId}`, {
      token,
      body: { title: 'Updated groceries', amount: 2800 },
    });
    assert.equal(response.status, 200);
    assert.equal(response.body.data.transaction.title, 'Updated groceries');
    assert.equal(response.body.data.transaction.amount, 2800);
  });

  test('DELETE /api/transactions/:id removes a transaction', async () => {
    const response = await client.request('DELETE', `/api/transactions/${incomeId}`, { token });
    assert.equal(response.status, 200);

    const missing = await client.request('DELETE', `/api/transactions/${incomeId}`, { token });
    assert.equal(missing.status, 404);
  });
});

describe('Budget', () => {
  test('POST /api/budget upserts a monthly budget', async () => {
    const response = await client.request('POST', '/api/budget', {
      token,
      body: { month, limit: 40000 },
    });
    assert.equal(response.status, 200);
    assert.equal(response.body.data.budget.limit, 40000);
    assert.equal(response.body.data.spent, 2800);
    assert.equal(response.body.data.remaining, 37200);
    assert.equal(response.body.data.exceeded, false);
  });

  test('GET /api/budget returns current month budget details', async () => {
    const response = await client.request('GET', '/api/budget', { token, query: { month } });
    assert.equal(response.status, 200);
    assert.equal(response.body.data.budget.month, month);
  });
});

describe('Analytics', () => {
  test('GET /api/analytics returns summary and chart data', async () => {
    const response = await client.request('GET', '/api/analytics', { token });
    assert.equal(response.status, 200);
    assert.ok(response.body.data.summary);
    assert.ok(Array.isArray(response.body.data.categories));
    assert.ok(Array.isArray(response.body.data.monthly));
    assert.equal(typeof response.body.data.budget.limit, 'number');
  });
});

describe('Reports', () => {
  test('GET /api/report/pdf returns a PDF attachment', async () => {
    const response = await client.request('GET', '/api/report/pdf', { token, query: { month } });
    assert.equal(response.status, 200);
    assert.match(response.headers['content-type'], /application\/pdf/);
    assert.ok(response.raw.length > 1000);
    assert.match(response.raw.toString('binary'), /^%PDF/);
  });

  test('GET /api/report/csv returns a CSV export', async () => {
    const response = await client.request('GET', '/api/report/csv', { token });
    assert.equal(response.status, 200);
    assert.match(response.headers['content-type'], /text\/csv/);
    const csv = response.raw.toString('utf8');
    assert.match(csv, /^"Date","Title","Type","Category","Amount","Note"/);
    assert.match(csv, /Updated groceries/);
  });
});

describe('Errors', () => {
  test('unknown routes return 404', async () => {
    const response = await client.request('GET', '/api/does-not-exist', { token });
    assert.equal(response.status, 404);
  });
});
