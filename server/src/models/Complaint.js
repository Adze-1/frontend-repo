import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  complaintNumber: {
    type: String,
    unique: true,
  },
  subject: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  parcelNumber: {
    type: String,
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed'],
    default: 'open',
  },
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  submittedByName: {
    type: String,
    required: true,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
  response: {
    type: String,
  },
  respondedAt: {
    type: Date,
  },
  respondedBy: {
    type: String,
  },
}, {
  timestamps: true,
});

// Auto-increment complaint number
complaintSchema.pre('save', async function(next) {
  if (!this.isNew) {
    return next();
  }

  try {
    const count = await mongoose.model('Complaint').countDocuments();
    const year = new Date().getFullYear();
    this.complaintNumber = `COMP-${year}-${String(count + 1).padStart(4, '0')}`;
    next();
  } catch (error) {
    next(error);
  }
});

const Complaint = mongoose.model('Complaint', complaintSchema);

export default Complaint;