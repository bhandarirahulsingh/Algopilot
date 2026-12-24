import fs from "fs"
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs"
import { askAi } from "../services/openRouter.service.js"
import { User, Interview, InterviewQuestion, InterviewQuestionBank } from "../models/index.js"
import mammoth from "mammoth"

const RESUME_KEYWORDS = [
  "experience", "education", "skills", "project", "work", "employment",
  "university", "college", "degree", "internship", "certification",
  "objective", "summary", "profile", "achievement", "responsibility",
  "developer", "engineer", "resume", "cv", "curriculum", "vitae", "linkedin",
]

const isLikelyResume = (text) => {
  const lower = text.toLowerCase()
  const matchCount = RESUME_KEYWORDS.filter((kw) => lower.includes(kw)).length
  return matchCount >= 2
}

export const analyzeResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Resume required" })
    const filepath = req.file.path
    const mimetype = req.file.mimetype
    let resumeText = ""

    if (mimetype === "application/pdf") {
      const fileBuffer = await fs.promises.readFile(filepath)
      const uint8Array = new Uint8Array(fileBuffer)
      const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum)
        const content = await page.getTextContent()
        resumeText += content.items.map((item) => item.str).join(" ") + "\n"
      }
    } else {
      const result = await mammoth.extractRawText({ path: filepath })
      resumeText = result.value
    }

    resumeText = resumeText.replace(/\s+/g, " ").trim()

    if (!isLikelyResume(resumeText)) {
      if (fs.existsSync(filepath)) fs.unlinkSync(filepath)
      return res.status(400).json({
        message: "The uploaded file doesn't appear to be a resume. Please upload a valid resume containing your experience, skills, education, or projects.",
      })
    }

    const messages = [
      {
        role: "system",
        content: `
Extract structured data from resume.
Return strictly JSON:
{
  "isResume": boolean,
  "role": "string",
  "experience": "string",
  "workExperience": [
    {
      "role": "string",
      "company": "string",
      "duration": "string",
      "responsibilities": ["resp1", "resp2"]
    }
  ],
  "projects": ["project1", "project2"],
  "skills": ["skill1", "skill2"]
}
`,
      },
      { role: "user", content: resumeText },
    ]

    const aiResponse = await askAi(messages)
    const parsed = JSON.parse(aiResponse)
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath)

    if (parsed.isResume === false) {
      return res.status(400).json({ message: "The uploaded file doesn't appear to be a resume." })
    }

    return res.json({
      role: parsed.role,
      experience: parsed.experience,
      workExperience: parsed.workExperience || [],
      projects: parsed.projects || [],
      skills: parsed.skills || [],
      resumeText,
    })
  } catch (error) {
    console.error(error)
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
    return res.status(500).json({ message: error.message })
  }
}

// POST /api/interview/generate-question
export const generateQuestion = async (req, res) => {
  try {
    let { role, experience, mode, company, category, resumeText, projects, skills } = req.body
    role = role?.trim() || "Software Development Engineer"
    experience = experience?.trim() || "0-2 Years"
    mode = mode?.trim() || "Technical"
    company = company?.trim() || "Google"
    category = category?.trim() || "DSA Interview"

    const user = await User.findByPk(req.userId)
    if (!user) return res.status(404).json({ message: "User not found." })
    if (user.credits < 50) return res.status(400).json({ message: "Not enough credits. Minimum 50 required." })

    const projectText = Array.isArray(projects) && projects.length ? projects.join(", ") : "None"
    const skillsText = Array.isArray(skills) && skills.length ? skills.join(", ") : "None"
    const safeResume = resumeText?.trim() || "None"

    const userPrompt = `
    Target Company: ${company}
    Interview Category: ${category}
    Candidate Target Role: ${role}
    Experience Level: ${experience}
    Interview Mode: ${mode}
    Projects: ${projectText}
    Skills: ${skillsText}
    Resume Summary: ${safeResume.substring(0, 400)}
    `

    const messages = [
      {
        role: "system",
        content: `
You are a senior technical interviewer at ${company} conducting a ${category} for a ${role} candidate (${experience} experience).
Your goal is to conduct an interactive, rigorous, and authentic mock interview.

Generate exactly 1 initial welcoming interview question to start the session.
Rules:
- The question should set the context for a ${category} at ${company}.
- 15 to 30 words only. Single complete sentence.
- Conversational and clear tone. No filler or preamble.
`,
      },
      { role: "user", content: userPrompt },
    ]

    const aiResponse = await askAi(messages)
    const firstQuestion = (aiResponse || `Welcome to your ${company} ${category}. Could you briefly introduce your technical background and what projects you have worked on?`).trim()

    // Deduct credits
    user.credits = Math.max(0, user.credits - 50)
    await user.save()

    // Create Interview record
    const interview = await Interview.create({
      user_id: user.id,
      role,
      company,
      category,
      experience,
      mode: ["HR", "Technical", "DSA", "System Design"].includes(mode) ? mode : "Technical",
      resume_text: safeResume,
    })

    // Create first question
    const q = await InterviewQuestion.create({
      interview_id: interview.id,
      question: firstQuestion,
      difficulty: "adaptive",
      time_limit: 60,
      order_index: 0,
    })

    return res.json({
      interviewId: interview.id,
      creditsLeft: user.credits,
      userName: user.name,
      questions: [q],
    })
  } catch (error) {
    console.error("generateQuestion error:", error)
    return res.status(500).json({ message: `Failed to create interview: ${error.message}` })
  }
}

// POST /api/interview/submit-answer
export const submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer, timeTaken, isSkipped } = req.body

    const interview = await Interview.findByPk(interviewId, {
      include: [{ model: InterviewQuestion, as: "questions", order: [["order_index", "ASC"]] }],
    })

    if (!interview) return res.status(404).json({ message: "Interview not found" })

    const sortedQuestions = interview.questions.sort((a, b) => a.order_index - b.order_index)
    const question = sortedQuestions[questionIndex]

    if (!question) return res.status(404).json({ message: "Question not found" })

    let finalAnswer = answer || ""
    if (isSkipped) {
      finalAnswer = "[Candidate skipped this question.]"
    }

    if (!finalAnswer && !isSkipped) {
      question.score = 0
      question.feedback = "No answer provided."
      question.answer = ""
      await question.save()
      return res.json({ feedback: question.feedback })
    }

    const pastConversation = sortedQuestions
      .map((q, i) => `Q${i + 1}: ${q.question}\nA${i + 1}: ${q.answer || "(No answer)"}`)
      .join("\n")

    const messages = [
      {
        role: "system",
        content: `
You are an expert interviewer at ${interview.company || "Top Tech Company"} conducting a ${interview.category || "Technical Interview"} for a ${interview.role}.

Evaluate the candidate's answer for technical correctness, clarity, and missing concepts.
Score each category from 1 to 10:
- confidence (delivery and clarity)
- communication (structure and coherence)
- correctness (technical accuracy, depth, algorithm logic)
finalScore = average of these three scores.

Next Question Logic:
- Generate the NEXT relevant interview question based on the candidate's answer and previous responses.
- Ask relevant follow-up questions or deepen the topic (e.g., edge cases, time/space complexity, trade-offs).
- Current question count: ${sortedQuestions.length}.
- If question count >= 6, you MAY set isFinished: true.
- If question count >= 8, set isFinished: true.

Return strictly JSON format:
{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "15-25 words honest constructive feedback highlighting strengths and missing concepts.",
  "isFinished": boolean,
  "nextQuestion": "The next question string (or empty if isFinished is true)"
}
`,
      },
      {
        role: "user",
        content: `
Company: ${interview.company}
Category: ${interview.category}
Role: ${interview.role}
Past Conversation:
${pastConversation}

Question Asked: ${question.question}
Candidate's Answer: ${finalAnswer}
`,
      },
    ]

    const aiResponse = await askAi(messages)
    let parsed
    try {
      parsed = JSON.parse(aiResponse)
    } catch {
      parsed = {
        confidence: 7,
        communication: 7,
        correctness: 7,
        finalScore: 7,
        feedback: "Good attempt. Elaborate more on edge cases and algorithm complexity.",
        isFinished: sortedQuestions.length >= 6,
        nextQuestion: "Can you discuss the time and space complexity of your suggested approach?",
      }
    }

    // Update current question
    question.answer = isSkipped ? "" : finalAnswer
    question.confidence = parsed.confidence || 6
    question.communication = parsed.communication || 6
    question.correctness = parsed.correctness || 6
    question.score = parsed.finalScore || 6
    question.feedback = parsed.feedback || "Good response."
    await question.save()

    let nextQ = null
    if (!parsed.isFinished && parsed.nextQuestion) {
      nextQ = await InterviewQuestion.create({
        interview_id: interview.id,
        question: parsed.nextQuestion,
        difficulty: "adaptive",
        time_limit: 60,
        order_index: sortedQuestions.length,
      })
    }

    const updatedInterview = await Interview.findByPk(interviewId, {
      include: [{ model: InterviewQuestion, as: "questions", order: [["order_index", "ASC"]] }],
    })

    return res.status(200).json({
      feedback: parsed.feedback,
      isFinished: parsed.isFinished,
      nextQuestion: nextQ,
      interview: updatedInterview,
    })
  } catch (error) {
    console.error("submitAnswer error:", error)
    return res.status(500).json({ message: `Failed to submit answer: ${error.message}` })
  }
}

// POST /api/interview/finish
export const finishInterview = async (req, res) => {
  try {
    const { interviewId } = req.body
    const interview = await Interview.findByPk(interviewId, {
      include: [{ model: InterviewQuestion, as: "questions" }],
    })

    if (!interview) return res.status(404).json({ message: "Interview not found" })

    const qs = interview.questions || []
    const totalQuestions = qs.length
    let totalScore = 0, totalConfidence = 0, totalCommunication = 0, totalCorrectness = 0

    qs.forEach((q) => {
      totalScore += q.score || 0
      totalConfidence += q.confidence || 0
      totalCommunication += q.communication || 0
      totalCorrectness += q.correctness || 0
    })

    const finalScore = totalQuestions ? totalScore / totalQuestions : 0
    const avgConfidence = totalQuestions ? totalConfidence / totalQuestions : 0
    const avgCommunication = totalQuestions ? totalCommunication / totalQuestions : 0
    const avgCorrectness = totalQuestions ? totalCorrectness / totalQuestions : 0

    // Generate comprehensive AI Feedback Report
    const transcript = qs
      .map((q, i) => `Q${i + 1}: ${q.question}\nA${i + 1}: ${q.answer || "N/A"}\nFeedback: ${q.feedback}`)
      .join("\n\n")

    const reportMessages = [
      {
        role: "system",
        content: `
You are the lead technical evaluator at ${interview.company || "Top Tech"}. Generate an official detailed interview evaluation report based on the candidate's performance.

Return strictly JSON:
{
  "overallScore": number (out of 10),
  "technicalScore": number (out of 10),
  "problemSolvingScore": number (out of 10),
  "communicationScore": number (out of 10),
  "accuracyScore": number (percentage 0-100),
  "strongAreas": ["string", "string"],
  "improvementAreas": ["string", "string"],
  "suggestedTopicsToRevise": ["string", "string"],
  "recommendedNextPractice": "string",
  "detailedSummary": "string"
}
`,
      },
      {
        role: "user",
        content: `
Company: ${interview.company}
Category: ${interview.category}
Role: ${interview.role}
Experience: ${interview.experience}
Interview Transcript:
${transcript}
`,
      },
    ]

    let reportData = null
    try {
      const reportAi = await askAi(reportMessages)
      reportData = JSON.parse(reportAi)
    } catch {
      reportData = {
        overallScore: Number(finalScore.toFixed(1)),
        technicalScore: Number(avgCorrectness.toFixed(1)),
        problemSolvingScore: Number(avgConfidence.toFixed(1)),
        communicationScore: Number(avgCommunication.toFixed(1)),
        accuracyScore: Math.round(finalScore * 10),
        strongAreas: ["Structured approach", "Good basic conceptual clarity"],
        improvementAreas: ["Need deeper explanation on edge cases and optimal complexity"],
        suggestedTopicsToRevise: ["Time and Space Complexity", "System Design / Scalability"],
        recommendedNextPractice: "Practice Medium difficulty DSA problems in Arrays & Dynamic Programming.",
        detailedSummary: "Overall a promising candidate with solid fundamentals who needs more practice on rigorous follow-up questions.",
      }
    }

    interview.final_score = reportData.overallScore || finalScore
    interview.technical_score = reportData.technicalScore || avgCorrectness
    interview.problem_solving_score = reportData.problemSolvingScore || avgConfidence
    interview.communication_score = reportData.communicationScore || avgCommunication
    interview.accuracy_score = reportData.accuracyScore || Math.round(finalScore * 10)
    interview.feedback_report = JSON.stringify(reportData)
    interview.status = "completed"
    await interview.save()

    return res.status(200).json({
      interviewId: interview.id,
      finalScore: interview.final_score,
      technicalScore: interview.technical_score,
      problemSolvingScore: interview.problem_solving_score,
      communicationScore: interview.communication_score,
      accuracyScore: interview.accuracy_score,
      report: reportData,
      questionWiseScore: qs.map((q) => ({
        question: q.question,
        answer: q.answer,
        score: q.score || 0,
        feedback: q.feedback || "",
        confidence: q.confidence || 0,
        communication: q.communication || 0,
        correctness: q.correctness || 0,
      })),
    })
  } catch (error) {
    console.error("finishInterview error:", error)
    return res.status(500).json({ message: `Failed to finish interview: ${error.message}` })
  }
}

// GET /api/interview/my-interviews
export const getMyInterviews = async (req, res) => {
  try {
    const interviews = await Interview.findAll({
      where: { user_id: req.userId },
      order: [["created_at", "DESC"]],
    })

    const shaped = interviews.map((iv) => ({
      _id: iv.id,
      id: iv.id,
      role: iv.role,
      company: iv.company,
      category: iv.category,
      experience: iv.experience,
      mode: iv.mode,
      finalScore: iv.final_score,
      status: iv.status,
      createdAt: iv.created_at,
    }))

    return res.status(200).json(shaped)
  } catch (error) {
    return res.status(500).json({ message: `Failed to fetch interviews: ${error.message}` })
  }
}

// GET /api/interview/report/:id
export const getInterviewReport = async (req, res) => {
  try {
    const interview = await Interview.findByPk(req.params.id, {
      include: [{ model: InterviewQuestion, as: "questions", order: [["order_index", "ASC"]] }],
    })

    if (!interview) return res.status(404).json({ message: "Interview not found" })

    let report = null
    if (interview.feedback_report) {
      try {
        report = JSON.parse(interview.feedback_report)
      } catch {}
    }

    return res.json({
      id: interview.id,
      role: interview.role,
      company: interview.company,
      category: interview.category,
      experience: interview.experience,
      mode: interview.mode,
      finalScore: interview.final_score,
      technicalScore: interview.technical_score,
      problemSolvingScore: interview.problem_solving_score,
      communicationScore: interview.communication_score,
      accuracyScore: interview.accuracy_score,
      report,
      createdAt: interview.created_at,
      questions: interview.questions.map((q) => ({
        question: q.question,
        answer: q.answer,
        score: q.score,
        feedback: q.feedback,
        confidence: q.confidence,
        communication: q.communication,
        correctness: q.correctness,
      })),
    })
  } catch (error) {
    return res.status(500).json({ message: `Failed to load interview report: ${error.message}` })
  }
}

// GET /api/interview/company-prep — fetch company questions & guidance
export const getCompanyPrepData = async (req, res) => {
  try {
    const { company, category } = req.query
    const where = {}
    if (company && company !== "all") where.company = company.toLowerCase()
    if (category && category !== "all") where.category = category

    const questions = await InterviewQuestionBank.findAll({
      where,
      order: [["id", "ASC"]],
    })

    return res.status(200).json({ questions })
  } catch (error) {
    return res.status(500).json({ message: `Failed to fetch company prep data: ${error.message}` })
  }
}

// POST /api/interview/upload-video
export const uploadVideo = async (req, res) => {
  try {
    const { interviewId } = req.body
    if (!req.file) return res.status(400).json({ message: "No video file provided" })
    const videoUrl = `/public/${req.file.filename}`
    if (interviewId) {
      await Interview.update({ video_url: videoUrl }, { where: { id: interviewId } })
    }
    return res.status(200).json({ videoUrl })
  } catch (error) {
    return res.status(500).json({ message: `Upload error: ${error.message}` })
  }
}

