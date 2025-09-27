const mongoose = require('mongoose');

const cashFlowSchema = new mongoose.Schema({
  businessId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Business',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: [true, 'Cash flow type is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    maxlength: [50, 'Category cannot exceed 50 characters']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  source: {
    type: String,
    trim: true,
    maxlength: [100, 'Source cannot exceed 100 characters']
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  attachments: [{
    filename: String,
    originalName: String,
    mimeType: String,
    size: Number,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  recurring: {
    isRecurring: { type: Boolean, default: false },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
      default: 'monthly'
    },
    nextDueDate: Date,
    endDate: Date,
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'CashFlow' }
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'completed'
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  metadata: {
    paymentMethod: String,
    reference: String,
    invoiceNumber: String,
    taxAmount: { type: Number, default: 0 },
    discount: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
cashFlowSchema.index({ businessId: 1, date: -1 });
cashFlowSchema.index({ businessId: 1, type: 1 });
cashFlowSchema.index({ businessId: 1, category: 1 });
cashFlowSchema.index({ userId: 1 });
cashFlowSchema.index({ date: -1 });
cashFlowSchema.index({ 'recurring.isRecurring': 1 });
cashFlowSchema.index({ status: 1 });

// Compound indexes for analytics
cashFlowSchema.index({ businessId: 1, type: 1, date: -1 });
cashFlowSchema.index({ businessId: 1, category: 1, date: -1 });

// Virtual for net amount (after tax and discount)
cashFlowSchema.virtual('netAmount').get(function() {
  return this.amount - (this.metadata.taxAmount || 0) + (this.metadata.discount || 0);
});

// Pre-save middleware to validate recurring entries
cashFlowSchema.pre('save', function(next) {
  if (this.recurring.isRecurring && !this.recurring.nextDueDate) {
    const now = new Date();
    switch (this.recurring.frequency) {
      case 'daily':
        this.recurring.nextDueDate = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        break;
      case 'weekly':
        this.recurring.nextDueDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        break;
      case 'monthly':
        this.recurring.nextDueDate = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
        break;
      case 'quarterly':
        this.recurring.nextDueDate = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
        break;
      case 'yearly':
        this.recurring.nextDueDate = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
        break;
    }
  }
  next();
});

// Static method to get business cash flow summary
cashFlowSchema.statics.getBusinessSummary = function(businessId, startDate, endDate) {
  const matchStage = {
    businessId: mongoose.Types.ObjectId(businessId),
    status: 'completed'
  };

  if (startDate && endDate) {
    matchStage.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
        average: { $avg: '$amount' },
        categories: {
          $push: {
            category: '$category',
            amount: '$amount'
          }
        }
      }
    },
    {
      $group: {
        _id: null,
        income: {
          $sum: {
            $cond: [{ $eq: ['$_id', 'income'] }, '$total', 0]
          }
        },
        expenses: {
          $sum: {
            $cond: [{ $eq: ['$_id', 'expense'] }, '$total', 0]
          }
        },
        incomeCount: {
          $sum: {
            $cond: [{ $eq: ['$_id', 'income'] }, '$count', 0]
          }
        },
        expenseCount: {
          $sum: {
            $cond: [{ $eq: ['$_id', 'expense'] }, '$count', 0]
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        totalIncome: '$income',
        totalExpenses: '$expenses',
        netProfit: { $subtract: ['$income', '$expenses'] },
        profitMargin: {
          $cond: [
            { $gt: ['$income', 0] },
            { $multiply: [{ $divide: [{ $subtract: ['$income', '$expenses'] }, '$income'] }, 100] },
            0
          ]
        },
        incomeCount: '$incomeCount',
        expenseCount: '$expenseCount'
      }
    }
  ]);
};

// Static method to get category breakdown
cashFlowSchema.statics.getCategoryBreakdown = function(businessId, startDate, endDate) {
  const matchStage = {
    businessId: mongoose.Types.ObjectId(businessId),
    status: 'completed'
  };

  if (startDate && endDate) {
    matchStage.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          type: '$type',
          category: '$category'
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
        average: { $avg: '$amount' }
      }
    },
    {
      $group: {
        _id: '$_id.type',
        categories: {
          $push: {
            category: '$_id.category',
            total: '$total',
            count: '$count',
            average: '$average'
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        type: '$_id',
        categories: {
          $sortArray: {
            input: '$categories',
            sortBy: { total: -1 }
          }
        }
      }
    }
  ]);
};

// Static method to get monthly trends
cashFlowSchema.statics.getMonthlyTrends = function(businessId, months = 12) {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);

  return this.aggregate([
    {
      $match: {
        businessId: mongoose.Types.ObjectId(businessId),
        date: { $gte: startDate },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type'
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: {
          year: '$_id.year',
          month: '$_id.month'
        },
        income: {
          $sum: {
            $cond: [{ $eq: ['$_id.type', 'income'] }, '$total', 0]
          }
        },
        expenses: {
          $sum: {
            $cond: [{ $eq: ['$_id.type', 'expense'] }, '$total', 0]
          }
        },
        incomeCount: {
          $sum: {
            $cond: [{ $eq: ['$_id.type', 'income'] }, '$count', 0]
          }
        },
        expenseCount: {
          $sum: {
            $cond: [{ $eq: ['$_id.type', 'expense'] }, '$count', 0]
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        income: '$income',
        expenses: '$expenses',
        netProfit: { $subtract: ['$income', '$expenses'] },
        incomeCount: '$incomeCount',
        expenseCount: '$expenseCount'
      }
    },
    { $sort: { year: 1, month: 1 } }
  ]);
};

module.exports = mongoose.model('CashFlow', cashFlowSchema);
