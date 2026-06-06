import Campaign from '../models/Campaign.js';
import EmailHistory from '../models/EmailHistory.js';
import { sendEmail } from '../config/email.js';

export const createCampaign = async (req, res) => {
  try {
    const { name, subject, body, recipients } = req.body;

    const campaign = await Campaign.create({
      userId: req.user.id,
      name,
      subject,
      body,
      recipients: recipients.map(r => ({
        email: r.email,
        name: r.name || '',
        status: 'pending',
      })),
      totalRecipients: recipients.length,
    });

    res.status(201).json({ success: true, campaign });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, campaigns });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, campaign });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCampaign = async (req, res) => {
  try {
    let campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, campaign });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Campaign.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Campaign deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const sendCampaignEmails = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    if (campaign.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    let sentCount = 0;
    let failedCount = 0;

    for (const recipient of campaign.recipients) {
      if (recipient.status === 'pending') {
        const result = await sendEmail(
          recipient.email,
          campaign.subject,
          campaign.body
        );

        if (result.success) {
          recipient.status = 'sent';
          recipient.sentAt = new Date();
          sentCount++;

          await EmailHistory.create({
            userId: req.user.id,
            campaignId: campaign._id,
            recipientEmail: recipient.email,
            recipientName: recipient.name,
            subject: campaign.subject,
            status: 'sent',
          });
        } else {
          recipient.status = 'failed';
          recipient.error = result.error;
          failedCount++;

          await EmailHistory.create({
            userId: req.user.id,
            campaignId: campaign._id,
            recipientEmail: recipient.email,
            recipientName: recipient.name,
            subject: campaign.subject,
            status: 'failed',
            error: result.error,
          });
        }
      }
    }

    campaign.sentCount = sentCount;
    campaign.failedCount = failedCount;
    campaign.status = 'sent';
    await campaign.save();

    res.status(200).json({
      success: true,
      message: 'Campaign emails sent',
      sentCount,
      failedCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
