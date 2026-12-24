import express from "express"
import isAuth from "../middlewares/isAuth.js"
import {
  getTopics,
  generateRoadmap,
  generateAIRoadmap,
  getMyRoadmap,
  getProgress,
} from "../controllers/roadmap.controller.js"

const roadmapRouter = express.Router()

roadmapRouter.get("/", getTopics)
roadmapRouter.get("/topics", getTopics)
roadmapRouter.post("/generate", isAuth, generateRoadmap)
roadmapRouter.post("/generate-ai", isAuth, generateAIRoadmap)
roadmapRouter.get("/my-roadmap", isAuth, getMyRoadmap)
roadmapRouter.get("/progress", isAuth, getProgress)

export default roadmapRouter
