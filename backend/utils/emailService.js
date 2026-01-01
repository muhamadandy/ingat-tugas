const nodemailer = require('nodemailer');

// Mailtrap SMTP configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'sandbox.smtp.mailtrap.io',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || '4e0e76ccc49aa5',
    pass: process.env.SMTP_PASS || '****0ba5'
  },
  tls: {
    // Do not fail on invalid certs
    rejectUnauthorized: false
  }
});

// Get from email address from environment variable or use default
const FROM_EMAIL = process.env.FROM_EMAIL || 'IngatTugas <noreply@ingattugas.com>';

/**
 * Send verification email to user
 * @param {string} email - User's email address
 * @param {string} token - Verification token
 * @param {string} nama - User's name
 */
const sendVerificationEmail = async (email, token, nama) => {
  try {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email/${token}`;

    const mailOptions = {
      from: FROM_EMAIL,
      to: email,
      subject: 'Verify Your IngatTugas Account',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Your Email</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <tr>
                    <td style="padding: 40px 30px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600;">IngatTugas</h1>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 40px 30px;">
                      <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px; font-weight: 600;">Hello ${nama}!</h2>
                      <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                        Thank you for signing up for IngatTugas! Please verify your email address to complete your registration and start managing your tasks.
                      </p>
                      <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                        Click the button below to verify your email address:
                      </p>
                      <table role="presentation" style="width: 100%; border-collapse: collapse;">
                        <tr>
                          <td align="center" style="padding: 0;">
                            <a href="${verificationUrl}" style="display: inline-block; padding: 14px 32px; background-color: #667eea; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">Verify Email Address</a>
                          </td>
                        </tr>
                      </table>
                      <p style="margin: 30px 0 0 0; color: #999999; font-size: 14px; line-height: 1.6;">
                        If the button doesn't work, copy and paste this link into your browser:
                      </p>
                      <p style="margin: 10px 0 0 0; color: #667eea; font-size: 14px; word-break: break-all;">
                        <a href="${verificationUrl}" style="color: #667eea; text-decoration: none;">${verificationUrl}</a>
                      </p>
                      <p style="margin: 30px 0 0 0; color: #999999; font-size: 14px; line-height: 1.6;">
                        This verification link will expire in 24 hours.
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 20px 30px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                      <p style="margin: 0; color: #999999; font-size: 12px;">
                        If you didn't create an account with IngatTugas, please ignore this email.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Verification email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending verification email:', error);
    // Don't throw - allow registration to succeed even if email fails
    console.warn('Email sending failed, but registration will continue');
    return null;
  }
};

/**
 * Send welcome email after successful verification
 * @param {string} email - User's email address
 * @param {string} nama - User's name
 */
const sendWelcomeEmail = async (email, nama) => {
  try {
    const mailOptions = {
      from: FROM_EMAIL,
      to: email,
      subject: 'Welcome to IngatTugas! 🎉',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to IngatTugas</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <tr>
                    <td style="padding: 40px 30px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600;">🎉 Welcome to IngatTugas!</h1>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 40px 30px;">
                      <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px; font-weight: 600;">Hello ${nama}!</h2>
                      <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                        Your email has been successfully verified! You're all set to start managing your tasks with IngatTugas.
                      </p>
                      <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                        Here's what you can do now:
                      </p>
                      <ul style="margin: 0 0 30px 0; padding-left: 20px; color: #666666; font-size: 16px; line-height: 1.8;">
                        <li>Create and manage your tasks</li>
                        <li>Set deadlines and priorities</li>
                        <li>Track your assignments by subject</li>
                        <li>Get organized and stay on top of your studies</li>
                      </ul>
                      <table role="presentation" style="width: 100%; border-collapse: collapse;">
                        <tr>
                          <td align="center" style="padding: 0;">
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login" style="display: inline-block; padding: 14px 32px; background-color: #667eea; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">Get Started</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 20px 30px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                      <p style="margin: 0; color: #999999; font-size: 12px;">
                        Happy task managing! 📚
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Welcome email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending welcome email:', error);
    // Don't throw - allow verification to succeed even if email fails
    console.warn('Welcome email sending failed, but verification will continue');
    return null;
  }
};

/**
 * Send deadline reminder email to user
 * @param {string} email - User's email address
 * @param {string} nama - User's name
 * @param {Object} task - Task object with judul, mataKuliah, deadline, priority, deskripsi
 * @param {number} daysLeft - Days until deadline (0, 1, 3, etc.)
 */
const sendDeadlineReminder = async (email, nama, task, daysLeft) => {
  try {
    // Format deadline in Indonesian format
    const deadlineDate = new Date(task.deadline);
    const formattedDeadline = deadlineDate.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Determine subject and urgency color based on days left
    let subject = '';
    let urgencyColor = '';
    let urgencyBanner = '';

    if (daysLeft === 0) {
      subject = `🔥 HARI INI: Deadline Tugas ${task.judul}!`;
      urgencyColor = '#dc2626'; // Red
      urgencyBanner = 'background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);';
    } else if (daysLeft === 1) {
      subject = '🚨 Urgent: Tugas deadline besok!';
      urgencyColor = '#ea580c'; // Orange
      urgencyBanner = 'background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%);';
    } else {
      subject = `⏰ Reminder: Tugas akan deadline dalam ${daysLeft} hari`;
      urgencyColor = '#2563eb'; // Blue
      urgencyBanner = 'background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);';
    }

    // Priority badge color
    const priorityColors = {
      high: { bg: '#fee2e2', text: '#991b1b', label: 'Tinggi' },
      medium: { bg: '#fef3c7', text: '#92400e', label: 'Sedang' },
      low: { bg: '#dbeafe', text: '#1e40af', label: 'Rendah' }
    };
    const priorityStyle = priorityColors[task.priority] || priorityColors.medium;

    const dashboardUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard`;

    const mailOptions = {
      from: FROM_EMAIL,
      to: email,
      subject: subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Deadline Reminder</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <!-- Urgency Banner -->
                  <tr>
                    <td style="padding: 30px; text-align: center; ${urgencyBanner} border-radius: 8px 8px 0 0;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">${subject}</h1>
                    </td>
                  </tr>
                  <!-- Content -->
                  <tr>
                    <td style="padding: 40px 30px;">
                      <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 22px; font-weight: 600;">Halo ${nama}!</h2>
                      <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                        Anda memiliki tugas yang akan segera deadline. Berikut detail tugasnya:
                      </p>
                      
                      <!-- Task Details Card -->
                      <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                        <tr>
                          <td style="padding: 20px;">
                            <h3 style="margin: 0 0 15px 0; color: #333333; font-size: 20px; font-weight: 600;">${task.judul}</h3>
                            
                            <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
                              <tr>
                                <td style="padding: 8px 0; color: #666666; font-size: 14px; width: 120px;"><strong>Mata Kuliah:</strong></td>
                                <td style="padding: 8px 0; color: #333333; font-size: 14px;">${task.mataKuliah}</td>
                              </tr>
                              <tr>
                                <td style="padding: 8px 0; color: #666666; font-size: 14px;"><strong>Deadline:</strong></td>
                                <td style="padding: 8px 0; color: ${urgencyColor}; font-size: 14px; font-weight: 600;">${formattedDeadline}</td>
                              </tr>
                              <tr>
                                <td style="padding: 8px 0; color: #666666; font-size: 14px;"><strong>Prioritas:</strong></td>
                                <td style="padding: 8px 0;">
                                  <span style="display: inline-block; padding: 4px 12px; background-color: ${priorityStyle.bg}; color: ${priorityStyle.text}; border-radius: 12px; font-size: 12px; font-weight: 600;">
                                    ${priorityStyle.label}
                                  </span>
                                </td>
                              </tr>
                            </table>
                            
                            ${task.deskripsi ? `
                              <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e5e7eb;">
                                <p style="margin: 0 0 8px 0; color: #666666; font-size: 14px; font-weight: 600;">Deskripsi:</p>
                                <p style="margin: 0; color: #333333; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${task.deskripsi}</p>
                              </div>
                            ` : ''}
                          </td>
                        </tr>
                      </table>
                      
                      <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                        ${daysLeft === 0 
                          ? '⏰ <strong>Deadline hari ini!</strong> Jangan lupa untuk menyelesaikan tugas ini segera.'
                          : daysLeft === 1
                          ? '⏰ <strong>Deadline besok!</strong> Pastikan Anda sudah mempersiapkan semuanya.'
                          : `⏰ <strong>Deadline dalam ${daysLeft} hari.</strong> Mulai persiapkan tugas ini sekarang.`
                        }
                      </p>
                      
                      <table role="presentation" style="width: 100%; border-collapse: collapse;">
                        <tr>
                          <td align="center" style="padding: 0;">
                            <a href="${dashboardUrl}" style="display: inline-block; padding: 14px 32px; background-color: ${urgencyColor}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                              Lihat Tugas di Dashboard
                            </a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 20px 30px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                      <p style="margin: 0; color: #999999; font-size: 12px;">
                        Email ini dikirim otomatis oleh sistem IngatTugas. Anda dapat mengatur preferensi notifikasi di halaman Pengaturan.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Deadline reminder email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending deadline reminder email:', error);
    // Don't throw - allow notification job to continue
    console.warn('Deadline reminder email sending failed, but notification job will continue');
    return null;
  }
};

module.exports = {
  sendVerificationEmail,
  sendWelcomeEmail,
  sendDeadlineReminder
};