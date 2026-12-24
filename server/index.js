import express from "express"
import dotenv from "dotenv"
dotenv.config()
import cookieParser from "cookie-parser"
import cors from "cors"

import { syncDb } from "./models/index.js"

import authRouter from "./routes/auth.route.js"
import userRouter from "./routes/user.route.js"
import interviewRouter from "./routes/interview.route.js"
import paymentRouter from "./routes/payment.route.js"
import questionRouter from "./routes/question.route.js"
import ttsRouter from "./routes/tts.route.js"
import roadmapRouter from "./routes/roadmap.route.js"
import adminRouter from "./routes/admin.route.js"

const app = express()
app.use(cors({
    origin: (origin, callback) => {
        callback(null, true)
    },
    credentials: true
}))

app.use(express.json())
app.use(cookieParser())
app.use("/public", express.static("public"))

app.get("/", (req, res) => {
    res.json({ message: "JobPrepAI Backend is running successfully!", status: "OK" })
})

app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)
app.use("/api/interview", interviewRouter)
app.use("/api/payment", paymentRouter)
app.use("/api/questions", questionRouter)
app.use("/api/tts", ttsRouter)
app.use("/api/roadmap", roadmapRouter)
app.use("/api/admin", adminRouter)

const PORT = process.env.PORT || 8000
app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`)
    await syncDb()
})
