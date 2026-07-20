import { connectDatabase, disconnectDatabase } from '../config/database.js';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';

const syncIndexes = async () => {
  try {
    await connectDatabase();
    await Promise.all([User.syncIndexes(), Transaction.syncIndexes(), Budget.syncIndexes()]);
    console.log('MongoDB indexes synchronized successfully');
  } finally {
    await disconnectDatabase();
  }
};

syncIndexes().catch((error) => {
  console.error('Index synchronization failed:', error.message);
  process.exitCode = 1;
});
