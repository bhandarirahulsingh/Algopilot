import express from "express"
import isAuth from "../middlewares/isAuth.js"
import isAdmin from "../middlewares/isAdmin.js"
import {
  getAdminStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  createTopic,
  updateTopic,
  deleteTopic,
  getAllQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getAllInterviewQuestions,
  createInterviewQuestion,
  deleteInterviewQuestion,
} from "../controllers/admin.controller.js"

const adminRouter = express.Router()

// All routes require Auth + Admin
adminRouter.use(isAuth, isAdmin)

adminRouter.get("/stats", getAdminStats)

// Users
adminRouter.get("/users", getAllUsers)
adminRouter.put("/users/:id/role", updateUserRole)
adminRouter.delete("/users/:id", deleteUser)

// Topics
adminRouter.post("/topics", createTopic)
adminRouter.put("/topics/:id", updateTopic)
adminRouter.delete("/topics/:id", deleteTopic)

// Coding Questions
adminRouter.get("/questions", getAllQuestions)
adminRouter.post("/questions", createQuestion)
adminRouter.put("/questions/:id", updateQuestion)
adminRouter.delete("/questions/:id", deleteQuestion)

// Company Interview Questions
adminRouter.get("/interview-questions", getAllInterviewQuestions)
adminRouter.post("/interview-questions", createInterviewQuestion)
adminRouter.delete("/interview-questions/:id", deleteInterviewQuestion)

export default adminRouter
