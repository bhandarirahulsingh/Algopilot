import { Payment, User } from "../models/index.js"
import razorpay from "../services/razorpay.service.js"
import crypto from "crypto"

export const createOrder = async (req, res) => {
  try {
    const { planId, amount, credits } = req.body
    if (!amount || !credits) {
      return res.status(400).json({ message: "Invalid plan data" })
    }

    const options = {
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    }

    const order = await razorpay.orders.create(options)

    await Payment.create({
      user_id: req.userId,
      plan_id: planId,
      amount,
      credits,
      razorpay_order_id: order.id,
      status: "created",
    })

    return res.json(order)
  } catch (error) {
    return res.status(500).json({ message: `failed to create Razorpay order ${error}` })
  }
}

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

    const body = razorpay_order_id + "|" + razorpay_payment_id
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex")

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature" })
    }

    const payment = await Payment.findOne({ where: { razorpay_order_id } })
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" })
    }
    if (payment.status === "paid") {
      return res.json({ message: "Already processed" })
    }

    payment.status = "paid"
    payment.razorpay_payment_id = razorpay_payment_id
    await payment.save()

    const user = await User.findByPk(payment.user_id)
    user.credits += payment.credits
    await user.save()

    return res.json({
      success: true,
      message: "Payment verified and credits added",
      user,
    })
  } catch (error) {
    return res.status(500).json({ message: `failed to verify Razorpay payment ${error}` })
  }
}
