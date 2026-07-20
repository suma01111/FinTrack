import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    month: {
      type: String,
      required: [true, 'Budget month is required'],
      match: [/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must use YYYY-MM format'],
    },
    limit: {
      type: Number,
      required: [true, 'Budget limit is required'],
      min: [0, 'Budget limit cannot be negative'],
      validate: {
        validator: Number.isFinite,
        message: 'Budget limit must be a finite number',
      },
    },
  },
  { timestamps: true, versionKey: false },
);

budgetSchema.index({ userId: 1, month: 1 }, { unique: true });

const Budget = mongoose.model('Budget', budgetSchema);

export default Budget;

