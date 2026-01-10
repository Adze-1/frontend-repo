import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  applicationNumber: {
    type: String,
    unique: true,
  },
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  applicantName: {
    type: String,
    required: true,
  },
  applicantEmail: {
    type: String,
    required: true,
  },
  applicantPhone: {
    type: String,
    required: true,
  },
  parcelLocation: {
    type: String,
    required: true,
  },
  area: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'under_review', 'approved', 'rejected'],
    default: 'pending',
  },
  documents: [{
    type: String,
  }],
  submittedAt: {
    type: Date,
    default: Date.now,
  },
  reviewedAt: {
    type: Date,
  },
  reviewedBy: {
    type: String,
  },
  comments: {
    type: String,
  },
}, {
  timestamps: true,
});

// Auto-increment application number
applicationSchema.pre('save', async function(next) {
  if (!this.isNew) {
    return next();
  }

  try {
    const count = await mongoose.model('Application').countDocuments();
    const year = new Date().getFullYear();
    this.applicationNumber = `APP-${year}-${String(count + 1).padStart(4, '0')}`;
    next();
  } catch (error) {
    next(error);
  }
});

const Application = mongoose.model('Application', applicationSchema);

export default Application;