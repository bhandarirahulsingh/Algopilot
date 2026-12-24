import dotenv from "dotenv"
dotenv.config()
import axios from "axios"

const BASE_URL = "http://localhost:8000"

async function runTests() {
  console.log("🧪 Starting Comprehensive E2E Verification Tests...")

  const testEmail = `testuser_${Date.now()}@example.com`
  const testPassword = "Password@123"
  let cookie = ""

  // 1. User Registration
  console.log("\n1️⃣ Testing Registration...")
  const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
    name: "Alex Tester",
    email: testEmail,
    password: testPassword,
    target_role: "Software Development Engineer",
    preparation_goal: "Crack FAANG / Top Tech",
  })
  console.log("✅ Registered successfully:", regRes.data.user.name, regRes.data.user.email)
  const setCookie = regRes.headers["set-cookie"]
  if (setCookie) {
    cookie = setCookie[0].split(";")[0]
  }

  // 2. User Login
  console.log("\n2️⃣ Testing Login...")
  const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
    email: testEmail,
    password: testPassword,
  })
  console.log("✅ Logged in successfully. Streak:", loginRes.data.user.streak)
  if (loginRes.headers["set-cookie"]) {
    cookie = loginRes.headers["set-cookie"][0].split(";")[0]
  }

  const authHeaders = { headers: { Cookie: cookie } }

  // 3. Fetch 21 DSA Topics
  console.log("\n3️⃣ Testing Fetching DSA Topics...")
  const topicsRes = await axios.get(`${BASE_URL}/api/roadmap/topics`)
  console.log(`✅ Loaded ${topicsRes.data.length} DSA topics. First 3:`, topicsRes.data.slice(0, 3).map(t => t.name))
  if (topicsRes.data.length < 21) {
    throw new Error(`Expected at least 21 topics, got ${topicsRes.data.length}`)
  }

  // 4. Generate Dedicated Roadmap for ['arrays']
  console.log("\n4️⃣ Testing Dedicated Roadmap Generation (Topic: Arrays)...")
  const genRes = await axios.post(
    `${BASE_URL}/api/roadmap/generate`,
    { topics: ["arrays"] },
    authHeaders
  )
  console.log("✅ Roadmap generated:", genRes.data)

  // 5. Fetch User Roadmap & Verify Sequential Unlock
  console.log("\n5️⃣ Testing Strict Sequential Question Unlocking...")
  const myRoadmapRes = await axios.get(`${BASE_URL}/api/roadmap/my-roadmap`, authHeaders)
  const roadmap = myRoadmapRes.data.roadmap
  console.log(`✅ User roadmap has ${roadmap.length} questions.`)

  const q1 = roadmap[0]
  const q2 = roadmap[1]

  console.log(`Q1: "${q1.question.title}" -> Status: [${q1.status}]`)
  console.log(`Q2: "${q2.question.title}" -> Status: [${q2.status}]`)

  if (q1.status !== "unlocked") {
    throw new Error(`First question must be unlocked, but got ${q1.status}`)
  }
  if (q2.status !== "locked") {
    throw new Error(`Second question must be locked, but got ${q2.status}`)
  }

  // 6. Direct Access to Locked Question (Backend Validation Test)
  console.log("\n6️⃣ Testing Direct Access to Locked Question Q2...")
  try {
    await axios.get(`${BASE_URL}/api/questions/${q2.question._id || q2.question.id}`, authHeaders)
    throw new Error("FAIL: Access to locked question should have returned 403 Forbidden!")
  } catch (err) {
    if (err.response?.status === 403 && err.response?.data?.locked) {
      console.log("✅ Backend blocked access to locked question as expected: 403 Forbidden -", err.response.data.message)
    } else {
      throw err
    }
  }

  // 7. Solve Q1 with Code Submission
  console.log(`\n7️⃣ Testing Code Submission for Q1 ("${q1.question.title}")...`)
  const q1Solution = "function solve(nums) { return Math.max(...nums); }"
  const submitRes = await axios.post(
    `${BASE_URL}/api/questions/submit`,
    {
      language: "javascript",
      code: q1Solution,
      questionId: q1.question._id || q1.question.id,
    },
    authHeaders
  )

  console.log("✅ Submission Result:", {
    status: submitRes.data.status,
    passedCount: submitRes.data.passedCount,
    totalCount: submitRes.data.totalCount,
    message: submitRes.data.message,
    nextUnlocked: submitRes.data.nextUnlockedQuestion,
  })

  if (submitRes.data.status !== "Accepted") {
    throw new Error(`Expected Accepted, but got ${submitRes.data.status}`)
  }

  // 8. Re-check Q2 status — it should now be UNLOCKED!
  console.log("\n8️⃣ Testing that Q2 is now UNLOCKED after Q1 Accepted submission...")
  const updatedRoadmapRes = await axios.get(`${BASE_URL}/api/roadmap/my-roadmap`, authHeaders)
  const updatedRoadmap = updatedRoadmapRes.data.roadmap
  const updatedQ1 = updatedRoadmap[0]
  const updatedQ2 = updatedRoadmap[1]

  console.log(`Q1 now status: [${updatedQ1.status}]`)
  console.log(`Q2 now status: [${updatedQ2.status}]`)

  if (updatedQ1.status !== "completed") {
    throw new Error(`Q1 should be completed, got ${updatedQ1.status}`)
  }
  if (updatedQ2.status !== "unlocked") {
    throw new Error(`Q2 should now be unlocked, got ${updatedQ2.status}`)
  }

  // 9. Now access Q2 directly -> should return 200 OK!
  const q2Res = await axios.get(`${BASE_URL}/api/questions/${q2.question._id || q2.question.id}`, authHeaders)
  console.log(`✅ Q2 now accessible directly: "${q2Res.data.title}"`)

  // 10. Dashboard Stats
  console.log("\n9️⃣ Testing Dashboard Stats...")
  const statsRes = await axios.get(`${BASE_URL}/api/user/dashboard-stats`, authHeaders)
  console.log("✅ Dashboard Stats:", {
    totalSolved: statsRes.data.totalSolved,
    totalRemaining: statsRes.data.totalRemaining,
    completionPercentage: statsRes.data.completionPercentage,
    currentTopic: statsRes.data.currentTopic,
    activeQuestion: statsRes.data.activeQuestion?.title,
  })

  // 11. Admin Login & Stats
  console.log("\n🔟 Testing Admin Access...")
  const adminLoginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  })
  const adminCookie = adminLoginRes.headers["set-cookie"][0].split(";")[0]
  const adminStatsRes = await axios.get(`${BASE_URL}/api/admin/stats`, {
    headers: { Cookie: adminCookie },
  })
  console.log("✅ Admin Platform Stats:", adminStatsRes.data)

  console.log("\n🎉 ALL 11 TESTS PASSED SUCCESSFULLY! Everything is functioning properly.")
}

runTests().catch((err) => {
  console.error("\n❌ Test Failed:", err.response?.data || err.message)
  process.exit(1)
})
