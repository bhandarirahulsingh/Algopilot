import {
  User,
  DsaTopic,
  Question,
  QuestionTestCase,
  CodeSubmission,
  Interview,
  InterviewQuestionBank,
} from "../models/index.js"

// GET /api/admin/stats
export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.count()
    const totalTopics = await DsaTopic.count()
    const totalQuestions = await Question.count()
    const totalSubmissions = await CodeSubmission.count()
    const acceptedSubmissions = await CodeSubmission.count({ where: { status: "Accepted" } })
    const totalInterviews = await Interview.count()

    return res.status(200).json({
      totalUsers,
      totalTopics,
      totalQuestions,
      totalSubmissions,
      acceptedSubmissions,
      totalInterviews,
    })
  } catch (error) {
    return res.status(500).json({ message: `Failed to get stats: ${error.message}` })
  }
}

// ── USER MANAGEMENT ───────────────────────────────────────
// GET /api/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password", "reset_token", "reset_token_expiry"] },
      order: [["created_at", "DESC"]],
    })
    return res.status(200).json(users)
  } catch (error) {
    return res.status(500).json({ message: `Failed to fetch users: ${error.message}` })
  }
}

// PUT /api/admin/users/:id/role
export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role. Must be 'user' or 'admin'" })
    }
    const user = await User.findByPk(req.params.id)
    if (!user) return res.status(404).json({ message: "User not found" })

    user.role = role
    await user.save()

    return res.status(200).json({ message: "User role updated successfully", user })
  } catch (error) {
    return res.status(500).json({ message: `Failed to update user role: ${error.message}` })
  }
}

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id)
    if (!user) return res.status(404).json({ message: "User not found" })
    if (user.id === req.userId) {
      return res.status(400).json({ message: "Cannot delete your own admin account" })
    }
    await user.destroy()
    return res.status(200).json({ message: "User deleted successfully" })
  } catch (error) {
    return res.status(500).json({ message: `Failed to delete user: ${error.message}` })
  }
}

// ── TOPIC MANAGEMENT ──────────────────────────────────────
// POST /api/admin/topics
export const createTopic = async (req, res) => {
  try {
    const { name, slug, icon, description, sort_order } = req.body
    if (!name || !slug) return res.status(400).json({ message: "Name and slug are required" })

    const existing = await DsaTopic.findOne({ where: { slug } })
    if (existing) return res.status(400).json({ message: "Topic with this slug already exists" })

    const topic = await DsaTopic.create({
      name,
      slug,
      icon: icon || "📁",
      description: description || "",
      sort_order: sort_order || 0,
    })

    return res.status(201).json({ message: "Topic created successfully", topic })
  } catch (error) {
    return res.status(500).json({ message: `Failed to create topic: ${error.message}` })
  }
}

// PUT /api/admin/topics/:id
export const updateTopic = async (req, res) => {
  try {
    const topic = await DsaTopic.findByPk(req.params.id)
    if (!topic) return res.status(404).json({ message: "Topic not found" })

    const { name, slug, icon, description, sort_order } = req.body
    if (name) topic.name = name
    if (slug) topic.slug = slug
    if (icon) topic.icon = icon
    if (description !== undefined) topic.description = description
    if (sort_order !== undefined) topic.sort_order = sort_order

    await topic.save()
    return res.status(200).json({ message: "Topic updated successfully", topic })
  } catch (error) {
    return res.status(500).json({ message: `Failed to update topic: ${error.message}` })
  }
}

// DELETE /api/admin/topics/:id
export const deleteTopic = async (req, res) => {
  try {
    const topic = await DsaTopic.findByPk(req.params.id)
    if (!topic) return res.status(404).json({ message: "Topic not found" })
    await topic.destroy()
    return res.status(200).json({ message: "Topic deleted successfully" })
  } catch (error) {
    return res.status(500).json({ message: `Failed to delete topic: ${error.message}` })
  }
}

// ── QUESTION MANAGEMENT ───────────────────────────────────
// GET /api/admin/questions
export const getAllQuestions = async (req, res) => {
  try {
    const questions = await Question.findAll({
      include: [{ model: QuestionTestCase, as: "testCases" }],
      order: [["topic", "ASC"], ["sort_order", "ASC"], ["id", "ASC"]],
    })
    return res.status(200).json(questions)
  } catch (error) {
    return res.status(500).json({ message: `Failed to fetch questions: ${error.message}` })
  }
}

// POST /api/admin/questions
export const createQuestion = async (req, res) => {
  try {
    const {
      title,
      difficulty,
      topic,
      company,
      description,
      constraints,
      hints,
      solution_explanation,
      sort_order,
      snippet_js,
      snippet_python,
      snippet_java,
      snippet_cpp,
      testCases,
    } = req.body

    if (!title || !description || !topic) {
      return res.status(400).json({ message: "Title, topic, and description are required" })
    }

    const question = await Question.create({
      title,
      difficulty: difficulty || "Easy",
      topic,
      company: company || "google",
      description,
      constraints,
      hints,
      solution_explanation,
      sort_order: sort_order || 0,
      snippet_js: snippet_js || "function solve() {\n  \n}",
      snippet_python: snippet_python || "def solve():\n    pass",
      snippet_java: snippet_java || "class Solution {\n    public static void solve() {}\n}",
      snippet_cpp: snippet_cpp || "void solve() {\n    \n}",
    })

    if (Array.isArray(testCases) && testCases.length > 0) {
      for (const tc of testCases) {
        if (tc.input && tc.expectedOutput) {
          await QuestionTestCase.create({
            question_id: question.id,
            input: tc.input,
            expected_output: tc.expectedOutput,
            is_hidden: tc.isHidden || false,
          })
        }
      }
    }

    const fullQuestion = await Question.findByPk(question.id, {
      include: [{ model: QuestionTestCase, as: "testCases" }],
    })

    return res.status(201).json({ message: "Question created successfully", question: fullQuestion })
  } catch (error) {
    return res.status(500).json({ message: `Failed to create question: ${error.message}` })
  }
}

// PUT /api/admin/questions/:id
export const updateQuestion = async (req, res) => {
  try {
    const question = await Question.findByPk(req.params.id)
    if (!question) return res.status(404).json({ message: "Question not found" })

    const {
      title,
      difficulty,
      topic,
      company,
      description,
      constraints,
      hints,
      solution_explanation,
      sort_order,
      snippet_js,
      snippet_python,
      snippet_java,
      snippet_cpp,
      testCases,
    } = req.body

    if (title) question.title = title
    if (difficulty) question.difficulty = difficulty
    if (topic) question.topic = topic
    if (company) question.company = company
    if (description) question.description = description
    if (constraints !== undefined) question.constraints = constraints
    if (hints !== undefined) question.hints = hints
    if (solution_explanation !== undefined) question.solution_explanation = solution_explanation
    if (sort_order !== undefined) question.sort_order = sort_order
    if (snippet_js) question.snippet_js = snippet_js
    if (snippet_python) question.snippet_python = snippet_python
    if (snippet_java) question.snippet_java = snippet_java
    if (snippet_cpp) question.snippet_cpp = snippet_cpp

    await question.save()

    if (Array.isArray(testCases)) {
      await QuestionTestCase.destroy({ where: { question_id: question.id } })
      for (const tc of testCases) {
        if (tc.input && (tc.expectedOutput || tc.expected_output)) {
          await QuestionTestCase.create({
            question_id: question.id,
            input: tc.input,
            expected_output: tc.expectedOutput || tc.expected_output,
            is_hidden: tc.isHidden || tc.is_hidden || false,
          })
        }
      }
    }

    const fullQuestion = await Question.findByPk(question.id, {
      include: [{ model: QuestionTestCase, as: "testCases" }],
    })

    return res.status(200).json({ message: "Question updated successfully", question: fullQuestion })
  } catch (error) {
    return res.status(500).json({ message: `Failed to update question: ${error.message}` })
  }
}

// DELETE /api/admin/questions/:id
export const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findByPk(req.params.id)
    if (!question) return res.status(404).json({ message: "Question not found" })
    await question.destroy()
    return res.status(200).json({ message: "Question deleted successfully" })
  } catch (error) {
    return res.status(500).json({ message: `Failed to delete question: ${error.message}` })
  }
}

// ── COMPANY INTERVIEW QUESTION BANK ───────────────────────
// GET /api/admin/interview-questions
export const getAllInterviewQuestions = async (req, res) => {
  try {
    const questions = await InterviewQuestionBank.findAll({ order: [["id", "DESC"]] })
    return res.status(200).json(questions)
  } catch (error) {
    return res.status(500).json({ message: `Failed to fetch interview questions: ${error.message}` })
  }
}

// POST /api/admin/interview-questions
export const createInterviewQuestion = async (req, res) => {
  try {
    const { company, category, role, question, sample_answer, tips, difficulty } = req.body
    if (!company || !category || !question) {
      return res.status(400).json({ message: "Company, category, and question are required" })
    }

    const item = await InterviewQuestionBank.create({
      company,
      category,
      role: role || "All",
      question,
      sample_answer,
      tips,
      difficulty: difficulty || "Medium",
    })

    return res.status(201).json({ message: "Interview question created successfully", question: item })
  } catch (error) {
    return res.status(500).json({ message: `Failed to create interview question: ${error.message}` })
  }
}

// DELETE /api/admin/interview-questions/:id
export const deleteInterviewQuestion = async (req, res) => {
  try {
    const item = await InterviewQuestionBank.findByPk(req.params.id)
    if (!item) return res.status(404).json({ message: "Interview question not found" })
    await item.destroy()
    return res.status(200).json({ message: "Interview question deleted successfully" })
  } catch (error) {
    return res.status(500).json({ message: `Failed to delete interview question: ${error.message}` })
  }
}
