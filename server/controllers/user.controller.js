import { User, UserRoadmap, Question, CodeSubmission } from "../models/index.js"
import { Op } from "sequelize"

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ["password", "reset_token", "reset_token_expiry"] },
    })
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }
    return res.status(200).json(user)
  } catch (error) {
    return res.status(500).json({ message: `Failed to get current user: ${error.message}` })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId)
    if (!user) return res.status(404).json({ message: "User not found" })

    const { name, target_role, preparation_goal } = req.body
    if (name) user.name = name.trim()
    if (target_role) user.target_role = target_role.trim()
    if (preparation_goal) user.preparation_goal = preparation_goal.trim()

    await user.save()

    const userSafe = user.toJSON()
    delete userSafe.password
    delete userSafe.reset_token
    delete userSafe.reset_token_expiry

    return res.status(200).json({ message: "Profile updated successfully", user: userSafe })
  } catch (error) {
    return res.status(500).json({ message: `Failed to update profile: ${error.message}` })
  }
}

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.userId

    // 1. Total in roadmap & completed questions
    const totalInRoadmap = await UserRoadmap.count({ where: { user_id: userId } })
    const completedRoadmapItems = await UserRoadmap.findAll({
      where: { user_id: userId, status: "completed" },
      include: [{ model: Question, as: "questionData", attributes: ["id", "title", "difficulty", "topic"] }],
      order: [["solved_at", "DESC"]],
    })

    const completedRoadmap = completedRoadmapItems.length
    const remainingRoadmap = Math.max(0, totalInRoadmap - completedRoadmap)
    const completionPercentage = totalInRoadmap > 0 ? Math.round((completedRoadmap / totalInRoadmap) * 100) : 0

    // 2. Real difficulty breakdown of completed questions
    const easySolved = completedRoadmapItems.filter(
      (c) => c.questionData?.difficulty?.toLowerCase() === "easy"
    ).length
    const mediumSolved = completedRoadmapItems.filter(
      (c) => c.questionData?.difficulty?.toLowerCase() === "medium"
    ).length
    const hardSolved = completedRoadmapItems.filter(
      (c) => c.questionData?.difficulty?.toLowerCase() === "hard"
    ).length

    // 3. Platform total questions per difficulty
    const totalEasy = await Question.count({ where: { difficulty: "Easy" } })
    const totalMedium = await Question.count({ where: { difficulty: "Medium" } })
    const totalHard = await Question.count({ where: { difficulty: "Hard" } })
    const totalAllQuestions = await Question.count()

    // 4. Current active learning topic & question
    const currentActive = await UserRoadmap.findOne({
      where: { user_id: userId, status: "unlocked" },
      include: [{ model: Question, as: "questionData" }],
      order: [["sort_order", "ASC"]],
    })

    // 5. User's code submissions
    const submissions = await CodeSubmission.findAll({
      where: { user_id: userId },
      order: [["created_at", "DESC"]],
      limit: 100,
      include: [{ model: Question, as: "question", attributes: ["id", "title", "difficulty", "topic"] }],
    })

    // Group submissions by date for activity heatmap
    const activityMap = {}
    const languagesMap = {}
    for (const sub of submissions) {
      const rawDate = sub.createdAt || sub.created_at || new Date()
      try {
        const d = new Date(rawDate)
        if (!isNaN(d.getTime())) {
          const dateStr = d.toISOString().split("T")[0]
          activityMap[dateStr] = (activityMap[dateStr] || 0) + 1
        }
      } catch {}

      if (sub.status === "Accepted" && sub.language) {
        const langKey = sub.language.toLowerCase()
        let displayLang = sub.language
        if (langKey.includes("c++") || langKey.includes("cpp")) displayLang = "C++"
        else if (langKey.includes("python")) displayLang = "Python"
        else if (langKey.includes("javascript") || langKey.includes("js")) displayLang = "JavaScript"
        else if (langKey.includes("java")) displayLang = "Java"

        languagesMap[displayLang] = (languagesMap[displayLang] || 0) + 1
      }
    }

    // 6. User topic breakdown
    const topicProficiency = {}
    for (const item of completedRoadmapItems) {
      const t = item.topic_slug || item.questionData?.topic || "Arrays"
      topicProficiency[t] = (topicProficiency[t] || 0) + 1
    }

    const user = await User.findByPk(userId, {
      attributes: ["id", "name", "email", "streak", "target_role", "preparation_goal", "credits", "role"],
    })

    return res.status(200).json({
      user,
      totalSolved: completedRoadmap,
      totalRemaining: remainingRoadmap,
      totalQuestions: totalInRoadmap > 0 ? totalInRoadmap : totalAllQuestions,
      completionPercentage,
      easySolved,
      mediumSolved,
      hardSolved,
      totalEasy: totalEasy || 18,
      totalMedium: totalMedium || 22,
      totalHard: totalHard || 10,
      totalAllQuestions,
      currentTopic: currentActive ? currentActive.topic_slug : (totalInRoadmap > 0 ? "All Completed! 🎉" : "Not Started"),
      activeQuestion: currentActive ? {
        id: currentActive.questionData?.id,
        title: currentActive.questionData?.title,
        difficulty: currentActive.questionData?.difficulty,
        topic: currentActive.topic_slug,
        sort_order: currentActive.sort_order,
      } : null,
      recentlySolved: completedRoadmapItems.slice(0, 5).map((r) => ({
        id: r.questionData?.id,
        title: r.questionData?.title,
        difficulty: r.questionData?.difficulty,
        topic: r.topic_slug,
        solvedAt: r.solved_at,
      })),
      activityMap,
      languagesMap,
      topicProficiency,
      totalSubmissionsCount: submissions.length,
      activeDaysCount: Object.keys(activityMap).length,
      submissions: submissions.slice(0, 10).map((s) => ({
        id: s.id,
        questionTitle: s.question?.title,
        questionId: s.question_id,
        difficulty: s.question?.difficulty || "Easy",
        topic: s.question?.topic || "General",
        language: s.language,
        status: s.status,
        passedCount: s.passed_count,
        totalCount: s.total_count,
        createdAt: s.created_at,
      })),
    })
  } catch (error) {
    console.error("Dashboard stats error:", error)
    return res.status(500).json({ message: `Failed to load dashboard stats: ${error.message}` })
  }
}
