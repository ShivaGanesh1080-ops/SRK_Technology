import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'srktechnology3527@gmail.com',
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export interface PaymentReceiptEmailData {
  receiptNumber: string;
  amountPaid: string;
  paymentMethod: string;
  razorpayPaymentId?: string | null;
  razorpayOrderId?: string | null;
  paidAt: string;
  receiptUrl: string;
  dashboardUrl: string;
}

export async function sendApprovalEmail(
  toEmail: string,
  studentName: string,
  workshopTitle: string,
  demoCertificateUrl: string,
  receipt?: PaymentReceiptEmailData
) {
  const receiptSection = receipt
    ? `
      <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin: 24px 0;">
        <div style="display: flex; align-items: center; margin-bottom: 12px;">
          <span style="background-color: #16a34a; color: #ffffff; font-size: 11px; font-weight: bold; padding: 3px 10px; border-radius: 9999px; letter-spacing: 0.05em;">VERIFIED PAYMENT RECEIPT</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #1e293b;">
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Receipt No:</td>
            <td style="padding: 6px 0; text-align: right; font-family: monospace; font-weight: bold;">${receipt.receiptNumber}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Program:</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 600;">${workshopTitle}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Amount Paid:</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #15803d;">${receipt.amountPaid}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Payment Method:</td>
            <td style="padding: 6px 0; text-align: right;">${receipt.paymentMethod}</td>
          </tr>
          ${
            receipt.razorpayPaymentId
              ? `<tr>
                  <td style="padding: 6px 0; color: #64748b;">Payment ID:</td>
                  <td style="padding: 6px 0; text-align: right; font-family: monospace;">${receipt.razorpayPaymentId}</td>
                </tr>`
              : ''
          }
          ${
            receipt.razorpayOrderId
              ? `<tr>
                  <td style="padding: 6px 0; color: #64748b;">Order ID:</td>
                  <td style="padding: 6px 0; text-align: right; font-family: monospace;">${receipt.razorpayOrderId}</td>
                </tr>`
              : ''
          }
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Date Verified:</td>
            <td style="padding: 6px 0; text-align: right;">${receipt.paidAt}</td>
          </tr>
        </table>
        <div style="margin-top: 18px; text-align: center;">
          <a href="${receipt.receiptUrl}" style="background-color: #16a34a; color: #ffffff; padding: 11px 22px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; margin-right: 8px;">View / Print Official Receipt</a>
          <a href="${receipt.dashboardUrl}" style="background-color: #0f172a; color: #ffffff; padding: 11px 22px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Open Dashboard</a>
        </div>
      </div>
    `
    : '';

  const mailOptions = {
    from: '"SRK TECHNOLOGY" <srktechnology3527@gmail.com>',
    to: toEmail,
    subject: receipt
      ? `Payment Receipt & Seat Confirmed: ${workshopTitle}`
      : `Your Registration is Approved: ${workshopTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-w-xl; margin: 0 auto; color: #334155; line-height: 1.6;">
        <h2 style="color: #0f172a; margin-bottom: 8px;">Congratulations, ${studentName}!</h2>
        <p>Your registration for <strong>${workshopTitle}</strong> has been verified and confirmed.</p>

        ${receiptSection}

        <div style="background-color: #f8fafc; padding: 20px; border-left: 4px solid #2563eb; margin: 20px 0; border-radius: 4px;">
          <h3 style="margin-top: 0; color: #1e40af;">Certificate Upon Completion</h3>
          <p style="margin-bottom: 16px;">Upon completing this workshop, you will receive an official QR-verifiable Certificate of Completion.</p>
          <a href="${demoCertificateUrl}" style="background-color: #0f172a; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; font-size: 13px;">Preview Sample Certificate</a>
        </div>

        <p style="font-size: 13px; color: #64748b;">Need help? Reply to this email or contact srktechnology3527@gmail.com.</p>
        <p>Best regards,<br/><strong>The SRK TECHNOLOGY Team</strong></p>
      </div>
    `,
  };

  try {
    if (!process.env.GMAIL_APP_PASSWORD) {
      console.warn('WARNING: GMAIL_APP_PASSWORD is not set in .env. Email was not sent.');
      return false;
    }
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ' + info.response);
    return true;
  } catch (error) {
    console.error('Error sending email: ', error);
    return false;
  }
}

export async function sendCompletionEmail(
  toEmail: string,
  studentName: string,
  workshopTitle: string,
  certificateUrl: string
) {
  const mailOptions = {
    from: '"SRK TECHNOLOGY" <srktechnology3527@gmail.com>',
    to: toEmail,
    subject: `Your Certificate is Ready: ${workshopTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-w-xl; margin: 0 auto; color: #333;">
        <h2 style="color: #0f172a;">Congratulations, ${studentName}!</h2>
        <p>You have successfully completed the <strong>${workshopTitle}</strong> workshop.</p>
        
        <div style="background-color: #f0fdf4; padding: 20px; border-left: 4px solid #16a34a; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #166534;">Your Official Certificate</h3>
          <p style="margin-bottom: 20px;">Your verifiable Certificate of Completion is now ready to be viewed, downloaded, or shared on LinkedIn.</p>
          <a href="${certificateUrl}" style="background-color: #16a34a; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">View Certificate</a>
        </div>

        <p>You can also access it at any time from your Student Dashboard.</p>
        
        <p>Best regards,<br/><strong>The SRK TECHNOLOGY Team</strong></p>
      </div>
    `,
  };

  try {
    if (!process.env.GMAIL_APP_PASSWORD) return false;
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Error sending certificate email: ', error);
    return false;
  }
}
