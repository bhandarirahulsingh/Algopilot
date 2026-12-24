import { Op } from "sequelize"
import {
  DsaTopic,
  UserRoadmap,
  UserSelectedTopic,
  Question,
  QuestionTestCase,
  CodeSubmission,
  User,
} from "../models/index.js"
import {
  generateMLPersonalizedPath,
  TOPIC_NEXT_TARGET,
  normalizeTopicSlug,
} from "../services/mlRoadmap.service.js"
import { runPythonMLRoadmap } from "../services/pythonMlRoadmap.service.js"

// GET /api/roadmap/topics — all 21 DSA topics with question counts
export const getTopics = async (req, res) => {
  try {
    const topics = await DsaTopic.findAll({ order: [["sort_order", "ASC"]] })

    // Include question count per topic
    const topicsWithCount = await Promise.all(
      topics.map(async (topic) => {
        const count = await Question.count({ where: { topic: topic.slug } })
        return {
          ...topic.toJSON(),
          questionCount: count,
        }
      })
    )

    return res.status(200).json(topicsWithCount)
  } catch (error) {
    return res.status(500).json({ message: `Failed to get topics: ${error.message}` })
  }
}

// POST /api/roadmap/generate — generate dedicated question roadmap for selected topics
export const generateRoadmap = async (req, res) => {
  try {
    const { topics } = req.body
    const userId = req.userId

    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({ message: "Please select at least one topic" })
    }

    // 0. Strict Constraint: User cannot create a new roadmap while current roadmap is incomplete
    const activeRoadmapCount = await UserRoadmap.count({ where: { user_id: userId } })
    if (activeRoadmapCount > 0) {
      const remainingCount = await UserRoadmap.count({
        where: {
          user_id: userId,
          status: { [Op.ne]: "completed" },
        },
      })
      if (remainingCount > 0) {
        const completedCount = activeRoadmapCount - remainingCount
        return res.status(400).json({
          message: `Active roadmap in progress! You must complete all questions in your current roadmap before generating a new one (${completedCount}/${activeRoadmapCount} completed, ${remainingCount} remaining).`,
          hasActiveRoadmap: true,
          completedCount,
          totalCount: activeRoadmapCount,
          remainingCount,
        })
      }
    }

    // 1. Clear previous completed roadmap and selected topics for this user
    await UserRoadmap.destroy({ where: { user_id: userId } })
    await UserSelectedTopic.destroy({ where: { user_id: userId } })

    // 2. Save user selected topics
    for (const slug of topics) {
      await UserSelectedTopic.create({
        user_id: userId,
        topic_slug: slug,
        status: "in_progress",
      })
    }

    // 3. For each selected topic, fetch questions ordered by difficulty progression:
    // Beginner -> Easy -> Medium -> Hard
    const diffPriority = { Beginner: 1, Easy: 2, Medium: 3, Hard: 4 }
    let globalOrder = 0
    const roadmapEntries = []

    for (const topicSlug of topics) {
      const questions = await Question.findAll({
        where: { topic: topicSlug },
      })

      // Sort questions: by difficulty priority first, then by sort_order
      questions.sort((a, b) => {
        const diffA = diffPriority[a.difficulty] || 99
        const diffB = diffPriority[b.difficulty] || 99
        if (diffA !== diffB) return diffA - diffB
        return (a.sort_order || 0) - (b.sort_order || 0)
      })

      for (let i = 0; i < questions.length; i++) {
        roadmapEntries.push({
          user_id: userId,
          question_id: questions[i].id,
          topic_slug: topicSlug,
          // STRICT SEQUENTIAL UNLOCK: Question 0 is unlocked, ALL others are locked!
          status: globalOrder === 0 ? "unlocked" : "locked",
          sort_order: globalOrder,
        })
        globalOrder++
      }
    }

    if (roadmapEntries.length === 0) {
      return res.status(400).json({
        message: "No questions found for the selected topics. Please choose topics that have questions.",
      })
    }

    await UserRoadmap.bulkCreate(roadmapEntries)

    return res.status(200).json({
      message: "Dedicated learning roadmap generated successfully!",
      totalQuestions: roadmapEntries.length,
      topicsCount: topics.length,
    })
  } catch (error) {
    console.error("generateRoadmap error:", error)
    return res.status(500).json({ message: `Failed to generate roadmap: ${error.message}` })
  }
}

// POST /api/roadmap/generate-ai — ML Personalized Roadmap Generator
export const generateAIRoadmap = async (req, res) => {
  try {
    const userId = req.userId

    // 0. Strict Constraint: User cannot create a new roadmap while current roadmap is incomplete
    const activeRoadmapCount = await UserRoadmap.count({ where: { user_id: userId } })
    if (activeRoadmapCount > 0) {
      const remainingCount = await UserRoadmap.count({
        where: {
          user_id: userId,
          status: { [Op.ne]: "completed" },
        },
      })
      if (remainingCount > 0) {
        const completedCount = activeRoadmapCount - remainingCount
        return res.status(400).json({
          message: `Active roadmap in progress! You must complete all questions in your current roadmap before generating a new one (${completedCount}/${activeRoadmapCount} completed, ${remainingCount} remaining).`,
          hasActiveRoadmap: true,
          completedCount,
          totalCount: activeRoadmapCount,
          remainingCount,
        })
      }
    }

    const {
      targetCompany = "google",
      experienceLevel = "intermediate",
      timelineDays = 30,
      dailyHours = 2,
      dailyCommitmentHours,
      coveredTopics = [],
      focusTopic = null,
      focusTopics = [],
    } = req.body

    const commitmentHours = Number(dailyCommitmentHours || dailyHours) || 2

    // 1. Fetch all available questions in database
    const allQuestions = await Question.findAll({
      order: [["sort_order", "ASC"], ["id", "ASC"]],
    })

    if (allQuestions.length === 0) {
      return res.status(400).json({ message: "No questions available in database to generate roadmap." })
    }

    // 2. Fetch user's previous submission patterns to detect weaknesses
    const previousSubmissions = await CodeSubmission.findAll({
      where: { user_id: userId },
      attributes: ["status"],
      include: [{ model: Question, as: "question", attributes: ["topic"] }],
    })

    const failedTopics = {}
    for (const sub of previousSubmissions) {
      if (sub.status !== "Accepted" && sub.question?.topic) {
        failedTopics[sub.question.topic] = (failedTopics[sub.question.topic] || 0) + 1
      }
    }
    const weakTopics = Object.keys(failedTopics).filter((t) => failedTopics[t] >= 2)

    // 3. Run Scikit-Learn K-Nearest Neighbors (k-NN) Recommendation Engine
    const mlResult = await runPythonMLRoadmap(allQuestions, {
      targetCompany,
      experienceLevel,
      timelineDays: Number(timelineDays) || 30,
      dailyHours: commitmentHours,
      coveredTopics: Array.isArray(coveredTopics) ? coveredTopics : [],
      userHistory: { weakTopics },
      focusTopic,
      focusTopics,
    })

    const { orderedQuestions, metadata } = mlResult

    // 4. Clear previous roadmap and selected topics for this user
    await UserRoadmap.destroy({ where: { user_id: userId } })
    await UserSelectedTopic.destroy({ where: { user_id: userId } })

    // 5. Unique topics in the ML generated path
    const distinctTopics = Array.from(new Set(orderedQuestions.map((item) => item.topicSlug)))
    for (const slug of distinctTopics) {
      await UserSelectedTopic.create({
        user_id: userId,
        topic_slug: slug,
        status: "in_progress",
      })
    }

    // 6. Build UserRoadmap entries with strict sequential locks
    const roadmapEntries = orderedQuestions.map((item, index) => ({
      user_id: userId,
      question_id: item.question.id,
      topic_slug: item.topicSlug,
      status: index === 0 ? "unlocked" : "locked",
      sort_order: index,
    }))

    await UserRoadmap.bulkCreate(roadmapEntries)

    // 7. Persist AI Metadata in user model
    const user = await User.findByPk(userId)
    if (user) {
      user.target_role = `${metadata.targetCompany} SDE Track`
      user.preparation_goal = JSON.stringify(metadata)
      await user.save()
    }

    return res.status(200).json({
      message: "✨ AI Personalized Roadmap generated successfully!",
      metadata,
      totalQuestions: roadmapEntries.length,
      topicsCount: distinctTopics.length,
    })
  } catch (error) {
    console.error("generateAIRoadmap error:", error)
    return res.status(500).json({ message: `Failed to generate AI roadmap: ${error.message}` })
  }
}

// GET /api/roadmap/my-roadmap — fetch user's roadmap with question details & lock states
export const getMyRoadmap = async (req, res) => {
  try {
    const userId = req.userId

    const roadmap = await UserRoadmap.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Question,
          as: "questionData",
          include: [{ model: QuestionTestCase, as: "testCases" }],
        },
      ],
      order: [["sort_order", "ASC"]],
    })

    if (roadmap.length === 0) {
      return res.status(200).json({ exists: false, roadmap: [], byTopic: {} })
    }

    // Reshape for frontend
    const shaped = roadmap.map((entry) => ({
      roadmapId: entry.id,
      status: entry.status, // "locked" | "unlocked" | "completed"
      topic: entry.topic_slug,
      order: entry.sort_order,
      solvedAt: entry.solved_at,
      question: {
        _id: entry.questionData.id,
        id: entry.questionData.id,
        title: entry.questionData.title,
        difficulty: entry.questionData.difficulty,
        description: entry.questionData.description,
        constraints: entry.questionData.constraints,
        hints: entry.questionData.hints,
        topic: entry.questionData.topic,
        company: entry.questionData.company,
        snippets: {
          javascript: entry.questionData.snippet_js,
          python: entry.questionData.snippet_python,
          java: entry.questionData.snippet_java,
          cpp: entry.questionData.snippet_cpp,
        },
        testCases: entry.questionData.testCases
          .filter((tc) => !tc.is_hidden)
          .map((tc) => ({
            input: tc.input,
            expectedOutput: tc.expected_output,
            isHidden: false,
          })),
      },
    }))

    // Group by topic with topic-level unlock and completion calculation
    const byTopic = {}
    let currentTopicCompleted = true

    shaped.forEach((item) => {
      if (!byTopic[item.topic]) {
        byTopic[item.topic] = {
          topicSlug: item.topic,
          questions: [],
          total: 0,
          completed: 0,
          isCompleted: false,
          isUnlocked: false,
        }
      }
      byTopic[item.topic].questions.push(item)
      byTopic[item.topic].total++
      if (item.status === "completed") {
        byTopic[item.topic].completed++
      }
      if (item.status === "unlocked" || item.status === "completed") {
        byTopic[item.topic].isUnlocked = true
      }
    })

    // Compute completion flags
    Object.keys(byTopic).forEach((slug) => {
      const t = byTopic[slug]
      t.isCompleted = t.total > 0 && t.completed === t.total
      t.progressPercentage = t.total > 0 ? Math.round((t.completed / t.total) * 100) : 0
    })

    // Active currently unlocked question
    const activeItem = shaped.find((item) => item.status === "unlocked") || null

    // Extract AI Roadmap Metadata if generated by ML
    let aiMetadata = null
    const user = await User.findByPk(userId, { attributes: ["preparation_goal", "target_role"] })
    if (user?.preparation_goal) {
      try {
        aiMetadata = JSON.parse(user.preparation_goal)
      } catch {}
    }

    // Determine current focus topic and mastery status
    const focusTopicSlug = aiMetadata?.focusTopic || (shaped[0]?.topic) || "arrays"
    const focusTopicGroup = byTopic[focusTopicSlug] || null
    const isFocusTopicMastered = Boolean(focusTopicGroup && focusTopicGroup.isCompleted)
    const nextTarget = TOPIC_NEXT_TARGET[focusTopicSlug] || {
      slug: "linked-lists",
      name: "Linked Lists",
      icon: "🔗",
      reason: "Next foundational data structure progression",
    }

    return res.status(200).json({
      exists: true,
      roadmap: shaped,
      byTopic,
      activeItem,
      aiMetadata,
      focusTopic: focusTopicSlug,
      focusTopicGroup,
      isFocusTopicMastered,
      nextTarget,
      totalQuestions: shaped.length,
      completedCount: shaped.filter((item) => item.status === "completed").length,
      remainingCount: shaped.filter((item) => item.status !== "completed").length,
      isRoadmapCompleted: shaped.length > 0 && shaped.every((item) => item.status === "completed"),
    })
  } catch (error) {
    console.error("getMyRoadmap error:", error)
    return res.status(500).json({ message: `Failed to get roadmap: ${error.message}` })
  }
}

// GET /api/roadmap/progress — topic-wise progress and statistics
export const getProgress = async (req, res) => {
  try {
    const userId = req.userId

    const total = await UserRoadmap.count({ where: { user_id: userId } })
    const completed = await UserRoadmap.count({ where: { user_id: userId, status: "completed" } })
    const exists = total > 0

    // Topic-wise breakdown
    const userRoadmaps = await UserRoadmap.findAll({
      where: { user_id: userId },
      attributes: ["topic_slug", "status"],
    })

    const topicStats = {}
    for (const r of userRoadmaps) {
      if (!topicStats[r.topic_slug]) {
        topicStats[r.topic_slug] = { total: 0, completed: 0 }
      }
      topicStats[r.topic_slug].total++
      if (r.status === "completed") {
        topicStats[r.topic_slug].completed++
      }
    }

    // Submissions accuracy calculation
    const allSubmissions = await CodeSubmission.count({ where: { user_id: userId } })
    const acceptedSubmissions = await CodeSubmission.count({
      where: { user_id: userId, status: "Accepted" },
    })
    const accuracy = allSubmissions > 0 ? Math.round((acceptedSubmissions / allSubmissions) * 100) : 0

    return res.status(200).json({
      exists,
      total,
      completed,
      remaining: Math.max(0, total - completed),
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      topicStats,
      allSubmissions,
      acceptedSubmissions,
      accuracy,
    })
  } catch (error) {
    return res.status(500).json({ message: `Failed to get progress: ${error.message}` })
  }
}
