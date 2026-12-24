import bcrypt from "bcryptjs"
import crypto from "crypto"
import genToken from "../config/token.js"
import { User } from "../models/index.js"
import { Op } from "sequelize"
import { sendVerificationEmail } from "../services/mail.service.js"

// In-memory store for pending 2-step registrations: email -> { name, email, passwordHash, otp, expiresAt, lastSentAt }
const pendingRegistrations = new Map()

// Clean up expired entries every 15 minutes
setInterval(() => {
  const now = Date.now()
  for (const [email, record] of pendingRegistrations.entries()) {
    if (record.expiresAt < now) {
      pendingRegistrations.delete(email)
    }
  }
}, 15 * 60 * 1000)

function deliveryFailed(res) {
  return res.status(503).json({
    success: false,
    emailSent: false,
    message: "We couldn't send the verification email. Please try again later.",
  })
}

// POST /api/auth/send-register-otp
export const sendRegisterOtp = async (req, res) => {
  try {
    const { name, email, password, username } = req.body
    const finalName = (username || name || "").trim()
    const normalizedEmail = (email || "").toLowerCase().trim()

    if (!finalName || !normalizedEmail || !password) {
      return res.status(400).json({ message: "Username, email, and password are required" })
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please provide a valid email address" })
    }

    const existingUser = await User.findOne({
      where: { email: normalizedEmail }
    })
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" })
    }

    // Generate 6-digit numeric OTP
    const otp = String(crypto.randomInt(100000, 1000000))
    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    const mailResult = await sendVerificationEmail(normalizedEmail, otp)
    if (!mailResult.sent) return deliveryFailed(res)

    pendingRegistrations.set(normalizedEmail, {
      name: finalName,
      email: normalizedEmail,
      passwordHash,
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes expiry
      lastSentAt: Date.now(),
    })

    return res.status(200).json({
      success: true,
      message: `Verification code sent to ${normalizedEmail}!`,
      email: normalizedEmail,
      emailSent: mailResult.sent,
      expiresInSeconds: 600,
    })
  } catch (error) {
    console.error("sendRegisterOtp error:", error)
    return res.status(500).json({ message: `Failed to send verification code: ${error.message}` })
  }
}

// POST /api/auth/resend-register-otp
export const resendRegisterOtp = async (req, res) => {
  try {
    const { email } = req.body
    const normalizedEmail = (email || "").toLowerCase().trim()

    const pending = pendingRegistrations.get(normalizedEmail)
    if (!pending) {
      return res.status(400).json({ message: "No pending registration found. Please fill in details again." })
    }

    // Rate limit resend to 15 seconds
    if (Date.now() - pending.lastSentAt < 15000) {
      const waitSec = Math.ceil((15000 - (Date.now() - pending.lastSentAt)) / 1000)
      return res.status(429).json({ message: `Please wait ${waitSec}s before requesting a new code.` })
    }

    const newOtp = String(crypto.randomInt(100000, 1000000))
    pending.lastSentAt = Date.now()
    const mailResult = await sendVerificationEmail(normalizedEmail, newOtp)
    if (!mailResult.sent) return deliveryFailed(res)

    pending.otp = newOtp
    pending.expiresAt = Date.now() + 10 * 60 * 1000

    return res.status(200).json({
      success: true,
      message: `A new 6-digit verification code has been sent to ${normalizedEmail}.`,
      email: normalizedEmail,
      emailSent: mailResult.sent,
    })
  } catch (error) {
    console.error("resendRegisterOtp error:", error)
    return res.status(500).json({ message: `Failed to resend code: ${error.message}` })
  }
}

// POST /api/auth/verify-register-otp (Step 2 of 2-Step Registration)
export const verifyRegisterOtp = async (req, res) => {
  try {
    const { email, otp } = req.body
    const normalizedEmail = (email || "").toLowerCase().trim()
    const cleanOtp = String(otp || "").trim()

    if (!normalizedEmail || !cleanOtp) {
      return res.status(400).json({ message: "Email and 6-digit verification code are required" })
    }

    const pending = pendingRegistrations.get(normalizedEmail)
    if (!pending) {
      return res.status(400).json({ message: "Registration session expired or invalid. Please start again." })
    }

    if (Date.now() > pending.expiresAt) {
      pendingRegistrations.delete(normalizedEmail)
      return res.status(400).json({ message: "Verification code has expired. Please request a new one." })
    }

    if (pending.otp !== cleanOtp) {
      return res.status(400).json({ message: "Invalid 6-digit verification code. Please check and try again." })
    }

    // Double check email isn't registered already in meantime
    const existingUser = await User.findOne({ where: { email: normalizedEmail } })
    if (existingUser) {
      pendingRegistrations.delete(normalizedEmail)
      return res.status(400).json({ message: "An account with this email already exists." })
    }

    // Create the verified user
    const user = await User.create({
      name: pending.name,
      email: pending.email,
      password: pending.passwordHash,
      target_role: "Software Development Engineer",
      preparation_goal: "Crack FAANG / Top Tech Interviews",
      credits: 1000,
      streak: 1,
      last_active_date: new Date().toISOString().split("T")[0],
    })

    // Remove from pending store
    pendingRegistrations.delete(normalizedEmail)

    const token = await genToken(user.id)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    })

    const userSafe = user.toJSON()
    delete userSafe.password
    delete userSafe.reset_token
    delete userSafe.reset_token_expiry

    return res.status(201).json({
      message: "2-Step Verification complete! Account created successfully.",
      user: userSafe,
    })
  } catch (error) {
    console.error("verifyRegisterOtp error:", error)
    return res.status(500).json({ message: `Verification failed: ${error.message}` })
  }
}

// POST /api/auth/register (Direct registration fallback)
export const register = async (req, res) => {
  try {
    const { name, email, password, username, target_role, preparation_goal } = req.body
    const finalName = (username || name || "").trim()

    if (!finalName || !email || !password) {
      return res.status(400).json({ message: "Username, email, and password are required" })
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" })
    }

    const existingUser = await User.findOne({
      where: { email: email.toLowerCase().trim() }
    })
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = await User.create({
      name: finalName,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      target_role: target_role || "Software Development Engineer",
      preparation_goal: preparation_goal || "Crack FAANG / Top Tech Interviews",
      credits: 1000,
      streak: 1,
      last_active_date: new Date().toISOString().split("T")[0],
    })

    const token = await genToken(user.id)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    })

    const userSafe = user.toJSON()
    delete userSafe.password
    delete userSafe.reset_token
    delete userSafe.reset_token_expiry

    return res.status(201).json({
      message: "Registration successful",
      user: userSafe,
    })
  } catch (error) {
    console.error("Register error:", error)
    return res.status(500).json({ message: `Registration failed: ${error.message}` })
  }
}

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password, username } = req.body
    const identifier = (email || username || "").toLowerCase().trim()

    if (!identifier || !password) {
      return res.status(400).json({ message: "Username/email and password are required" })
    }

    const user = await User.findOne({
      where: {
        [Op.or]: [
          { email: identifier },
          { name: identifier }
        ]
      }
    })
    if (!user) {
      return res.status(401).json({ message: "Invalid username/email or password" })
    }

    if (!user.password) {
      // User registered via Google and doesn't have a password yet.
      // Automatically set this password for their account and log them in!
      const hashedPassword = await bcrypt.hash(password, 10)
      user.password = hashedPassword
      await user.save()
    } else {
      const isMatch = await bcrypt.compare(password, user.password)
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid username/email or password" })
      }
    }

    // Update streak and activity
    const today = new Date().toISOString().split("T")[0]
    if (user.last_active_date) {
      const last = new Date(user.last_active_date)
      const diffDays = Math.round((new Date(today) - last) / (1000 * 60 * 60 * 24))
      if (diffDays === 1) {
        user.streak = (user.streak || 0) + 1
      } else if (diffDays > 1) {
        user.streak = 1
      }
    } else {
      user.streak = 1
    }
    user.last_active_date = today
    await user.save()

    const token = await genToken(user.id)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    })

    const userSafe = user.toJSON()
    delete userSafe.password
    delete userSafe.reset_token
    delete userSafe.reset_token_expiry

    return res.status(200).json({
      message: "Login successful",
      user: userSafe,
    })
  } catch (error) {
    console.error("Login error:", error)
    return res.status(500).json({ message: `Login failed: ${error.message}` })
  }
}

// POST /api/auth/google
export const googleAuth = async (req, res) => {
  try {
    const { name, email } = req.body
    if (!email) return res.status(400).json({ message: "Email is required" })

    let user = await User.findOne({ where: { email: email.toLowerCase().trim() } })
    if (!user) {
      user = await User.create({
        name: name || email.split("@")[0],
        email: email.toLowerCase().trim(),
        credits: 1000,
        streak: 1,
        last_active_date: new Date().toISOString().split("T")[0],
      })
    } else {
      user.last_active_date = new Date().toISOString().split("T")[0]
      await user.save()
    }

    const token = await genToken(user.id)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    })

    const userSafe = user.toJSON()
    delete userSafe.password

    return res.status(200).json(userSafe)
  } catch (error) {
    return res.status(500).json({ message: `Google auth error: ${error.message}` })
  }
}

// GET /api/auth/logout
export const logOut = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    })
    return res.status(200).json({ message: "Logged out successfully" })
  } catch (error) {
    return res.status(500).json({ message: `Logout error: ${error.message}` })
  }
}

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ message: "Email is required" })

    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } })
    if (!user) {
      // Don't leak if email exists or not
      return res.status(200).json({
        message: "If that email is registered, password reset instructions have been generated.",
      })
    }

    // Generate random 6-character token or hex token
    const resetToken = crypto.randomBytes(20).toString("hex")
    user.reset_token = resetToken
    user.reset_token_expiry = new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    await user.save()

    return res.status(200).json({
      message: "Password reset token generated successfully",
      resetToken, // Returned for convenient UI reset demo
    })
  } catch (error) {
    return res.status(500).json({ message: `Forgot password error: ${error.message}` })
  }
}

// POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
  try {
    const { email, resetToken, newPassword } = req.body

    if (!email || !resetToken || !newPassword) {
      return res.status(400).json({ message: "Email, reset token, and new password are required" })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" })
    }

    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } })
    if (!user || user.reset_token !== resetToken) {
      return res.status(400).json({ message: "Invalid or expired reset token" })
    }

    if (user.reset_token_expiry && new Date() > new Date(user.reset_token_expiry)) {
      return res.status(400).json({ message: "Reset token has expired. Please request a new one." })
    }

    const salt = await bcrypt.genSalt(10)
    user.password = await bcrypt.hash(newPassword, salt)
    user.reset_token = null
    user.reset_token_expiry = null
    await user.save()

    return res.status(200).json({ message: "Password has been successfully reset! You can now log in." })
  } catch (error) {
    return res.status(500).json({ message: `Reset password error: ${error.message}` })
  }
}
