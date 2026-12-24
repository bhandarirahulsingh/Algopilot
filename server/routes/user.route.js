import express from "express"
import isAuth from "../middlewares/isAuth.js"
import { getCurrentUser, updateProfile, getDashboardStats } from "../controllers/user.controller.js"

const userRouter = express.Router()

userRouter.get("/current-user", isAuth, getCurrentUser)
userRouter.get("/profile", isAuth, getCurrentUser)
userRouter.put("/profile", isAuth, updateProfile)
userRouter.put("/update-profile", isAuth, updateProfile)
userRouter.get("/dashboard-stats", isAuth, getDashboardStats)

export default userRouter
