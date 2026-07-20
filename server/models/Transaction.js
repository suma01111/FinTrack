import mongoose from 'mongoose';
import {
  ALL_CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES,
} from '../utils/financeConstants.js';

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must contain at least 2 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than zero'],
      validate: {
        validator: Number.isFinite,
        message: 'Amount must be a finite number',
      },
    },
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: { values: Object.values(TRANSACTION_TYPES), message: 'Type must be Income or Expense' },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: { values: ALL_CATEGORIES, message: 'Choose a supported category' },
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Note cannot exceed 500 characters'],
      default: '',
    },
    date: {
      type: Date,
      required: [true, 'Transaction date is required'],
      index: true,
    },
  },
  { timestamps: true, versionKey: false },
);

transactionSchema.pre('validate', function validateCategoryForType() {
  const allowedCategories = this.type === TRANSACTION_TYPES.INCOME ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (this.type && this.category && !allowedCategories.includes(this.category)) {
    this.invalidate('category', `${this.category} is not valid for an ${this.type.toLowerCase()} transaction`);
  }
});

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1, date: -1 });
transactionSchema.index({ userId: 1, title: 'text', note: 'text' });

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;

