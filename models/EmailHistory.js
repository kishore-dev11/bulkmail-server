import mongoose from 'mongoose';

const emailHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
    },
    recipientEmail: {
      type: String,
      required: true,
    },
    recipientName: String,
    subject: String,
    status: {
      type: String,
      enum: ['sent', 'failed', 'bounced'],
      default: 'sent',
    },
    sentAt: {
      type: Date,
      default: Date.now,
    },
    error: String,
    deliveredAt: Date,
    openedAt: Date,
    clickedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('EmailHistory', emailHistorySchema);
