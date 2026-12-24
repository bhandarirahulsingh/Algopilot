import express from "express"
import isAuth, { optionalAuth } from "../middlewares/isAuth.js"
import {
  getQuestionsByCompany,
  getQuestionById,
  runCode,
  submitCode,
  getSubmissionsForQuestion,
} from "../controllers/question.controller.js"

const router = express.Router()

router.get("/", getQuestionsByCompany)
router.get("/:id", optionalAuth, getQuestionById)
router.post("/run", runCode)
router.post("/submit", isAuth, submitCode)
router.get("/:id/submissions", isAuth, getSubmissionsForQuestion)

export default router
