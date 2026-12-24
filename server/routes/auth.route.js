import express from "express"
import {
  register,
  sendRegisterOtp,
  resendRegisterOtp,
  verifyRegisterOtp,
  login,
  googleAuth,
  logOut,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js"

const authRouter = express.Router()

// 2-Step Registration endpoints
authRouter.post("/send-register-otp", sendRegisterOtp)
authRouter.post("/resend-register-otp", resendRegisterOtp)
authRouter.post("/verify-register-otp", verifyRegisterOtp)

// Standard Auth
authRouter.post("/register", register)
authRouter.post("/login", login)
authRouter.post("/google", googleAuth)
authRouter.get("/logout", logOut)
authRouter.post("/forgot-password", forgotPassword)
authRouter.post("/reset-password", resetPassword)

export default authRouter
