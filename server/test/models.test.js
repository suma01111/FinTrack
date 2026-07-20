import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';

const userId = new mongoose.Types.ObjectId();

test('User normalizes email and never serializes a password', async () => {
  const user = new User({ name: 'Aarav Sharma', email: '  AARAV@EXAMPLE.COM ', password: 'SecurePass123!' });
  await user.validate();

  assert.equal(user.email, 'aarav@example.com');
  assert.equal(user.toJSON().password, undefined);
});

test('Transaction accepts a category belonging to its type', async () => {
  const transaction = new Transaction({
    userId,
    title: 'Monthly salary',
    amount: 85000,
    type: 'Income',
    category: 'Salary',
    date: new Date('2026-07-01'),
  });

  await assert.doesNotReject(transaction.validate());
});

test('Transaction rejects a category belonging to the other type', async () => {
  const transaction = new Transaction({
    userId,
    title: 'Incorrect category',
    amount: 2000,
    type: 'Expense',
    category: 'Salary',
    date: new Date('2026-07-02'),
  });

  await assert.rejects(transaction.validate(), /not valid for an expense transaction/);
});

test('Budget enforces YYYY-MM and non-negative limits', async () => {
  const validBudget = new Budget({ userId, month: '2026-07', limit: 40000 });
  await assert.doesNotReject(validBudget.validate());

  const invalidBudget = new Budget({ userId, month: 'July 2026', limit: -1 });
  await assert.rejects(invalidBudget.validate());
});

