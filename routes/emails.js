import express from 'express';
import multer from 'multer';
import {
    getEmailHistory,
    getEmailStats,
    getCampaignStats,
    sendExcelEmails
} from '../controllers/emailController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Store uploaded Excel files in uploads folder
const upload = multer({
    dest: 'uploads/'
});

// Protect all routes
router.use(protect);

// Email history
router.get('/history', getEmailHistory);

// Overall stats
router.get('/stats', getEmailStats);

// Campaign stats
router.get('/campaign/:campaignId/stats', getCampaignStats);

// Upload Excel file and send bulk emails
router.post(
    '/send-excel',
    upload.single('file'),
    sendExcelEmails
);

export default router;