import EmailHistory from '../models/EmailHistory.js';
import XLSX from 'xlsx';
import { sendEmail } from '../config/email.js';
export const getEmailHistory = async (req, res) => {
  try {
    const history = await EmailHistory.find({
      userId: req.user.id,
    })
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getEmailStats = async (req, res) => {
  try {
    const totalEmails = await EmailHistory.countDocuments({ userId: req.user.id });

    const sentEmails = await EmailHistory.countDocuments({
      userId: req.user.id,
      status: 'sent',
    });

    const failedEmails = await EmailHistory.countDocuments({
      userId: req.user.id,
      status: 'failed',
    });

    const openedEmails = await EmailHistory.countDocuments({
      userId: req.user.id,
      openedAt: { $exists: true },
    });

    res.status(200).json({
      success: true,
      stats: {
        totalEmails,
        sentEmails,
        failedEmails,
        openedEmails,
        successRate:
          totalEmails > 0
            ? ((sentEmails / totalEmails) * 100).toFixed(2)
            : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCampaignStats = async (req, res) => {
  try {
    const { campaignId } = req.params;

    const stats = await EmailHistory.aggregate([
      {
        $match: {
          userId: req.user.id,
          campaignId: campaignId,
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Excel file upload and send emails
export const sendExcelEmails = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an Excel file',
      });
    }

    const workbook = XLSX.readFile(req.file.path);

    const sheetName = workbook.SheetNames[0];

    // Read all rows (works even without header)
    const data = XLSX.utils.sheet_to_json(
      workbook.Sheets[sheetName],
      {
        header: 1,
      }
    );

    // Convert rows into email array
    const emails = data
      .flat()
      .filter((email) => email);

    console.log('Emails from Excel:', emails);

    const { subject, message } = req.body;

    let successCount = 0;
    let failedCount = 0;

    for (const email of emails) {

      const result = await sendEmail(
        email,
        subject,
        `<p>${message}</p>`
      );

      console.log('Email:', email);
      console.log('Result:', result);

      if (result.success) {

        successCount++;

        await EmailHistory.create({
          userId: req.user.id,
          recipientEmail: email,
          subject,
          status: 'sent',
        });

      } else {

        failedCount++;

        await EmailHistory.create({
          userId: req.user.id,
          recipientEmail: email,
          subject,
          status: 'failed',
        });
      }
    }

    res.status(200).json({
      success: true,
      message: `Successfully sent ${successCount} emails`,
      successCount,
      failedCount,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};