import nodemailer from 'nodemailer';

let transporter;

export const initEmailTransporter = () => {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  console.log('✅ Email transporter initialized');

  return transporter;
};

export const sendEmail = async (
  to,
  subject,
  html,
  attachments = []
) => {
  try {
    if (!transporter) {
      throw new Error(
        'Transporter not initialized. Call initEmailTransporter() first.'
      );
    }

    console.log('----------------------------');
    console.log('Sending Email To:', to);
    console.log('Subject:', subject);

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html,
      attachments,
    };

    console.log('Mail Options:', mailOptions);

    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ Email sent to ${to}`);
    console.log('Message ID:', info.messageId);
    console.log('----------------------------');

    return {
      success: true,
      messageId: info.messageId,
    };

  } catch (error) {

    console.error('----------------------------');
    console.error(`❌ Email sending error for ${to}`);
    console.error(error);
    console.error('----------------------------');

    return {
      success: false,
      error: error.message,
    };
  }
};

export const getTransporter = () => transporter;