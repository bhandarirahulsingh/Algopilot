import nodemailer from "nodemailer"

// Create reusable transporter object using SMTP transport
const createTransporter = () => {
  const user = (process.env.EMAIL_USER || "").trim()
  const pass = (process.env.EMAIL_PASS || "").replace(/\s+/g, "")

  if (!user || !pass) {
    return null
  }

  // If host is explicitly set, use it; otherwise default to Gmail
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user, pass },
    })
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  })
}

/**
 * Send 6-digit registration OTP email to recipient
 * @param {string} toEmail - Recipient email
 * @param {string} otp - 6-digit code
 * @returns {Promise<{ sent: boolean, reason?: string }>}
 */
export const sendVerificationEmail = async (toEmail, otp) => {
  try {
    const transporter = createTransporter()

    if (!transporter) {
      console.warn(`\n⚠️ [EMAIL WARNING] EMAIL_USER / EMAIL_PASS not set in server/.env.`)
      return {
        sent: false,
        reason: "SMTP_NOT_CONFIGURED",
      }
    }

    const mailOptions = {
      from: `"AlgoPilot" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `AlgoPilot Verification Code: ${otp}`,
      text: `Your AlgoPilot Verification Code is: ${otp}\n\nUse this 6-digit code to complete your registration. This code expires in 10 minutes.\n\nIf you did not request this code, please ignore this email.`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #ffffff; color: #222222; padding: 32px 24px; border-radius: 8px; max-width: 500px; margin: 0 auto; border: 1px solid #e5e7eb;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #111827; font-size: 24px; font-weight: 800; margin: 0;">
              Algo<span style="color: #FFA116;">Pilot</span>
            </h1>
            <p style="color: #6b7280; font-size: 13px; margin: 4px 0 0 0;">
              Account Verification
            </p>
          </div>

          <div style="background: #f9fafb; padding: 24px; border-radius: 8px; border: 1px solid #e5e7eb; text-align: center;">
            <p style="font-size: 14px; color: #374151; margin: 0 0 16px 0;">
              Your 6-digit verification code is:
            </p>

            <div style="display: inline-block; background: #111827; border-radius: 8px; padding: 12px 28px; margin: 8px 0;">
              <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #FFA116;">
                ${otp}
              </span>
            </div>

            <p style="color: #6b7280; font-size: 12px; margin: 16px 0 0 0;">
              This code will expire in <b>10 minutes</b>.
            </p>
          </div>

          <div style="text-align: center; margin-top: 24px; color: #9ca3af; font-size: 11px;">
            <p style="margin: 0;">If you did not request this code, you can safely ignore this email.</p>
          </div>
        </div>
      `,
    }

    const info = await transporter.sendMail(mailOptions)
    console.log(`\n📧 [EMAIL SUCCESS] Verification email sent to ${toEmail}. MessageId: ${info.messageId}\n`)
    return { sent: true, messageId: info.messageId }
  } catch (error) {
    console.error(`\n❌ [EMAIL ERROR] Failed to send email to ${toEmail}:`, error.message)
    return { sent: false, error: error.message }
  }
}
