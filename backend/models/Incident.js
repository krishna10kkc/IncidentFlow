import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema(
  {
    incidentId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide an incident title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a detailed incident description'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please select an incident category'],
      enum: {
        values: [
          'Technical',
          'Electrical',
          'Security',
          'Maintenance',
          'Network',
          'Safety',
          'Other',
        ],
        message: '{VALUE} is not a valid category',
      },
    },
    priority: {
      type: String,
      required: [true, 'Please specify priority level'],
      enum: {
        values: ['Low', 'Medium', 'High', 'Critical'],
        message: '{VALUE} is not a valid priority',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['Open', 'Assigned', 'In Progress', 'On Hold', 'Resolved', 'Closed'],
        message: '{VALUE} is not a valid status',
      },
      default: 'Open',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Incident must have a reporter'],
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    location: {
      type: String,
      required: [true, 'Please specify incident location or venue'],
      trim: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    resolutionNotes: {
      type: String,
      default: '',
      trim: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    closedAt: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for optimal filtering and sorting
incidentSchema.index({ status: 1, priority: 1 });
incidentSchema.index({ category: 1, createdAt: -1 });
incidentSchema.index({ createdAt: -1 });

export const Incident = mongoose.model('Incident', incidentSchema);
export default Incident;
