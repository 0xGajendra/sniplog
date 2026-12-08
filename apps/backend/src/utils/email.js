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

async function sendAssignmentEmail(to, assignerName, errorMessage, projectName, errorId) {
  if (!process.env.SMTP_HOST || !to) {
    console.warn('[sniplog] SMTP not configured or no recipient for assignment email');
    return;
  }

  const errorUrl = `${process.env.FRONTEND_URL}/dashboard`;

  const html = `
    <h2>🎯 Error Assigned to You</h2>
    <p><strong>${assignerName}</strong> has assigned you an error in <strong>${projectName}</strong>.</p>
    <div style="background: #f4f4f4; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <p style="margin: 0; font-family: monospace; color: #333;">${errorMessage}</p>
    </div>
    <br>
    <p><a href="${errorUrl}" style="background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">View Error Details</a></p>
  `;

  await sendEmailNotification(to, `[SnipLog] Error assigned to you in ${projectName}`, html);
}

module.exports = { sendEmailNotification, sendAssignmentEmail };

