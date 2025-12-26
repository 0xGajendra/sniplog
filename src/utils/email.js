const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendEmailNotification(to, subject, html) {
  if (!process.env.SMTP_HOST || !to || to.length === 0) {
    console.warn('[sniplog] SMTP not configured or no recipients provided');
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: `"SnipLog Alerts" <${process.env.SMTP_USER}>`,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject,
      html,
    });
    console.log('[sniplog] Email sent: %s', info.messageId);
  } catch (err) {
    console.error('[sniplog] Failed to send email:', err.message);
  }
}

module.exports = { sendEmailNotification };
