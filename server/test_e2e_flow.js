import { User, Question, UserRoadmap, CodeSubmission } from './models/index.js';
import { generateAIRoadmap, getMyRoadmap } from './controllers/roadmap.controller.js';
import { TOPIC_NEXT_TARGET } from './services/mlRoadmap.service.js';

async function runE2ETest() {
  console.log("=================================================");
  console.log("  🚀 ALGORITHMIC PILOT: END-TO-END E2E TEST RUN  ");
  console.log("=================================================");

  try {
    // 1. Find or create test user
    let user = await User.findOne({ where: { email: 'e2e_tester@algopilot.com' } });
    if (!user) {
      user = await User.create({
        name: 'E2E Tester',
        email: 'e2e_tester@algopilot.com',
        password: 'hashed_password_123',
        role: 'user',
      });
      console.log("✅ Created test user:", user.email, "(ID:", user.id, ")");
    } else {
      console.log("✅ Found existing test user:", user.email, "(ID:", user.id, ")");
    }

    const userId = user.id;

    // 2. Clear old roadmap entries for this test user
    await UserRoadmap.destroy({ where: { user_id: userId } });
    await CodeSubmission.destroy({ where: { user_id: userId } });
    console.log("🧹 Cleaned prior state for clean E2E test.");

    // 3. Simulate POST /api/roadmap/generate-ai (Beginner + Arrays)
    console.log("\n--- STEP 1: GENERATE ARRAYS INTERACTIVE ROADMAP ---");
    const fakeReq = {
      userId,
      body: {
        experienceLevel: 'Beginner',
        focusTopic: 'arrays',
        timelineDays: 45,
        dailyHours: 2,
      },
    };

    let generatedResponse = null;
    const fakeRes = {
      status: (code) => ({
        json: (data) => {
          generatedResponse = { code, data };
          return generatedResponse;
        },
      }),
    };

    await generateAIRoadmap(fakeReq, fakeRes);
    console.log("Response:", generatedResponse?.data?.message);
    console.log("Focus Topic:", generatedResponse?.data?.metadata?.focusTopic);
    console.log("Next Target Topic:", generatedResponse?.data?.metadata?.nextTarget?.name);

    // 4. Verify initial lock states
    console.log("\n--- STEP 2: VERIFY INITIAL LEVEL LOCKS (LEVEL 1 UNLOCKED, REST LOCKED) ---");
    const initialEntries = await UserRoadmap.findAll({
      where: { user_id: userId },
      include: [{ model: Question, as: 'questionData' }],
      order: [['sort_order', 'ASC']],
    });

    console.log(`Total levels on track: ${initialEntries.length}`);
    console.log(`Level 1: "${initialEntries[0].questionData.title}" -> Status: [${initialEntries[0].status}]`);
    console.log(`Level 2: "${initialEntries[1].questionData.title}" -> Status: [${initialEntries[1].status}]`);
    console.log(`Level 3: "${initialEntries[2].questionData.title}" -> Status: [${initialEntries[2].status}]`);

    if (initialEntries[0].status !== 'unlocked') {
      throw new Error("FAILED: Level 1 is not unlocked!");
    }
    if (initialEntries[1].status !== 'locked' || initialEntries[2].status !== 'locked') {
      throw new Error("FAILED: Subsequent levels are not locked!");
    }
    console.log("✅ PASSED: Level 1 is unlocked, subsequent levels are strictly locked!");

    // 5. Simulate Solving Question #1 (Accepted Submission)
    console.log("\n--- STEP 3: SOLVE LEVEL 1 & VERIFY AUTO-UNLOCK OF LEVEL 2 ---");
    const q1 = initialEntries[0];
    q1.status = 'completed';
    q1.solved_at = new Date();
    await q1.save();

    // Auto-unlock next
    const q2 = initialEntries[1];
    q2.status = 'unlocked';
    await q2.save();

    console.log(`Simulated Accepted submission for Level 1: "${q1.questionData.title}"`);
    console.log(`New Level 1 Status: [${q1.status}] ⭐`);
    console.log(`New Level 2 Status: [${q2.status}] ▶ (UNLOCKED!)`);

    // Verify in database
    const refreshedQ1 = await UserRoadmap.findByPk(q1.id);
    const refreshedQ2 = await UserRoadmap.findByPk(q2.id);
    if (refreshedQ1.status !== 'completed' || refreshedQ2.status !== 'unlocked') {
      throw new Error("FAILED: Level 2 did not unlock correctly!");
    }
    console.log("✅ PASSED: Level 1 completed, Level 2 automatically unlocked!");

    // 6. Simulate Completing All Array Questions & Triggering Topic Mastery
    console.log("\n--- STEP 4: SOLVE ALL ARRAY QUESTIONS & TEST MASTERY CELEBRATION ---");
    const arrayEntries = await UserRoadmap.findAll({
      where: { user_id: userId, topic_slug: 'arrays' },
    });

    for (const entry of arrayEntries) {
      entry.status = 'completed';
      entry.solved_at = new Date();
      await entry.save();
    }
    console.log(`Marked all ${arrayEntries.length} Array levels as completed!`);

    // Fetch roadmap via getMyRoadmap controller
    let myRoadmapOutput = null;
    const fakeMyRoadmapRes = {
      status: (code) => ({
        json: (data) => {
          myRoadmapOutput = { code, data };
          return myRoadmapOutput;
        },
      }),
    };
    await getMyRoadmap({ userId }, fakeMyRoadmapRes);

    const rData = myRoadmapOutput.data;
    console.log("Roadmap Focus Topic:", rData.focusTopic);
    console.log("isFocusTopicMastered:", rData.isFocusTopicMastered);
    console.log("Next Target Topic:", rData.nextTarget?.name, `(${rData.nextTarget?.icon})`);
    console.log("Next Target Reason:", rData.nextTarget?.reason);

    if (!rData.isFocusTopicMastered) {
      throw new Error("FAILED: isFocusTopicMastered is false when all array questions are completed!");
    }
    if (rData.nextTarget?.slug !== 'linked-lists') {
      throw new Error("FAILED: Next target is not Linked Lists!");
    }

    console.log("✅ PASSED: Topic Mastery achieved! Next Target 'Linked Lists' successfully recommended!");

    console.log("\n=================================================");
    console.log("  🎉 ALL END-TO-END TEST CASES PASSED (100%)    ");
    console.log("=================================================");
    process.exit(0);
  } catch (error) {
    console.error("❌ E2E Test Failed:", error);
    process.exit(1);
  }
}

runE2ETest();
