import express from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

app.post('/api/contact', async (req, res) => {
  const { name, company, contactInfo, type, details } = req.body || {};

  if (!name?.trim() || !details?.trim()) {
    return res.status(400).json({ error: 'Name and business requirements are required.' });
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) {
    return res.status(503).json({ error: 'SMTP_NOT_CONFIGURED' });
  }

  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: { user: smtpUser, pass: smtpPass }
    });

    const toEmail = process.env.CONTACT_TO_EMAIL || smtpUser;
    const fromName = process.env.SMTP_FROM_NAME || 'Nirvex Showcase';

    await transporter.sendMail({
      from: `"${fromName}" <${smtpUser}>`,
      to: toEmail,
      subject: `New Custom Demo Request — ${name.trim()}${company ? ` (${company.trim()})` : ''}`,
      text: [
        `Name: ${name.trim()}`,
        `Company: ${company?.trim() || 'N/A'}`,
        `Reply Contact: ${contactInfo?.trim() || 'N/A'}`,
        `Application Type / Reference: ${type?.trim() || 'N/A'}`,
        '',
        'Business Requirements:',
        details.trim()
      ].join('\n')
    });

    return res.json({ ok: true });
  } catch (err) {
    console.error('SMTP send failed:', err.message);
    return res.status(500).json({ error: 'Failed to send email via SMTP.' });
  }
});

app.use((_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Nirvex showcase server running on port ${PORT}`);
});
