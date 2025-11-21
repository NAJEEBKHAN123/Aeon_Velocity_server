const nodemailer = require('nodemailer');

// Create email transporter with custom SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'mail74.lwspanel.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // Use TLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const emailService = {
  /**
   * Send notification to admin
   */
  sendAdminNotification: async (contact) => {
    try {
      const transporter = createTransporter();

      const subjectLabels = {
        partnership: 'Partnership Inquiry',
        sponsorship: 'Sponsorship Opportunity',
        technical: 'Technical Support',
        media: 'Media Relations',
        career: 'Career Opportunity',
        other: 'General Inquiry'
      };

      const mailOptions = {
        from: `"Aeon Velocity" <${process.env.EMAIL_USER}>`, // CHANGED THIS LINE
        to: process.env.EMAIL_TO, // This should be contact@aeon-velocity.com
        subject: `📧 New Contact: ${subjectLabels[contact.subject]} - ${contact.name}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #3b82f6; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
              .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
              .field { margin-bottom: 15px; padding: 15px; background: white; border-radius: 6px; }
              .label { font-weight: bold; color: #64748b; font-size: 14px; }
              .value { color: #1e293b; margin-top: 5px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🚀 New Contact Form Submission</h1>
                <p>Aeon Velocity - Contact Notification</p>
              </div>
              <div class="content">
                <div class="field">
                  <div class="label">Name</div>
                  <div class="value">${contact.name}</div>
                </div>
                <div class="field">
                  <div class="label">Email</div>
                  <div class="value"><a href="mailto:${contact.email}">${contact.email}</a></div>
                </div>
                <div class="field">
                  <div class="label">Company</div>
                  <div class="value">${contact.company || 'Not provided'}</div>
                </div>
                <div class="field">
                  <div class="label">Subject</div>
                  <div class="value">${subjectLabels[contact.subject]}</div>
                </div>
                <div class="field">
                  <div class="label">Message</div>
                  <div class="value" style="white-space: pre-wrap;">${contact.message}</div>
                </div>
                <div class="field">
                  <div class="label">Submission Time</div>
                  <div class="value">${new Date(contact.createdAt).toLocaleString()}</div>
                </div>
              </div>
            </div>
          </body>
          </html>
        `,
        text: `
          New Contact Form Submission - Aeon Velocity

          Name: ${contact.name}
          Email: ${contact.email}
          Company: ${contact.company || 'Not provided'}
          Subject: ${subjectLabels[contact.subject]}

          Message:
          ${contact.message}

          Submitted: ${new Date(contact.createdAt).toLocaleString()}
        `
      };

      await transporter.sendMail(mailOptions);
      console.log(`✅ Admin notification sent for contact: ${contact._id}`);
    } catch (error) {
      console.error('❌ Failed to send admin notification:', error);
      throw new Error('Failed to send admin notification');
    }
  },

  /**
   * Send auto-reply to user
   */
  sendAutoReply: async (contact) => {
    try {
      const transporter = createTransporter();

      const subjectLabels = {
        partnership: 'Partnership Inquiry',
        sponsorship: 'Sponsorship Opportunity',
        technical: 'Technical Support',
        media: 'Media Relations',
        career: 'Career Opportunity',
        other: 'General Inquiry'
      };

      const autoReplyOptions = {
        from: `"Aeon Velocity" <${process.env.EMAIL_USER}>`, // CHANGED THIS LINE
        to: contact.email,
        subject: 'Thank you for contacting Aeon Velocity',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #3b82f6; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
              .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
              .summary { background: white; padding: 20px; border-radius: 6px; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Thank You for Contacting Aeon Velocity</h1>
                <p>We're excited to connect with you!</p>
              </div>
              <div class="content">
                <p>Dear <strong>${contact.name}</strong>,</p>
                
                <p>Thank you for reaching out to Aeon Velocity! We have successfully received your message and our team will review it carefully.</p>
                
                <div class="summary">
                  <h3 style="color: #3b82f6; margin-top: 0;">Here's a summary of your inquiry:</h3>
                  <p><strong>Subject:</strong> ${subjectLabels[contact.subject]}</p>
                  <p><strong>Company:</strong> ${contact.company || 'Not provided'}</p>
                  <p><strong>Submitted:</strong> ${new Date(contact.createdAt).toLocaleString()}</p>
                </div>

                <p><strong>What happens next?</strong></p>
                <ul>
                  <li>We'll respond to your inquiry within <strong>24 hours</strong></li>
                  <li>Our relevant team member will contact you directly</li>
                  <li>We'll provide detailed information based on your needs</li>
                </ul>

                <p>If you have any urgent questions, feel free to contact us directly at <a href="mailto:contact@aeon-velocity.com">contact@aeon-velocity.com</a> or call us at +33 783 182 860.</p>
                
                <p>Best regards,<br><strong>The Aeon Velocity Team</strong></p>
              </div>
            </div>
          </body>
          </html>
        `,
        text: `
          Thank You for Contacting Aeon Velocity

          Dear ${contact.name},

          Thank you for reaching out to Aeon Velocity! We have successfully received your message and our team will review it carefully.

          Summary of Your Inquiry:
          - Subject: ${subjectLabels[contact.subject]}
          - Company: ${contact.company || 'Not provided'}
          - Submitted: ${new Date(contact.createdAt).toLocaleString()}

          What happens next?
          • We'll respond to your inquiry within 24 hours
          • Our relevant team member will contact you directly
          • We'll provide detailed information based on your needs

          If you have any urgent questions, please contact us directly:
          Email: contact@aeon-velocity.com
          Phone: +33 783 182 860

          Best regards,
          The Aeon Velocity Team
        `
      };

      await transporter.sendMail(autoReplyOptions);
      console.log(`✅ Auto-reply sent to: ${contact.email}`);
    } catch (error) {
      console.error('❌ Failed to send auto-reply:', error);
      throw new Error('Failed to send auto-reply');
    }
  }
};

module.exports = emailService;