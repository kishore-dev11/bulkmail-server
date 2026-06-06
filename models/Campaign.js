import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide a campaign name'],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Please provide email subject'],
    },
    body: {
      type: String,
      required: [true, 'Please provide email body'],
    },
    recipients: [
      {
        email: String,
        name: String,
        status: {
          type: String,
          enum: ['pending', 'sent', 'failed'],
          default: 'pending',
        },
        sentAt: Date,
        error: String,
      },
    ],
    totalRecipients: {
      type: Number,
      default: 0,
    },
    sentCount: {
      type: Number,
      default: 0,
    },
    failedCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'sent', 'failed'],
      default: 'draft',
    },
    scheduledDate: Date,
    attachments: [
      {
        filename: String,
        url: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Campaign', campaignSchema);
