import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Incident',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'CREATED',
        'ASSIGNED',
        'REASSIGNED',
        'STATUS_CHANGED',
        'PRIORITY_CHANGED',
        'COMMENT_ADDED',
        'RESOLVED',
        'CLOSED',
        'UPDATED',
      ],
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    previousValue: {
      type: String,
      default: null,
    },
    newValue: {
      type: String,
      default: null,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

activityLogSchema.index({ incident: 1, timestamp: -1 });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
