const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ message: 'Method not allowed' });
    return;
  }

  const { name, email, description } = req.body || {};
  if (!name || !email || !description) {
    res.status(400).json({ message: 'Missing required fields' });
    return;
  }

  const to = process.env.SUPPORT_TO_EMAIL || 'insanitybjones@gmail.com';
  const from = process.env.SUPPORT_FROM_EMAIL || 'support@sloanex.com';

  try {
    await sgMail.send({
      to,
      from,
      subject: 'Customer Support Request',
      text: `Name: ${name}\nEmail: ${email}\n\n${description}`,
    });
    res.status(200).json({ message: 'Sent' });
  } catch (error) {
    res.status(500).json({ message: 'Email failed', error: error.message });
  }
};
