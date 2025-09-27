const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Business name is required'],
    trim: true,
    maxlength: [100, 'Business name cannot exceed 100 characters']
  },
  type: {
    type: String,
    enum: ['retail', 'service', 'manufacturing', 'online', 'hybrid'],
    required: [true, 'Business type is required']
  },
  industry: {
    type: String,
    required: [true, 'Industry is required'],
    trim: true,
    maxlength: [50, 'Industry cannot exceed 50 characters']
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  website: {
    type: String,
    match: [/^https?:\/\/.+/, 'Please enter a valid website URL']
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  contact: {
    phone: String,
    email: String,
    fax: String
  },
  settings: {
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD']
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    language: {
      type: String,
      enum: ['en', 'hi', 'pa'],
      default: 'en'
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      voice: { type: Boolean, default: true },
      sms: { type: Boolean, default: false }
    },
    privacy: {
      dataRetention: { type: Number, default: 365 }, // days
      shareAnalytics: { type: Boolean, default: false },
      allowDataExport: { type: Boolean, default: true },
      allowDataImport: { type: Boolean, default: true }
    },
    features: {
      voiceCommands: { type: Boolean, default: true },
      aiChat: { type: Boolean, default: true },
      analytics: { type: Boolean, default: true },
      multiUser: { type: Boolean, default: true },
      apiAccess: { type: Boolean, default: false }
    }
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'cancelled'],
      default: 'active'
    },
    startDate: { type: Date, default: Date.now },
    endDate: Date,
    maxUsers: { type: Number, default: 1 },
    maxStorage: { type: Number, default: 1000 }, // MB
    features: [String]
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastActivity: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
businessSchema.index({ ownerId: 1 });
businessSchema.index({ name: 1 });
businessSchema.index({ type: 1 });
businessSchema.index({ industry: 1 });
businessSchema.index({ isActive: 1 });
businessSchema.index({ 'subscription.plan': 1 });
businessSchema.index({ 'subscription.status': 1 });

// Virtual for user count
businessSchema.virtual('userCount', {
  ref: 'User',
  localField: '_id',
  foreignField: 'businessId',
  count: true
});

// Virtual for total revenue (from cash flow)
businessSchema.virtual('totalRevenue', {
  ref: 'CashFlow',
  localField: '_id',
  foreignField: 'businessId',
  match: { type: 'income' },
  options: { 
    pipeline: [
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]
  }
});

// Pre-save middleware to update last activity
businessSchema.pre('save', function(next) {
  this.lastActivity = new Date();
  next();
});

// Static method to find businesses by owner
businessSchema.statics.findByOwner = function(ownerId) {
  return this.find({ ownerId }).populate('ownerId', 'name email');
};

// Static method to get business statistics
businessSchema.statics.getStatistics = function(businessId) {
  return this.aggregate([
    { $match: { _id: mongoose.Types.ObjectId(businessId) } },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: 'businessId',
        as: 'users'
      }
    },
    {
      $lookup: {
        from: 'cashflows',
        localField: '_id',
        foreignField: 'businessId',
        as: 'cashflows'
      }
    },
    {
      $project: {
        name: 1,
        type: 1,
        industry: 1,
        userCount: { $size: '$users' },
        totalRevenue: {
          $sum: {
            $map: {
              input: { $filter: { input: '$cashflows', cond: { $eq: ['$$this.type', 'income'] } } },
              as: 'income',
              in: '$$income.amount'
            }
          }
        },
        totalExpenses: {
          $sum: {
            $map: {
              input: { $filter: { input: '$cashflows', cond: { $eq: ['$$this.type', 'expense'] } } },
              as: 'expense',
              in: '$$expense.amount'
            }
          }
        }
      }
    }
  ]);
};

module.exports = mongoose.model('Business', businessSchema);
